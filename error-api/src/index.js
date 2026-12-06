import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import crypto from "node:crypto";

const app=express();
const PORT=process.env.PORT||5200;
const required=["MONGO_URI","ERROR_INGEST_KEY","ERROR_ADMIN_KEY"];
const missing=required.filter(k=>!process.env[k]);
if(missing.length){console.error("Missing required environment variables:",missing.join(", "));process.exit(1);}
const origins=(process.env.CLIENT_URL||"").split(",").map(x=>x.trim()).filter(Boolean);
app.set("trust proxy", 1);
app.use(helmet());
app.use(cors({origin(origin,cb){if(!origin||origins.length===0||origins.includes(origin))return cb(null,true);return cb(new Error("Origin not allowed by Error API CORS policy"));},methods:["GET","POST","PATCH","OPTIONS"],allowedHeaders:["Content-Type","x-ingest-key","x-admin-key"]}));
app.use(express.json({limit:"40kb"}));
app.use(rateLimit({windowMs:60_000,limit:180,standardHeaders:true,legacyHeaders:false}));

const ErrorEventSchema=new mongoose.Schema({
fingerprint:{type:String,required:true,index:true},title:{type:String,required:true,trim:true,maxLength:240},type:{type:String,default:"Error",maxLength:100},level:{type:String,enum:["fatal","error","warning"],default:"error"},message:{type:String,default:"",maxLength:3000},stack:{type:String,default:"",maxLength:12000},route:{type:String,default:"unknown",maxLength:300},release:{type:String,default:"unknown",maxLength:100},environment:{type:String,default:"production",maxLength:40},status:{type:String,enum:["unresolved","resolved","ignored"],default:"unresolved"},count:{type:Number,default:1},users:{type:Number,default:1},firstSeen:{type:Date,default:Date.now},lastSeen:{type:Date,default:Date.now}
},{timestamps:true});
ErrorEventSchema.index({fingerprint:1},{unique:true});
ErrorEventSchema.index({lastSeen:-1});
const ErrorEvent=mongoose.model("TripMateErrorEvent",ErrorEventSchema,"tripmate_error_events");

const LogSchema=new mongoose.Schema({
  level:{type:String,enum:["ERROR","WARN","INFO","DEBUG"],default:"INFO",index:true},
  message:{type:String,required:true,maxLength:3000},
  service:{type:String,default:"tripmate-api",maxLength:100},
  stream:{type:String,enum:["stdout","stderr"],default:"stdout"},
  route:{type:String,default:"",maxLength:300},
  method:{type:String,default:"",maxLength:12},
  status:{type:Number,default:200},
  durationMs:{type:Number,default:0},
  source:{type:String,default:"HTTP",maxLength:40},
  environment:{type:String,default:"production",maxLength:40},
  timestamp:{type:Date,default:Date.now,index:true}
},{timestamps:true});
LogSchema.index({timestamp:-1});
const LogEvent=mongoose.model("TripMateLogEvent",LogSchema,"tripmate_logs");

const admin=(req,res,next)=>{if(req.get("x-admin-key")!==process.env.ERROR_ADMIN_KEY)return res.status(401).json({error:"Unauthorized"});next();};
const ingest=(req,res,next)=>{if(req.get("x-ingest-key")!==process.env.ERROR_INGEST_KEY)return res.status(401).json({error:"Invalid ingestion key"});next();};
const clean=(v,max=500)=>String(v??"").replace(/[\u0000-\u001f\u007f]/g," ").slice(0,max);
app.get("/api/health",(_req,res)=>res.json({status:"ok",service:"tripmate-error-api"}));

