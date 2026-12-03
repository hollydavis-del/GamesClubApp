import mongoose from "mongoose";
const logSchema = new mongoose.Schema({
  typeoflog: String, //checkout approve, checkout deny, account remove, etc.
  originator: String, //stores email of log originator
  timestamp: Date,
},
{
  collection: "logs"
});

const LogSchema = mongoose.model("log", logSchema, "logs");
export default LogSchema;