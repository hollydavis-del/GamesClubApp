
import sendEmail from "./email.js";

// Notify officers when a checkout request is submitted
export const notifyOfficersNewRequest = async (officerEmails, checkout) => {

    const subject = "New Games Club Checkout Request";

    const message = `
A new checkout request has been submitted.

Member Name: ${checkout.name || "Not provided"}
Member Email: ${checkout.email}
Requested Games: ${checkout.games.join(", ")}
Estimated Return Date: ${checkout.estimatedreturndate
    ? new Date(checkout.estimatedreturndate).toLocaleDateString()
    : "Not specified"}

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
Hello ${checkout.name || "Games Club Member"},

Your Games Club checkout request has been approved!

Requested Games: ${checkout.games.join(", ")}

Expected Return Date: ${checkout.estimatedreturndate
    ? new Date(checkout.estimatedreturndate).toLocaleDateString()
    : "Not specified"}

Please make sure all games are returned by the expected return date.

Contact a Games Club officer if you have any questions.

DSU Games Club
    `;

    await sendEmail(checkout.email, subject, message);
};


// Notify a member when their request is denied
export const notifyMemberDenied = async (checkout, reason) => {

    const subject = "Games Club Checkout Request Denied";

    const message = `
Hello ${checkout.name || "Games Club Member"},

Unfortunately, your Games Club checkout request has been denied.

Requested Games: ${checkout.games.join(", ")}

Reason for Denial:
${reason}

Please contact a Games Club officer if you have questions.

DSU Games Club
    `;

    await sendEmail(checkout.email, subject, message);
};


// Notify a member that their return date is approaching
export const notifyMemberUpcomingReturn = async (checkout) => {

    const subject = "Games Club Checkout Reminder";

    const message = `
Hello ${checkout.name || "Games Club Member"},

This is a reminder that your Games Club checkout is due soon.

Checked Out Games: ${checkout.games.join(", ")}

Expected Return Date: ${new Date(checkout.estimatedreturndate).toLocaleDateString()}

Please remember to return your games by the expected return date.

If you have already returned your games, please disregard this message.

DSU Games Club
    `;

    await sendEmail(checkout.email, subject, message);
};


// Notify a member that their checkout is overdue
export const notifyMemberOverdue = async (checkout) => {

    const subject = "Overdue Games Club Checkout";

    const message = `
Hello ${checkout.name || "Games Club Member"},

Our records show that your Games Club checkout is overdue.

Checked Out Games: ${checkout.games.join(", ")}

Expected Return Date: ${new Date(checkout.estimatedreturndate).toLocaleDateString()}

Please return your outstanding games as soon as possible.

If you have already returned your games, please contact a Games Club officer so they can update the checkout record.

DSU Games Club
    `;

    await sendEmail(checkout.email, subject, message);
};
