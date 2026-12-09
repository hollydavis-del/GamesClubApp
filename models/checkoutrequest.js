
import mongoose from "mongoose";

const checkoutSchema = new mongoose.Schema({
    checkouttype: String, // Pending, Active, Denied, or Returned
    email: String,
    estimatedreturndate: Date,

    // Games included in this checkout
    games: [Number],

    // Approval information
    approvedBy: String,
    approvedAt: Date,

    // Denial information
    deniedBy: String,
    deniedAt: Date,
    denialReason: String,

    // Individual game return information
    returnedGames: [{
        gameid: Number,
        returnedAt: Date,
        returnedBy: String
    }],

    // Overall checkout return information
    completedAt: Date

},
{
    collection: "checkoutrequests"
});

const CheckoutSchema = mongoose.model(
    "checkoutrequest",
    checkoutSchema,
    "checkoutrequests"
);

export default CheckoutSchema;
