
import mongoose from "mongoose";

const gameSchema = new mongoose.Schema({
    gameid: Number,
    title: String,
    minplayers: Number,
    maxplayers: Number,
    ischeckedout: Boolean,
    expectedreturndate: Date,
    returnedat: Date,
    price: Number,
},
{
    collection: "games"
});

const GameSchema = mongoose.model("game", gameSchema, "games");

export default GameSchema;
