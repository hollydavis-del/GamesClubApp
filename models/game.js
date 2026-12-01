import mongoose from "mongoose";
const gameSchema = new mongoose.Schema({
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