import jwt from "jsonwebtoken"

export const generateAccessToken=(user)=>{
  return jwt.sign({id:user._id},process.env.ACCESS_SECRET,{
    expiresIn:"15m"
  })
}

export const generateRefeshToken=(user)=>{
  return jwt.sign({id:user._id},process.env.REFRESH_SECRET,{
    expiresIn:"7d"
  })
}