
import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcrypt";
import session from "express-session";
import MongoStore from "connect-mongo";

// Import all models
import GameSchema from "./models/game.js";
import CheckoutSchema from "./models/checkoutrequest.js";
import LogSchema from "./models/log.js";
import AccountSchema from "./models/account.js";

// Import notification functions
import {
    notifyOfficersNewRequest,
    notifyMemberApproved,
    notifyMemberDenied
} from "./utils/notifications.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Check required environment variables
if (!process.env.MONGO_URL || !process.env.SESSION_SECRET) {
    throw new Error("MONGO_URL and SESSION_SECRET must be set in .env");
}

// ==========================================
// MONGODB CONNECTION
// ==========================================

mongoose.connect(process.env.MONGO_URL)
    .then(() => console.log("Connected to MongoDB"))
    .catch((err) => console.error("MongoDB connection error:", err));

// ==========================================
// MIDDLEWARE
// ==========================================

app.set("view engine", "ejs");

app.use(express.static("public"));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Trust the proxy when running behind one in production
if (process.env.NODE_ENV === "production") {
    app.set("trust proxy", 1);
}

// Store login sessions in MongoDB
app.use(session({
    name: "gamesclub.sid",
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
        mongoUrl: process.env.MONGO_URL,
        collectionName: "sessions",
        ttl: 14 * 24 * 60 * 60
    }),
    cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 14 * 24 * 60 * 60 * 1000
    }
}));

// ==========================================
// AUTHENTICATION HELPERS
// ==========================================

// Require a user to be logged in
function requireLogin(req, res, next) {
    if (!req.session.user) {
        return res.redirect("/login.ejs");
    }

    next();
}

// Require a specific account type
function requireRole(...allowedRoles) {
    return (req, res, next) => {
        if (!req.session.user) {
            return res.redirect("/login.ejs");
        }

        if (!allowedRoles.includes(req.session.user.accounttype)) {
            return res.status(403).send(
                "You do not have permission to access this page."
            );
        }

        next();
    };
}

// ==========================================
// CREATE AUDIT LOG ENTRY
// ==========================================

async function createLog(typeoflog, origin) {
    await LogSchema.create({
        typeoflog,
        origin,
        timestamp: new Date()
    });
}

// ==========================================
// GET ROUTES
// ==========================================

// Display game inventory
app.get("/", async (req, res) => {
    try {
        const gameinventory = await GameSchema.find();

        res.render("index", {
            inventory: gameinventory
        });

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

// Display login page
app.get("/login.ejs", (req, res) => {
    if (req.session.user) {
        if (req.session.user.accounttype === "Manager") {
            return res.redirect("/managerview.ejs");
        }

        return res.redirect("/officerview.ejs");
    }

    res.render("login", { error: null });
});

// ==========================================
// LOGIN
// ==========================================

app.post("/login", async (req, res) => {
    try {
        const email = req.body.email?.trim().toLowerCase();
        const password = req.body.password;

        if (!email || !password) {
            return res.status(400).render("login", {
                error: "Please enter your email and password."
            });
        }

        // Find the account
        const account = await AccountSchema.findOne({
            email: email
        });

        if (!account) {
            return res.status(401).render("login", {
                error: "Invalid email or password."
            });
        }

        // Check the password
        const passwordMatches = await bcrypt.compare(
            password,
            account.hashedpassword
        );

        if (!passwordMatches) {
            return res.status(401).render("login", {
                error: "Invalid email or password."
            });
        }

        // Only allow recognized account types
        if (!["Officer", "Manager"].includes(account.accounttype)) {
            return res.status(403).render("login", {
                error: "This account does not have dashboard access."
            });
        }

        // Regenerate the session after successful login
        req.session.regenerate((error) => {
            if (error) {
                console.error("Session error:", error);

                return res.status(500).render("login", {
                    error: "Unable to log in. Please try again."
                });
            }

            // Store account information in the session
            req.session.user = {
                id: account._id.toString(),
                email: account.email,
                accounttype: account.accounttype
            };

            req.session.save((saveError) => {
                if (saveError) {
                    console.error("Session save error:", saveError);

                    return res.status(500).render("login", {
                        error: "Unable to complete login."
                    });
                }

                if (account.accounttype === "Manager") {
                    return res.redirect("/managerview.ejs");
                }

                res.redirect("/officerview.ejs");
            });
        });

    } catch (error) {
        console.error("Login error:", error);

        res.status(500).render("login", {
            error: "Something went wrong during login."
        });
    }
});

// ==========================================
// LOGOUT
// ==========================================

app.post("/logout", requireLogin, (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            console.error("Logout error:", error);
            return res.status(500).send("Unable to log out.");
        }

        res.clearCookie("gamesclub.sid");
        res.redirect("/login.ejs");
    });
});

