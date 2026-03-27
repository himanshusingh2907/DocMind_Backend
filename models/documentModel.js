import mongoose from "mongoose" 
const documentSchema= new mongoose.Schema({
  userId:{
    type:mongoose.Schema.Types.ObjectId,
    ref:"User",
    required:true,
  },
  status:{
    type:String,
   enum:["pending","failed","completed"],
   default:"pending"  
  },
  fileName:{
    type:String,
    required:true
  },
  fileSize:{
    type:Number,
    required:true
  },
  noOfChunks:{
    type:Number,
    required:true
  }
},{
  timestamps:true
})

const Document=mongoose.model("Document",documentSchema);
export default Document;