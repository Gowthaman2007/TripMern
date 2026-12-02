import mongoose from "mongoose";
const {Schema}=mongoose;
const item=new Schema({title:String,day:Number,date:Date,time:String,location:String,notes:String,completed:Boolean});
const expense=new Schema({title:{type:String,required:true},amount:{type:Number,min:0,required:true},paidBy:{type:Schema.Types.ObjectId,ref:"User"},splitBetween:[{type:Schema.Types.ObjectId,ref:"User"}],category:String,date:{type:Date,default:Date.now}});
const member=new Schema({user:{type:Schema.Types.ObjectId,ref:"User"},role:{type:String,enum:["owner","editor","viewer"],default:"viewer"}});
const poll=new Schema({question:String,options:[{label:String,votes:[{type:Schema.Types.ObjectId,ref:"User"}]}],closed:{type:Boolean,default:false}});
const User=mongoose.model("User",new Schema({name:{type:String,required:true},email:{type:String,unique:true,lowercase:true},password:{type:String,select:false},avatar:String},{timestamps:true}));
const Trip=mongoose.model("Trip",new Schema({title:{type:String,required:true},coverImage:String,startDate:Date,endDate:Date,destinations:[{name:String,country:String,image:String,notes:String}],budget:{type:Number,default:0},currency:{type:String,default:"INR"},owner:{type:Schema.Types.ObjectId,ref:"User"},joinCode:{type:String,unique:true},members:[member],itinerary:[item],expenses:[expense],polls:[poll],documents:[{name:String,url:String,category:String}],checklist:[{text:String,done:{type:Boolean,default:false}}]},{timestamps:true}));
export {User,Trip};
