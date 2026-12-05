import mongoose from "mongoose";
const gameSchema = new mongoose.Schema({
  gameId: Number, //we need a unique identifier for each game, so we can use this to identify the game in our cart
  gameTitle: String,
  gameDescription: String,
  minPlayers: Number,
  maxPlayers: Number,
  numCopies: Number,
  replacementCost: Number,
  category: Array,
  condition: String,
  available: Boolean,
  returnDate: Date,
  comment: String,
  copyNumber: Number
},
{
  collection: "games"
}
);

const GameSchema = mongoose.model('game', gameSchema, 'games');
export default GameSchema;