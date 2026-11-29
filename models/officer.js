import mongoose from "mongoose";
const officerSchema = new mongoose.Schema({
  email: String,
  hashedpassword: String,
});

const OfficerSchema = mongoose.model("Officer", officerSchema);
export default OfficerSchema;