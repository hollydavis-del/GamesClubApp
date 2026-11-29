import express from "express";
const app = express();
import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config(); //set up our dotenv file

//import all our models
import GameSchema from "./models/game.js";

mongoose.connect(process.env.MONGO_URL) //connect to our database using the MONGO_URL variable from our .env file
.then((result) => {
    console.log('connected to Mongodb');
}).catch((err) => {
    console.error(err);
});

app.set('view engine', 'ejs'); //using ejs 
app.use(express.static('public')); //static path for our css

//getting our index.ejs page, displaying game inventory
app.get('/', async (req, res) => {
    const gameinventory = await GameSchema.find();
    res.render('index', {inventory : gameinventory});
});

app.get('/cart.ejs', (req, res) => {
    res.render('cart')
});
app.get('/changepassword.ejs', (req, res) => {
    res.render('changepassword')
});
app.get('/login.ejs', (req, res) => {
    res.render('login')
});
app.get('/managerview.ejs', (req, res) => {
    res.render('managerview')
});
app.get('/officerview.ejs', (req, res) => {
    res.render('officerview')
});


app.listen(process.env.PORT, () => { //start our server on the PORT variable from our .env file
  console.log(`Server is running on port ${process.env.PORT}`);
});