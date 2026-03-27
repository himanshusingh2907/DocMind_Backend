import mongoose from "mongoose"
  const chatSchema=new mongoose.Schema({
    userId:{
     type:mongoose.Schema.Types.ObjectId,
     ref:"User",
     required:true
    },
    documentId:{
      type:mongoose.Schema.Types.ObjectId,
     ref:"Document",
     required:true

    },
    questions:{
      type:Array,
      default:[]
    },
    answer:{
      type:Array,
      default:[]
    }

  },{
    timestamps:true
  });

  const Chat=mongoose.model("Chat",chatSchema);

  export default Chat;