app.post("/api/logs",ingest,async(req,res)=>{
  try {
    const p=req.body||{};
    const level=["ERROR","WARN","INFO","DEBUG"].includes(String(p.level).toUpperCase())?String(p.level).toUpperCase():"INFO";
    const doc=await LogEvent.create({
      level,message:clean(p.message||"Application event",3000),
      service:clean(p.service||"tripmate-api",100),
      stream:level==="ERROR"||level==="WARN"?"stderr":"stdout",
      route:clean(p.route||"",300),method:clean(p.method||"",12),
      status:Number(p.status)||200,durationMs:Math.max(0,Number(p.durationMs)||0),
      source:clean(p.source||"Application",40),environment:clean(p.environment||"production",40),
      timestamp:p.timestamp?new Date(p.timestamp):new Date()
    });
    res.status(202).json({accepted:true,id:doc._id});
  } catch(e) { console.error("Log ingestion failed:",e.message);res.status(500).json({error:"Could not store log"}); }
});
app.get("/api/logs",admin,async(req,res)=>{
  try {
    const limit=Math.min(Math.max(Number(req.query.limit)||250,1),1000);
    const since=req.query.since?new Date(req.query.since):new Date(Date.now()-4*60*60*1000);
    const filter={timestamp:{$gte:since}};
    if(["ERROR","WARN","INFO","DEBUG"].includes(String(req.query.level||"").toUpperCase()))filter.level=String(req.query.level).toUpperCase();
    if(req.query.service)filter.service=clean(req.query.service,100);
    const [logs,errors]=await Promise.all([
      LogEvent.find(filter).sort({timestamp:-1}).limit(limit).lean(),
      ErrorEvent.find({lastSeen:{$gte:since}}).sort({lastSeen:-1}).limit(limit).lean()
    ]);
    const appLogs=logs.map(x=>({...x,id:x._id.toString(),time:x.timestamp,stream:x.stream||"stdout"}));
    const errorLogs=errors.map(x=>({id:x._id.toString(),time:x.lastSeen,level:x.level==="fatal"?"ERROR":x.level==="warning"?"WARN":"ERROR",message:x.title+(x.message?": "+x.message:""),service:"tripmate-api",stream:"stderr",route:x.route,source:"Exception",status:500,environment:x.environment,pod:"tripmate-api",container:"api",namespace:x.environment==="production"?"production":x.environment,node:"render"}));
    const combined=[...appLogs,...errorLogs].sort((x,y)=>new Date(y.time)-new Date(x.time)).slice(0,limit);
    res.json({logs:combined,count:combined.length,source:"mongodb"});
  } catch(e) { console.error("Log query failed:",e.message);res.status(500).json({error:"Could not fetch logs"}); }
});

app.post("/api/events",ingest,async(req,res)=>{
try{
const p=req.body||{};
const title=clean(p.title||p.message||"Unknown application error",240);
const type=clean(p.type||"Error",100);
const route=clean(p.route||"unknown",300);
const release=clean(p.release||"unknown",100);
const environment=clean(p.environment||"production",40);
const fingerprint=crypto.createHash("sha256").update([title,type,route,release].join("|")).digest("hex");
const level=["fatal","error","warning"].includes(p.level)?p.level:"error";
const now=new Date();
const doc=await ErrorEvent.findOneAndUpdate({fingerprint},{
$set:{title,type,level,message:clean(p.message||title,3000),stack:clean(p.stack||"",12000),route,release,environment,status:"unresolved",lastSeen:now},
$setOnInsert:{fingerprint,firstSeen:now,users:1},
$inc:{count:1}
},{upsert:true,new:true,setDefaultsOnInsert:true});
res.status(202).json({accepted:true,id:doc._id});
}catch(e){console.error("Event ingestion failed:",e.message);res.status(500).json({error:"Could not store event"});}
});
app.get("/api/errors",admin,async(req,res)=>{
const filter={};
if(["unresolved","resolved","ignored"].includes(req.query.status))filter.status=req.query.status;
if(["fatal","error","warning"].includes(req.query.level))filter.level=req.query.level;
if(req.query.environment)filter.environment=clean(req.query.environment,40);
const limit=Math.min(Math.max(Number(req.query.limit)||200,1),500);
const errors=await ErrorEvent.find(filter).sort({lastSeen:-1}).limit(limit).lean();
res.json({errors:errors.map(x=>({...x,id:x._id.toString(),time:x.lastSeen,users:x.users||1})),count:errors.length});
});
app.patch("/api/errors/:id",admin,async(req,res)=>{
const status=req.body?.status;
if(!["unresolved","resolved","ignored"].includes(status))return res.status(400).json({error:"Invalid status"});
const doc=await ErrorEvent.findByIdAndUpdate(req.params.id,{$set:{status}},{new:true});
if(!doc)return res.status(404).json({error:"Issue not found"});
res.json({updated:true,id:doc._id.toString(),status:doc.status});
});
app.use((err,_req,res,_next)=>{console.error("Error API:",err.message);res.status(500).json({error:"Internal server error"});});
await mongoose.connect(process.env.MONGO_URI,{serverSelectionTimeoutMS:15000});
console.log("TripMate Error API connected to MongoDB");
app.listen(PORT,()=>console.log("TripMate Error API listening on",PORT));