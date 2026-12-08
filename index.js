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


// Getting our index.ejs page, displaying game inventory
app.get('/', async (req, res) => {
    const gameinventory = await GameSchema.find();

    res.render('index', {
        inventory: gameinventory
    });
});

//handling the post request when the user searches for a game term
app.post("/search", async (req, res) =>{
    const searchterm = req.body.searchterm; //pull user sent search term

    if (!(searchterm.match("[A-Za-z0-9]")))//input handling with regex
    {
        res.send("Only letters are allowed when inputting a game title.");
        return;
    }

    const searchedinventory = await GameSchema.find({gameTitle: {$regex: searchterm, $options: 'i'}}); //find games matching term disregarding case sensitivity

    if (!searchedinventory) //if query doesn't find anything
    {
        res.send("No games found with that title.");
    }

    res.render('index', {
        inventory: searchedinventory
    });
});

app.post("/clearsearch", async (req, res, next) => {
    res.redirect('/'); //redirects back to the page with no search term
    next();
});

//handle the post request for adding an item to the cart
app.post('/addtocart', async (req, res) => {
    //pull game id from the form submission
    const gameid = req.body.gameid;
    //console.log(gameid); //sanity check to ensure the game id is being passed correctly

    //find the game in the database
    const game = await GameSchema.findOne({ gameId: gameid });
    if (!game) { //game doesn't exist in the database, send a 404 error
        res.status(404).send("Game not found");
        return;
    }
    var cartarr = req.cookies['cart'] || []; //initialize an empty array to store the cart items
    if (cartarr.includes(gameid)) { //check if the game is already in the cart
        res.send("Game is already in the cart");
        return;
    }
    else
    {
        cartarr.push(gameid); //add the game id to the cart array
        //add the game to the cart
        res.cookie('cart', cartarr, { maxAge: 900000, httpOnly: true });
        res.redirect('/'); //redirect to the main page
    }
});

//handle get request for user cart page
app.get('/cart.ejs', async (req, res) => {
    
    //pull cart items from cookie and store into an array
    var unprocessedcart = req.cookies['cart'] || []; //if no cart cookie exists, initialize an empty array
    var processedcart = []; //initialize an empty array to store the processed cart items

    //search mongodb for each item in the array and return the corresponding game object
    for (let i = 0; i < unprocessedcart.length; i++) {
        const game = await GameSchema.findOne({ gameId: unprocessedcart[i] });
        if(game.available == false) //if the game is not available, remove it from the cart
        {
            //we will not add it to the cart array, but we want to remove it from the list of items in the cart cookie
            req.cookies['cart'] = unprocessedcart.filter(item => item != unprocessedcart[i]); //filter out the game id from the cart array
        }       
        else
        {
            processedcart.push(game); //add the game object to the processed cart array
        }
    }
    //render the cart page with the game objects as json arguments
    res.render('cart', {cart: processedcart})
});

app.post('/removefromcart', async (req, res) => {
    //pull game id from the form submission
    const gameid = req.body.gameid;
    //console.log(gameid); //sanity check to ensure the game id is being passed correctly

    var cart = req.cookies['cart'] || []; //pull cart items from cookie and store into an array
    //now we have to handle removing the specific game id from the cart array.
    cart = cart.filter(item => item != gameid); //filter out the game id from the cart array


    res.cookie('cart', cart, { maxAge: 900000, httpOnly: true }); //reset the cookie with the updated cart array
    res.redirect('/cart.ejs'); //redirect to the cart page to refresh the cart items
});

app.post('/completecheckout', async (req, res) => {
    const {email, estimatedreturndate} = req.body; //pull email and estimated return date from the form submission


    const gamearray = []; //initialize an empty array to store the game objects
    for (let i = 0; i < req.cookies['cart'].length; i++) { //loop through the cart array
        const game = await GameSchema.findOne({ gameId: req.cookies['cart'][i] }); //find the game in the database
        if (!game) { //game doesn't exist in the database, send a 404 error
            res.status(404).send("Game not found");
            return;
        }
        gamearray.push(game.gameId); //add the game object to the array
    }

    if (gamearray.length == 0) //error handling for if the user tries to checkout with an empty cart
    {
        res.send("No games in cart to checkout.");
        return;
    }

    //create a new checkout request in the database with the passed email and estimated return date, while passing our array of game objects to the games field of the checkout request
    CheckoutSchema.create({checkoutid:Date.now(), checkouttype: "Pending", email: email, estimatedreturndate: estimatedreturndate, games: gamearray}); //store the cart items in the games field of the checkout request

    res.cookie('cart', [], { maxAge: 900000, httpOnly: true }); //clear the cart cookie after the checkout request has been submitted

    //NEED IMPLEMENATION FOR EMAILS AND LOGS HERE
    LogSchema.create({timestamp: Date.now(), typeoflog: "Checkout Request", originator: email}); //create a new log entry in the database for the checkout request

    //for emailing the user, "email" is the variable that stores their passed email address


    res.redirect("/checkout-success");
});

