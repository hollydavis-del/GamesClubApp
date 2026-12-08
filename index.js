
import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";

// Import all models
import GameSchema from "./models/game.js";
import CheckoutSchema from "./models/checkoutrequest.js";
import LogSchema from "./models/log.js";
import AccountSchema from "./models/account.js";

// Import notification functions
import { notifyOfficersNewRequest } from "./utils/notifications.js";

dotenv.config();

const app = express();

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URL)
    .then(() => {
        console.log("Connected to MongoDB");
    })
    .catch((err) => {
        console.error(err);
    });

// Configure EJS and middleware
app.set("view engine", "ejs");
app.use(express.static("public"));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// ==========================================
// GET ROUTES
// ==========================================

// Display game inventory
app.get("/", async (req, res) => {
    try {
        const gameinventory = await GameSchema.find();
        res.render("index", { inventory: gameinventory });
    } catch (error) {
        console.error(error);
        res.status(500).send("Unable to load inventory.");
    }
});

// Display checkout cart
app.get("/cart.ejs", async (req, res) => {
    try {
        const gameinventory = await GameSchema.find();

        res.render("cart", {
            inventory: gameinventory
        });
    } catch (error) {
        console.error(error);
        res.status(500).send("Unable to load checkout cart.");
    }
});

// Display change password page
app.get("/changepassword.ejs", (req, res) => {
    res.render("changepassword");
});

// Display login page
app.get("/login.ejs", (req, res) => {
    res.render("login");
});

// Display manager dashboard
app.get("/managerview.ejs", async (req, res) => {
    try {
        const accounts = await AccountSchema.find();
        const logs = await LogSchema.find({
            accounttype: "Officer"
        });

        res.render("managerview", {
            account: accounts,
            log: logs
        });
    } catch (error) {
        console.error(error);
        res.status(500).send("Unable to load manager dashboard.");
    }
});

// Display officer dashboard
app.get("/officerview.ejs", async (req, res) => {
    try {
        // Fetch pending and active checkouts
        const pendingcheckouts = await CheckoutSchema.find({
            checkouttype: "Pending"
        });

        const activecheckouts = await CheckoutSchema.find({
            checkouttype: "Active"
        });

        // Attach game titles to checkout requests
        const addGameTitles = async (checkouts) => {
            return Promise.all(checkouts.map(async (checkout) => {
                const games = await GameSchema.find({
                    gameid: { $in: checkout.games }
                });

                return {
                    ...checkout.toObject(),
                    gameTitles: games.map(game => game.title)
                };
            }));
        };

        const pending = await addGameTitles(pendingcheckouts);
        const active = await addGameTitles(activecheckouts);

        res.render("officerview", {
            pending,
            active
        });

    } catch (error) {
        console.error(error);
        res.status(500).send("Unable to load officer dashboard.");
    }
});

// ==========================================
// POST ROUTES
// ==========================================

// Submit a new checkout request
app.post("/submit-checkout", async (req, res) => {
    try {
        const email = req.body.email?.trim();
        const estimatedreturndate = new Date(
            req.body.estimatedreturndate
        );

        // Get selected game IDs
        let games = req.body.games;

        if (!Array.isArray(games)) {
            games = games ? [games] : [];
        }

        games = [...new Set(games.map(Number))];

        // Validate email
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).send(
                "Please enter a valid email address."
            );
        }

        // Validate games
        if (
            games.length === 0 ||
            games.some(id => !Number.isSafeInteger(id))
        ) {
            return res.status(400).send(
                "Please select at least one valid game."
            );
        }

        // Validate return date
        if (
            isNaN(estimatedreturndate.getTime()) ||
            estimatedreturndate <= new Date()
        ) {
            return res.status(400).send(
                "Please select a future return date."
            );
        }

        // Find selected games
        const selectedGames = await GameSchema.find({
            gameid: { $in: games }
        });

        if (selectedGames.length !== games.length) {
            return res.status(400).send(
                "One or more selected games do not exist."
            );
        }

        // Check game availability
        const unavailableGames = selectedGames.filter(
            game => game.ischeckedout
        );

        if (unavailableGames.length > 0) {
            return res.status(400).send(
                `These games are already checked out: ${
                    unavailableGames.map(game => game.title).join(", ")
                }`
            );
        }

        // Create pending checkout request
        const checkout = await CheckoutSchema.create({
            checkouttype: "Pending",
            email,
            estimatedreturndate,
            games
        });

        console.log("Checkout request created:", checkout._id);

        // Find officers and managers
        const officers = await AccountSchema.find({
            accounttype: { $in: ["Officer", "Manager"] }
        });

        const officerEmails = officers
            .map(account => account.email)
            .filter(Boolean);

        // Send notification emails
        try {
            if (officerEmails.length > 0) {
                await notifyOfficersNewRequest(
                    officerEmails,
                    checkout
                );
                console.log("Officer notifications sent.");
            } else {
                console.warn("No officer email addresses found.");
            }
        } catch (emailError) {
            console.error(
                "Checkout saved, but notification failed:",
                emailError
            );
        }

        return res.status(201).send(
            "Your checkout request was submitted successfully!"
        );

    } catch (error) {
        console.error("Checkout submission error:", error);

        return res.status(500).send(
            "Something went wrong submitting your request."
        );
    }
});

// ==========================================
// START SERVER
// ==========================================

app.listen(process.env.PORT, () => {
    console.log(`Server is running on port ${process.env.PORT}`);
});
