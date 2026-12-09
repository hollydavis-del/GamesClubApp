
import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

// Check that the required email settings exist
const requiredSettings = [
    "EMAIL_HOST",
    "EMAIL_PORT",
    "EMAIL_USER",
    "EMAIL_PASSWORD"
];

const missingSettings = requiredSettings.filter(
    setting => !process.env[setting]
);

if (missingSettings.length > 0) {
    console.error(
        "Missing email configuration:",
        missingSettings.join(", ")
    );
}

// Configure email transporter
const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT),
    secure: process.env.EMAIL_SECURE === "true",

    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
    }
});


// Reusable function for sending emails
const sendEmail = async (to, subject, message) => {

    if (missingSettings.length > 0) {
        throw new Error(
            "Email configuration is incomplete. Check your .env file."
        );
    }

    try {

        const info = await transporter.sendMail({
            from: `"DSU Games Club" <${process.env.EMAIL_USER}>`,
            to,
            subject,
            text: message
        });

        console.log("Email successfully sent:", info.messageId);

        return info;

    } catch (error) {

        console.error("Failed to send email:", error.message);

        throw error;

    }
};

export default sendEmail;
