import mongoose from "mongoose";
const schema = new mongoose.Schema({ userId:{type:mongoose.Schema.Types.ObjectId,ref:"User",unique:true,index:true,required:true}, balance:{type:Number,default:0,min:0}, totalDeposited:{type:Number,default:0}, totalWithdrawn:{type:Number,default:0} },{timestamps:true});
export default mongoose.model("Wallet",schema);
