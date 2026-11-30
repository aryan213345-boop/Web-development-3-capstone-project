import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Name is required"], trim: true },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Email is not valid"]
    },
    password: { type: String, required: [true, "Password is required"] },
    role: { type: String, enum: ["user", "theatreAdmin", "superAdmin"], default: "user" },
    refreshToken: { type: String, default: "" }
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
