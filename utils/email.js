
const nodemailer = require('nodemailer');
const logger = require('./logger');

const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT), // Convert to number
    secure: process.env.EMAIL_SECURE === 'true', // Use 'true' for 465, 'false' for other ports
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

/**
 * Sends an email using Nodemailer.
 * @param {string} to - Recipient email address.
 * @param {string} subject - Email subject.
 * @param {string} text - Plain text body.
 * @param {string} html - HTML body.
 */
exports.sendEmail = async ({ to, subject, text, html }) => {
    try {
        const mailOptions = {
            from: process.env.EMAIL_FROM || '"RMDS Support" <support@rmds.com>',
            to,
            subject,
            text,
            html,
        };

        const info = await transporter.sendMail(mailOptions);
        logger.info(`Email sent: ${info.messageId} to ${to}`);
        return info;
    } catch (error) {
        logger.error(`Error sending email to ${to}: ${error.message}`);
        throw new Error(`Failed to send email: ${error.message}`);
    }
};

/**
 * Sends a welcome email to a new user.
 * @param {string} email - The user's email address.
 * @param {string} name - The user's name.
 */
exports.sendWelcomeEmail = async (email, name) => {
    const subject = 'Welcome to RMDS!';
    const html = `
        <p>Dear ${name},</p>
        <p>Welcome to RMDS! We're excited to have you on board.</p>
        <p>You can now access our services. If you have any questions, feel free to contact us.</p>
        <p>Best regards,<br>The RMDS Team</p>
    `;
    const text = `Dear ${name},\nWelcome to RMDS! We're excited to have you on board.\nBest regards,\nThe RMDS Team`;

    return exports.sendEmail({ to: email, subject, text, html });
};

// Add other specific email templates here (e.g., password reset, appointment confirmation)