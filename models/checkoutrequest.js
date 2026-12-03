import mongoose from "mongoose";
const checkoutSchema = new mongoose.Schema({
  checkoutid: Number,
  checkouttype: String, //either active, pending, completed, or denied
  email:String,
  estimatedreturndate: Date,
  games: [{type: Number}], //array of gameids
},
{
  collection: "checkoutrequests"
}
);

const CheckoutSchema = mongoose.model('checkoutrequest', checkoutSchema, 'checkoutrequests');
export default CheckoutSchema;