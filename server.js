import express from "express"
import dotenv from "dotenv";
import connectDb from "./config/db.js"
import router from "./routes/userRoutes.js"
import cookieParser from "cookie-parser";
import docRouter from "./routes/docRoutes.js"
import chatRoutes from "./routes/chatRoutes.js"
import cors from "cors";

dotenv.config();

const app=express();
app.use(cors({
  origin: ['http://localhost:5173', 'https://doc-mind-frontend.vercel.app'],
  credentials: true,
}))
app.use(express.json());
app.use(cookieParser());
app.use('/api/auth',router);
app.use('/api/file',docRouter);
app.use("/api/chat", chatRoutes);


app.get('/',(req,res)=>{
  res.status(201).json({
    message:"this is the home page"
  })
})
connectDb();

const port=process.env.PORT || 3000;
app.listen(port,()=>{
  console.log(`server is running on port ${port}`)
});