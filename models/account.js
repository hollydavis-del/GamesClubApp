import mongoose from "mongoose";
const accountSchema = new mongoose.Schema({
  accounttype: String, //either Manager or Officer
  email: String,
  hashedpassword: String,
},
{
  collection: "accounts",
});

const AccountSchema = mongoose.model("account", accountSchema, "accounts");
export default AccountSchema;