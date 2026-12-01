import mongoose from "mongoose";
const checkoutSchema = new mongoose.Schema({
  checkouttype: String, //either active or pending
  email:String,
  estimatedreturndate: Date,
  games: [Number],
        //have to add some way to represent games within a checkout request
},
{
  collection: "checkoutrequests"
}
);

const CheckoutSchema = mongoose.model(
  "checkoutrequest", 
  checkoutSchema, 
  "checkoutrequests");
export default CheckoutSchema;