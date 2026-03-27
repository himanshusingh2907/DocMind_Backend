import mongoose from "mongoose"

const connectDb=async()=>{
  try {
   // const uri=process.env.mongo_uri;
   //console.log(process.env.MONGO_URI);
    await mongoose.connect(process.env.MONGO_URI);
    console.log("db is connected");

  }
  catch (error){
    console.log(error.message);
  }
}

export default connectDb;