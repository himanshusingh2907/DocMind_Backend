import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 10,
      maxlength: 100,
      match: [
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&^#()[\]{}\-_=+|;:'",.<>\/\\`~]).+$/,
        "Password must contain at least one lowercase letter, one uppercase letter, one number, and one special character",
      ],
    },
  },
  {
    timestamps: true,
  }
);

const User=mongoose.model("User", userSchema);
export default User;