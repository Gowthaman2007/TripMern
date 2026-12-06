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
const admin=(req,res,next)=>{if(req.get("x-admin-key")!==process.env.ERROR_ADMIN_KEY)return res.status(401).json({error:"Unauthorized"});next();};
const ingest=(req,res,next)=>{if(req.get("x-ingest-key")!==process.env.ERROR_INGEST_KEY)return res.status(401).json({error:"Invalid ingestion key"});next();};
const clean=(v,max=500)=>String(v??"").replace(/[\u0000-\u001f\u007f]/g," ").slice(0,max);
app.get("/api/health",(_req,res)=>res.json({status:"ok",service:"tripmate-error-api"}));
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