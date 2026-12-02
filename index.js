import express from "express";
const app = express(); //create an app variable for our frontend
import mongoose from "mongoose";
import bcrypt from "bcrypt" //import our crypography doohicky
import dotenv from "dotenv";
import CookieParser from "cookie-parser";
import jwt from "jsonwebtoken"; //import tokens for authentication
dotenv.config({path: './.env'}); //set up our dotenv file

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
app.use(express.urlencoded({ extended: true })); //using middleware to parse requests
app.use(express.static('public')); //static path for our css
app.use(CookieParser());
app.use(express.json());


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

//handle get request for user cart page
app.get('/cart.ejs', (req, res) => {
    res.render('cart')
});

//handle get request for our password change page
app.get('/changepassword.ejs', (req, res) => {
    res.render('changepassword')
});
//handle form post for our password change page
app.post('/changepassword', async (req, res) =>
{
    const {email, oldpassword, newpassword, confirmpassword} = req.body;
    const getuseraccount = await AccountSchema.findOne({email: email}); //find corresponding user account within our db
    if(!getuseraccount) //if passed email isn't found in database
    {
        res.send("No user found with that email");
        return;
    }

    const isvalid = await bcrypt.compare(oldpassword, getuseraccount.hashedpassword);
    if (!isvalid) //user passed oldpassword doesn't match stored hashed password
    {
        res.send("Current password was entered incorrectly.");
        return;
    }
    if(newpassword != confirmpassword) //if newpassword doesn't match the confirm password field
    {
        res.send("New password and confirmed password don't match.");
        return;
    }

    //now we know that the email is valid, old password is correct, and the 2 instances of the new entered passwords are matches
    const hashedpassword = bcrypt.hash(newpassword, 12); //use bcrypt to hash our new password
    getuseraccount.updateOne({email: email}, {hashedpassword : hashedpassword});  //updates the account entry with the passed email to have the new hashed password
    res.send("Password updated successfully!")

});

//handle get request for our login page
app.get('/login.ejs', (req, res) => {
    res.render('login')
});
app.post('/login', async (req, res) => {
    const {email, password} = req.body; //get user passed email and password from our form
    const getuseraccount = await AccountSchema.findOne({email: email}); //find corresponding user account within our db

    if(!getuseraccount) //if passed email isn't found in database
    {
        res.send("No user found with that email");
        return;
    }
  
    const isvalid = await bcrypt.compare(password, getuseraccount.hashedpassword); //compare the user passed password with the stored hashed password in our db
    if (!isvalid) //user passed password doesn't match stored hashed password
    {
        res.send("Password is incorrect.");
        return;
    }

    //password verified, now we can create a json web token to authenticate the user for future requests
    const user = {email: email};
    const authtoken = jwt.sign(user, process.env.ACCESSTOKEN); //create our super secret authentication token with signature by user's email and our secret key from our .env file

    //console.log(authtoken); //sanity check to ensure our token is being generated and sent to the user

    //handle redirection to the appropriate view based on the account type of the user
    if (getuseraccount.accounttype == "Officer")
    {
        //using a cookie to store authentication with jwt
        res.cookie('authtoken', authtoken, {maxAge:9000,httpOnly:true, path: '/officerview.ejs'}); //set cookie to expire in 15 minutes, httpOnly to prevent client side access, and path to only be accessible on the officer view page
        res.redirect("./officerview.ejs");
    }
    else if (getuseraccount.accounttype == "Manager")
    {
        //using a cookie to store authentication with jwt
        res.cookie('authtoken', authtoken, {maxAge:9000,httpOnly:true, path: '/managerview.ejs'}); //set cookie to expire in 15 minutes, httpOnly to prevent client side access, and path to only be accessible on the manager view page
        res.redirect("./managerview.ejs")
    }
});

function authenticatetoken(req, res, next)//function to authenticate users with our json web token
{
    const authtoken = req.cookies['authtoken']; //pull in the authtoken cookie from the post request
    const token = authtoken; //store the authtoken in a variable for use in our jwt verify method

    //console.log(token); //sanity check to ensure our token is being generated, parsed, and sent to the user

    if (token == null) //no token to authenticate
    {
        return res.sendStatus(401); //unauthorized
    }
    jwt.verify(token, process.env.ACCESSTOKEN, (err, user) => //using jwt verify method to check if the token is valid, using our secret key from our .env file
    {
        if(err)
        {
            return res.sendStatus(403); //invalid token code
        }
        req.user = user; //now we have our user object
        next(); //call next function to continue with the request
    });
}

//handle get request for managerview
app.get('/managerview.ejs', authenticatetoken, async (req, res) => { //calls authenticatetoken method to ensure user has auth to view manager page
    
    //fetch all officer accounts from db
    const accounts = await AccountSchema.find({accounttype: "Officer"});
    //fetch logs from db
    const logs = await LogSchema.find();
    res.render('managerview', {account: accounts, log: logs})
});

//handle get request for officerview
app.get('/officerview.ejs', authenticatetoken, async (req, res) => { //calls authenticatetoken method to ensure user has auth to view officer page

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