// ==========================================
// CHANGE PASSWORD PAGE
// ==========================================

// ==========================================
// CHANGE PASSWORD
// ==========================================

app.get("/changepassword.ejs", requireLogin, (req, res) => {
    res.render("changepassword", {
        error: null,
        success: null
    });
});

app.post("/changepassword", requireLogin, async (req, res) => {
    try {
        const { oldPassword, newPassword, confirmPassword } = req.body;

        // Make sure all fields are filled in
        if (!oldPassword || !newPassword || !confirmPassword) {
            return res.status(400).render("changepassword", {
                error: "Please fill in all password fields.",
                success: null
            });
        }

        // Check minimum password length
        if (newPassword.length < 8) {
            return res.status(400).render("changepassword", {
                error: "Your new password must be at least 8 characters long.",
                success: null
            });
        }

        // Make sure the new passwords match
        if (newPassword !== confirmPassword) {
            return res.status(400).render("changepassword", {
                error: "The new passwords do not match.",
                success: null
            });
        }

        // Find the currently logged-in account
        const account = await AccountSchema.findById(
            req.session.user.id
        );

        if (!account) {
            return res.status(404).render("changepassword", {
                error: "Account not found.",
                success: null
            });
        }

        // Verify the current password
        const passwordMatches = await bcrypt.compare(
            oldPassword,
            account.hashedpassword
        );

        if (!passwordMatches) {
            return res.status(401).render("changepassword", {
                error: "Your current password is incorrect.",
                success: null
            });
        }

        // Prevent reusing the current password
        if (oldPassword === newPassword) {
            return res.status(400).render("changepassword", {
                error: "Your new password must be different from your current password.",
                success: null
            });
        }

        // Hash and save the new password
        account.hashedpassword = await bcrypt.hash(newPassword, 12);

        await account.save();

        res.render("changepassword", {
            error: null,
            success: "Your password was successfully changed!"
        });

    } catch (error) {
        console.error("Password change error:", error);

        res.status(500).render("changepassword", {
            error: "Something went wrong changing your password.",
            success: null
        });
    }
});

// ==========================================
// MANAGER DASHBOARD
// ==========================================

app.get(
    "/managerview.ejs",
    requireRole("Manager"),
    async (req, res) => {
        try {
            const accounts = await AccountSchema.find();

            const logs = await LogSchema.find().sort({
                timestamp: -1
            });

            res.render("managerview", {
                account: accounts,
                log: logs
            });

        } catch (error) {
            console.error("Error loading manager dashboard:", error);
            res.status(500).send("Unable to load manager dashboard.");
        }
    }
);

// ==========================================
// OFFICER DASHBOARD
// ==========================================

