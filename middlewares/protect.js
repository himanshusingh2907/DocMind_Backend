import jwt from "jsonwebtoken"
 const protect=(req,res,next)=>{
  try {
    const token=req.cookies.accessToken;
    if (!token){
      return res.status(401).json({
        message:"the token does not exist"
      })
    }
    const decode=jwt.verify(token,process.env.ACCESS_SECRET);
    req.user=decode;
    next();
  }
  catch(error) {
    return res.status(500).json({
      message:error.message
  })
  }
}
export default protect;