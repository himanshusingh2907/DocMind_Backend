import bcrypt from "bcrypt";
import User from "../models/userModel.js";
import { generateAccessToken,generateRefeshToken } from "../utils/generateJwt.js";
import { registerSchema, loginSchema } from "../utils/userValidation.js";

const register = async (req, res) => {
  try {
    const result = registerSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        message: result.error.issues[0].message,
        errors: result.error.issues,
      });
    }

    const { email, name, password } = result.data;

    const userExist = await User.findOne({ email });

    if (userExist) {
      return res.status(400).json({
        message: "User already exists, please login",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
    });

   const accessToken=generateAccessToken(user);
   const refreshToken=generateRefeshToken(user);
   res.cookie("accessToken",accessToken,{
    httpOnly:true,
    secure:true,
    sameSite:"none",
    maxAge:15*60*1000

   })
   res.cookie("refreshToken",refreshToken,{
    httpOnly:true,
    secure:true,
    sameSite:"none",
    maxAge:7*24*60*60*1000
   })
   return res.status(201).json({
    message:"user has been register",
    refreshToken,
    accessToken
   });

  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};

const login = async (req, res) => {
  try {
    const result = loginSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        message: result.error.issues[0].message,
        errors: result.error.issues,
      });
    }

    const { email, password } = result.data;

    const userExist = await User.findOne({ email });

    if (!userExist) {
      return res.status(400).json({
        message: "User not found",
      });
    }

    const isMatch = await bcrypt.compare(password, userExist.password);

    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid credentials",
      });
    }

    const accessToken=generateAccessToken(userExist);
   const refreshToken=generateRefeshToken(userExist);
   res.cookie("accessToken",accessToken,{
    httpOnly:true,
    secure:true,
    sameSite:"none",
    maxAge:15*60*1000

   })
   res.cookie("refreshToken",refreshToken,{
    httpOnly:true,
    secure:true,
    sameSite:"none",
    maxAge:7*24*60*60*1000
   })
   return res.status(201).json({
    message:"user has been login successfully",
    refreshToken,
    accessToken
   });

    
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};



 const refreshToken = async (req, res) => {
  try {
    const token = req.cookies.refreshToken
    
    if (!token) {
      return res.status(401).json({ message: "Refresh token not found" })
    }

    const decoded = jwt.verify(token, process.env.REFRESH_SECRET)

    const user = await User.findById(decoded.id)
    if (!user) {
      return res.status(401).json({ message: "User not found" })
    }

    const newAccessToken = jwt.sign(
      { id: user._id },
      process.env.ACCESS_SECRET,
      { expiresIn: '15m' }
    )

    res.cookie('accessToken', newAccessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 15 * 60 * 1000
    })

    return res.status(200).json({ message: "Access token refreshed" })

  } catch (error) {
    return res.status(401).json({ message: "Invalid refresh token" })
  }
}

export { register, login,refreshToken };