app.get(
    "/officerview.ejs",
    requireRole("Officer", "Manager"),
    async (req, res) => {
        try {
            const pendingcheckouts = await CheckoutSchema.find({
                checkouttype: "Pending"
            });

            const activecheckouts = await CheckoutSchema.find({
                checkouttype: "Active"
            });

            // Attach game details to each checkout
            const addGameDetails = async (checkouts) => {
                return Promise.all(
                    checkouts.map(async (checkout) => {
                        const games = await GameSchema.find({
                            gameid: { $in: checkout.games }
                        });

                        const gameDetails = checkout.games.map(gameid => {
                            const game = games.find(
                                item => item.gameid === gameid
                            );

                            const returned = (
                                checkout.returnedGames || []
                            ).some(
                                item => item.gameid === gameid
                            );

                            return {
                                gameid,
                                title: game ? game.title : "Game not found",
                                returned
                            };
                        });

                        return {
                            ...checkout.toObject(),
                            gameDetails,
                            gameTitles: gameDetails.map(game => game.title)
                        };
                    })
                );
            };

            const pending = await addGameDetails(pendingcheckouts);
            const active = await addGameDetails(activecheckouts);

            res.render("officerview", {
                pending,
                active
            });

        } catch (error) {
            console.error(error);
            res.status(500).send("Unable to load officer dashboard.");
        }
    }
);

// ==========================================
// SUBMIT CHECKOUT REQUEST
// ==========================================

app.post("/submit-checkout", async (req, res) => {
    try {
        const email = req.body.email?.trim();

        const estimatedreturndate = new Date(
            req.body.estimatedreturndate
        );

        let games = req.body.games;

        if (!Array.isArray(games)) {
            games = games ? [games] : [];
        }

        games = [...new Set(games.map(Number))];

        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).send(
                "Please enter a valid email address."
            );
        }

        if (
            games.length === 0 ||
            games.some(id => !Number.isSafeInteger(id))
        ) {
            return res.status(400).send(
                "Please select at least one valid game."
            );
        }

        if (
            isNaN(estimatedreturndate.getTime()) ||
            estimatedreturndate <= new Date()
        ) {
            return res.status(400).send(
                "Please select a future return date."
            );
        }

        const selectedGames = await GameSchema.find({
            gameid: { $in: games }
        });

        if (selectedGames.length !== games.length) {
            return res.status(400).send(
                "One or more selected games do not exist."
            );
        }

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

        const checkout = await CheckoutSchema.create({
            checkouttype: "Pending",
            email,
            estimatedreturndate,
            games
        });

        console.log("Checkout request created:", checkout._id);

        const officers = await AccountSchema.find({
            accounttype: { $in: ["Officer", "Manager"] }
        });

        const officerEmails = officers
            .map(account => account.email)
            .filter(Boolean);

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

        res.status(201).send(
            "Your checkout request was submitted successfully!"
        );

    } catch (error) {
        console.error("Checkout submission error:", error);

        res.status(500).send(
            "Something went wrong submitting your request."
        );
    }
});

// ==========================================
// APPROVE CHECKOUT REQUEST
// ==========================================

app.post(
    "/approve-checkout/:id",
    requireRole("Officer", "Manager"),
    async (req, res) => {
        try {
            const checkout = await CheckoutSchema.findOne({
                _id: req.params.id,
                checkouttype: "Pending"
            });

            if (!checkout) {
                return res.status(404).send(
                    "Pending checkout request not found."
                );
            }

            const games = await GameSchema.find({
                gameid: { $in: checkout.games }
            });

            if (games.length !== checkout.games.length) {
                return res.status(400).send(
                    "Some games could not be found."
                );
            }

            if (games.some(game => game.ischeckedout)) {
                return res.status(400).send(
                    "One or more games are already checked out."
                );
            }

            const updateResult = await GameSchema.updateMany(
                {
                    gameid: { $in: checkout.games },
                    ischeckedout: false
                },
                {
                    $set: {
                        ischeckedout: true,
                        expectedreturndate: checkout.estimatedreturndate
                    },
                    $unset: {
                        returnedat: ""
                    }
                }
            );

            if (updateResult.modifiedCount !== checkout.games.length) {
                return res.status(400).send(
                    "Unable to approve checkout. One or more games may no longer be available."
                );
            }

            checkout.checkouttype = "Active";
            checkout.approvedBy = req.session.user.email;
            checkout.approvedAt = new Date();

            await checkout.save();

            await createLog(
                `Checkout approved: ${checkout._id}`,
                req.session.user.email
            );

            console.log("Checkout approved:", checkout._id);

            try {
                await notifyMemberApproved(checkout);
                console.log("Approval email sent.");

            } catch (emailError) {
                console.error(
                    "Checkout approved, but email failed:",
                    emailError
                );
            }

            res.redirect("/officerview.ejs");

        } catch (error) {
            console.error("Error approving checkout:", error);

            res.status(500).send(
                "Unable to approve checkout request."
            );
        }
    }
);

