
import sendEmail from "./email.js";

// Notify officers when a checkout request is submitted
export const notifyOfficersNewRequest = async (officerEmails, checkout) => {
    const subject = "New Games Club Checkout Request";

    const message = `
A new checkout request has been submitted.

Member: ${checkout.email}
Estimated Return Date: ${checkout.estimatedreturndate}

Please log in to GamesClubApp to review the request.
    `;

    for (const email of officerEmails) {
        await sendEmail(email, subject, message);
    }
};

// Notify a member when their request is approved
export const notifyMemberApproved = async (checkout) => {
    const subject = "Games Club Checkout Approved";

    const message = `
Your Games Club checkout request has been approved.

Return Date: ${checkout.estimatedreturndate}

Please contact a Games Club officer if you have questions.
    `;

    await sendEmail(checkout.email, subject, message);
};

// Notify a member when their request is denied
export const notifyMemberDenied = async (checkout, reason) => {
    const subject = "Games Club Checkout Request Denied";

    const message = `
Your Games Club checkout request has been denied.

Reason: ${reason}

Please contact a Games Club officer if you have questions.
    `;

    await sendEmail(checkout.email, subject, message);
};
