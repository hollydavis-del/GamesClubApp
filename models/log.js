import mongoose from "mongoose";
const logSchema = new mongoose.Schema({
  typeoflog: String,
  origin: String,
  timestamp: Date,
});

const LogSchema = mongoose.model("log", logSchema);
export default LogSchema;