app.get('/checkout-success', (req, res) => {
    res.render('checkout-success');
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

//handle post request for our login page (where user sends their email and password)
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

    res.cookie('emailcookie', email, {maxAge:9000, httpOnly:true}); //store the user's email in a cookie for future use, such as logging actions in the databas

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

    const pendingGameNameArray = [pendingcheckouts.length];
    const activeGameNameArray = [activecheckouts.length];

    for (let i = 0; i < pendingcheckouts.length; i++)
    {
        pendingGameNameArray[i] = ""; //set the array index to an empty string so we can concatenate the game names onto it

        for (let j = 0; j < pendingcheckouts[i].games.length; j++) //loop through all the games in the checkout request
        {
            const game = await GameSchema.findOne({gameId: pendingcheckouts[i].games[j]}); //find each game in the checkout request
            if (j != pendingcheckouts[i].games.length - 1) //splitting paths just to allow for cleaner string concatenation
            {
                pendingGameNameArray[i] = pendingGameNameArray[i] + game.gameTitle + ", "; //push name of the game onto the array
            }
            else
            {
                pendingGameNameArray[i] = pendingGameNameArray[i] + game.gameTitle; //push name of the last game onto the array
            }
        }
    }
    for (let i = 0; i < activecheckouts.length; i++)
    {    
        activeGameNameArray[i] = "";
        
        for (let j = 0; j < activecheckouts[i].games.length; j++) //loop through all the games in the checkout request
        {
            const game = await GameSchema.findOne({gameId: activecheckouts[i].games[j]}); //find each game in the checkout request
            if (j != activecheckouts[i].games.length - 1) //splitting paths just to allow for cleaner string concatenation
            {
                activeGameNameArray[i] = activeGameNameArray[i] + game.gameTitle + ", "; //push name of the game onto the array
            }
            else
            {
                activeGameNameArray[i] = activeGameNameArray[i] + game.gameTitle; //push name of the last game onto the array
            }
        }
    }


    //render page and pass queries as json arguments
    res.render('officerview', {pending : pendingcheckouts, active: activecheckouts, pendingarray: pendingGameNameArray, activearray: activeGameNameArray});
});

//handle post request for officer to approve a pending checkout request
app.post('/approveCheckoutRequest', async (req, res) => {
    const {checkoutid} = req.body; //pull checkout mongodb object from the form submission
    await CheckoutSchema.updateOne({ checkouttype: "Pending", checkoutid: checkoutid }, { checkouttype: "Active" }); //update the checkout request in the database to active

    //now we need to update the games in the checkout request to be unavailable
    var checkout = await CheckoutSchema.findOne({checkoutid:checkoutid}); //find the checkout request in the database
    for (let i = 0; i < checkout.games.length; i++) { //loop through the games in the checkout request
        await GameSchema.updateOne({gameId: checkout.games[i]}, {available: false}); //update the game in the database to be unavailable
    }

    //add log and email implementation here
    const email = req.cookies['emailcookie'] //pull the email of the officer from the cookie to log who denied the checkout request
    if(email) //if email is not null, create a log entry
    {
        LogSchema.create({timestamp: Date.now(), typeoflog: "Checkout Approved", originator: email}); //create a new log entry in the database for the checkout request
    }

    const userEmail = checkout.email; //pull the email of the user who made the checkout request for use with emailing them

    res.redirect('/officerview.ejs'); //redirect to the officer view page to refresh the list of pending checkouts
});
//handle post request for officer to deny a pending checkout request
app.post('/denyCheckoutRequest', async (req, res) => {
    const {checkoutid, note} = req.body; //pull checkout mongodb object from the form submission, as well as denial note
    await CheckoutSchema.updateOne({checkoutid: checkoutid }, { checkouttype: "Denied" }); //update the checkout request in the database to denied
    

    //add log and email implementation here
    const email = req.cookies['emailcookie'] //pull the email of the officer from the cookie to log who denied the checkout request
    if(email) //if email is not null, create a log entry
    {
        LogSchema.create({timestamp: Date.now(), typeoflog: "Checkout Denied", originator: email}); //create a new log entry in the database for the checkout request
    }

    const denialnote = req.body.note; //pull the note from the form submission for use with emailing the user
    const userEmail = checkout.email; //pull the email of the user who made the checkout request for use with emailing them



    res.redirect('/officerview.ejs'); //redirect to the officer view page to refresh the list of pending checkouts
});

app.post('/checkinGame', async (req, res) => {
    const {checkoutid} = req.body; //pull checkout mongodb object from the form submission
    await CheckoutSchema.updateOne({checkoutid:checkoutid}, { checkouttype: "Completed" }); //update the checkout request in the database to completed

    //now we need to update the games in the checkout request to be available again
    var checkout = await CheckoutSchema.findOne({checkoutid:checkoutid}); //find the checkout request in the database
    if (!checkout) { //if the checkout request is not found in the database, send a 404 error
        res.status(404).send("Checkout request not found");
        return;
    }

    for (let i = 0; i < checkout.games.length; i++) { //loop through the games in the checkout request
        await GameSchema.updateOne({gameId: checkout.games[i]}, {available: true}); //update the game in the database to be available again
    }

    //add log and email implementation here
    const email = req.cookies['emailcookie'] //pull the email of the officer from the cookie to log who denied the checkout request
    if(email) //if email is not null, create a log entry
    {
        LogSchema.create({timestamp: Date.now(), typeoflog: "Game checked back in", originator: email}); //create a new log entry in the database for the checkout request
    }

    const userEmail = checkout.email; //pull the email of the user who made the checkout request for use with emailing them



    res.redirect('/officerview.ejs'); //redirect to the officer view page to refresh the list of pending checkouts

});

app.listen(process.env.PORT, () => { //start our server on the PORT variable from our .env file
  console.log(`Server is running on port ${process.env.PORT}`);
});