import mongoose from "mongoose";
const managerSchema = new mongoose.Schema({
  email: String,
  hashedpassword: String,
});

const ManagerSchema = mongoose.model("Manager", managerSchema);
export default ManagerSchema;