// ==========================================
// DENY CHECKOUT REQUEST
// ==========================================

app.post(
    "/deny-checkout/:id",
    requireRole("Officer", "Manager"),
    async (req, res) => {
        try {
            const checkout = await CheckoutSchema.findOne({
                _id: req.params.id,
                checkouttype: "Pending"
            });

            if (!checkout) {
                return res.status(404).send(
                    "Pending checkout request not found."
                );
            }

            const reason = req.body.reason?.trim();

            if (!reason) {
                return res.status(400).send(
                    "Please provide a reason for denying the request."
                );
            }

            checkout.checkouttype = "Denied";
            checkout.denialReason = reason;
            checkout.deniedBy = req.session.user.email;
            checkout.deniedAt = new Date();

            await checkout.save();

            await createLog(
                `Checkout denied: ${checkout._id} - Reason: ${reason}`,
                req.session.user.email
            );

            console.log("Checkout denied:", checkout._id);

            try {
                await notifyMemberDenied(checkout, reason);
                console.log("Denial email sent.");

            } catch (emailError) {
                console.error(
                    "Request denied, but email failed:",
                    emailError
                );
            }

            res.redirect("/officerview.ejs");

        } catch (error) {
            console.error("Error denying checkout:", error);

            res.status(500).send(
                "Unable to deny checkout request."
            );
        }
    }
);

// ==========================================
// RETURN INDIVIDUAL GAME
// ==========================================

app.post(
    "/return-game/:checkoutId/:gameid",
    requireRole("Officer", "Manager"),
    async (req, res) => {
        try {
            const gameId = Number(req.params.gameid);

            if (!Number.isSafeInteger(gameId)) {
                return res.status(400).send("Invalid game ID.");
            }

            const checkout = await CheckoutSchema.findOne({
                _id: req.params.checkoutId,
                checkouttype: "Active",
                games: gameId,
                "returnedGames.gameid": { $ne: gameId }
            });

            if (!checkout) {
                return res.status(404).send(
                    "Checkout not found, game already returned, or checkout is not active."
                );
            }

            const game = await GameSchema.findOne({
                gameid: gameId,
                ischeckedout: true
            });

            if (!game) {
                return res.status(400).send(
                    "This game is not currently checked out."
                );
            }

            game.ischeckedout = false;
            game.returnedat = new Date();
            game.expectedreturndate = undefined;

            await game.save();

            checkout.returnedGames.push({
                gameid: gameId,
                returnedAt: new Date()
            });

            const returnedGameIds = checkout.returnedGames.map(
                item => item.gameid
            );

            const allGamesReturned = checkout.games.every(
                id => returnedGameIds.includes(id)
            );

            if (allGamesReturned) {
                checkout.checkouttype = "Returned";
                checkout.completedAt = new Date();
            }

            await checkout.save();

            await createLog(
                `Game returned: ${game.title} (Game ID: ${gameId})`,
                req.session.user.email
            );

            console.log("Game returned:", gameId);

            if (allGamesReturned) {
                console.log(
                    "All games returned for checkout:",
                    checkout._id
                );
            }

            res.redirect("/officerview.ejs");

        } catch (error) {
            console.error("Error returning game:", error);
            res.status(500).send("Unable to return game.");
        }
    }
);

// ==========================================
// START SERVER
// ==========================================

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
