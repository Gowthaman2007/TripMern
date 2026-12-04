import {Router} from "express";
import mongoose from "mongoose";
import {Trip,ChatMessage} from "../models.js";
import {protect} from "../middleware.js";

const r=Router();
r.use(protect);
const isMember=(trip,userId)=>trip.members.some(m=>String(m.user?._id||m.user)===String(userId));

// Each trip has its own message history. Only members of that trip can read or post.
r.get("/:tripId",async(q,s,n)=>{
  try{
    if(!mongoose.isValidObjectId(q.params.tripId))return s.status(400).json({message:"Invalid trip"});
    const trip=await Trip.findById(q.params.tripId).select("members");
    if(!trip||!isMember(trip,q.user._id))return s.status(403).json({message:"You are not a member of this trip"});
    const messages=await ChatMessage.find({trip:trip._id}).sort({createdAt:1}).limit(150).populate("sender","name");
    s.json(messages);
  }catch(e){n(e)}
});

r.post("/:tripId",async(q,s,n)=>{
  try{
    if(!mongoose.isValidObjectId(q.params.tripId))return s.status(400).json({message:"Invalid trip"});
    const text=String(q.body.text||"").trim();
    if(!text)return s.status(400).json({message:"Write a message first"});
    if(text.length>2000)return s.status(400).json({message:"Message must be 2000 characters or less"});
    const trip=await Trip.findById(q.params.tripId).select("members");
    if(!trip||!isMember(trip,q.user._id))return s.status(403).json({message:"You are not a member of this trip"});
    const message=await ChatMessage.create({trip:trip._id,sender:q.user._id,text});
    await message.populate("sender","name");
    s.status(201).json(message);
  }catch(e){n(e)}
});

export default r;
