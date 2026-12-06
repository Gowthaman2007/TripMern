import "dotenv/config"; import express from "express"; import cors from "cors"; import mongoose from "mongoose"; import morgan from "morgan"; import rateLimit from "express-rate-limit";
import auth from "./routes/auth.js"; import trips from "./routes/trips.js"; import memories from "./routes/memories.js"; import chat from "./routes/chat.js";
const app=express(); app.set("trust proxy",1); app.use(cors({ origin: true, credentials: true })); app.use(express.json({limit:"2mb"})); app.use(morgan("dev"));
app.use((req,res,next)=>{
  const started=Date.now();
  res.on("finish",()=>{
    if(!process.env.ERROR_API_URL||!process.env.ERROR_INGEST_KEY||req.path==="/api/health"||req.path==="/api/telemetry/errors")return;
    const status=res.statusCode;
    const level=status>=500?"ERROR":status>=400?"WARN":"INFO";
    const payload={level,message:req.method+" "+req.originalUrl+" completed with "+status,service:"tripmate-api",route:req.originalUrl,method:req.method,status,durationMs:Date.now()-started,source:"HTTP",environment:process.env.NODE_ENV||"production"};
    fetch(process.env.ERROR_API_URL.replace(/\\/$/,"")+"/api/logs",{method:"POST",headers:{"Content-Type":"application/json","x-ingest-key":process.env.ERROR_INGEST_KEY},body:JSON.stringify(payload)}).catch(e=>console.error("Log telemetry forwarding failed:",e.message));
  });
  next();
});
app.use("/api",rateLimit({windowMs:900000,limit:300}));
app.get("/api/health",(_,r)=>r.json({status:"ok"})); app.post("/api/telemetry/errors",async(req,res)=>{
  try {
    if(!process.env.ERROR_API_URL || !process.env.ERROR_INGEST_KEY) return res.status(503).json({message:"Error tracking is not configured"});
    const upstream=await fetch(process.env.ERROR_API_URL.replace(/\\/$/,"")+"/api/events",{method:"POST",headers:{"Content-Type":"application/json","x-ingest-key":process.env.ERROR_INGEST_KEY},body:JSON.stringify(req.body||{})});
    const data=await upstream.json().catch(()=>({}));
    return res.status(upstream.status).json(data);
  } catch(e) { console.error("Error telemetry forwarding failed:",e.message); return res.status(502).json({message:"Error collector unavailable"}); }
});
 app.use("/api/auth",auth); app.use("/api/trips",trips); app.use("/api/memories",memories); app.use("/api/chat",chat);
app.use((e,req,r,n)=>{
  const status=e.name==="CastError"?400:(e.status||500);
  if(status>=500 && process.env.ERROR_API_URL && process.env.ERROR_INGEST_KEY){
    fetch(process.env.ERROR_API_URL.replace(/\\/$/,"")+"/api/events",{method:"POST",headers:{"Content-Type":"application/json","x-ingest-key":process.env.ERROR_INGEST_KEY},body:JSON.stringify({title:e.message||"Unhandled backend exception",type:e.name||"Error",level:"fatal",message:e.message||"Server error",stack:e.stack||"",route:req.path||"unknown",release:"api@current",environment:process.env.NODE_ENV||"production"})}).catch(x=>console.error("Error telemetry forwarding failed:",x.message));
  }
  r.status(status).json({message:status===500?"Server error":(e.message||"Invalid request")});
});
mongoose.connect(process.env.MONGO_URI||"mongodb://127.0.0.1:27017/tripmate").then(()=>app.listen(process.env.PORT||5000,"0.0.0.0",()=>console.log("TripMate API ready"))).catch(e=>{console.error(e);process.exit(1)});
