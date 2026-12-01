import express from "express";
const app = express();
import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config(); //set up our dotenv file

//import all our models
import GameSchema from "./models/game.js";
import CheckoutSchema from "./models/checkoutrequest.js";
import LogSchema from "./models/log.js";
import AccountSchema from "./models/account.js";

mongoose.connect(process.env.MONGO_URL) //connect to our database using the MONGO_URL variable from our .env file
.then((result) => {
    console.log('connected to Mongodb');
    // Test
    console.log('Database: ', mongoose.connection.name);
}).catch((err) => {
    console.error(err);
});

app.set('view engine', 'ejs'); //using ejs 
app.use(express.static('public')); //static path for our css

//getting our index.ejs page, displaying game inventory
// app.get('/', async (req, res) => {
//     const gameinventory = await GameSchema.find();
//     res.render('index', {inventory : gameinventory});
// });

// Test
app.get('/', async (req, res) => {
    const gameinventory = await GameSchema.find();

    console.log(gameinventory[0]);

    res.render('index', {
        inventory: gameinventory
    });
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
app.get('/managerview.ejs', async (req, res) => {
    const accounts = await AccountSchema.find();
    const logs = await LogSchema.find({accounttype: "Officer"});
    res.render('managerview', {account: accounts, log: logs})
});
app.get('/officerview.ejs', async (req, res) => {

    //fetch all pending checkouts from db
    const pendingcheckouts = await CheckoutSchema.find({checkouttype: "Pending"});
    //fetch all active checkouts from db
    const activecheckouts = await CheckoutSchema.find({checkouttype: "Active"});

    //render page and pass queries as json arguments
    res.render('officerview', {pending : pendingcheckouts, active: activecheckouts});

});


app.listen(process.env.PORT, () => { //start our server on the PORT variable from our .env file
  console.log(`Server is running on port ${process.env.PORT}`);
});