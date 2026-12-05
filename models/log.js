import mongoose from "mongoose";
const logSchema = new mongoose.Schema({
  typeoflog: String, //checkout approve, checkout deny, account remove, etc.
  originator: String, //stores email of log originator
  timestamp: Number, //stores timestamp as a number (ms since epoch)
},
{
  collection: "logs"
});

const LogSchema = mongoose.model("log", logSchema, "logs");
export default LogSchema;