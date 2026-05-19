const nodemailer = require("nodemailer");

/**
 * Send an approval email to the voter
 */
const sendApprovalEmail = async (voterEmail, voterName) => {
  try {
    // For development, we'll use a test account (Ethereal)
    // In production, you would use Gmail/Outlook/SendGrid details in .env
    const testAccount = await nodemailer.createTestAccount();

    const transporter = nodemailer.createTransport({
      host: "smtp.ethereal.email",
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });

    const mailOptions = {
      from: '"Vote Setu Team" <noreply@votesetu.com>',
      to: voterEmail,
      subject: "🗳️ Your Voter Registration is Approved!",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 10px; overflow: hidden;">
          <div style="background: linear-gradient(135deg, #6366f1, #8b5cf6); padding: 20px; text-align: center; color: white;">
            <h1 style="margin: 0;">Vote Setu</h1>
            <p style="margin: 5px 0 0 0;">Bridging Every Voice</p>
          </div>
          <div style="padding: 30px; color: #333; line-height: 1.6;">
            <h2>Hello ${voterName},</h2>
            <p>Great news! Your registration request for the <strong>Decentralized Voting System</strong> has been officially approved by the administrator.</p>
            <div style="background: #f9f9f9; padding: 15px; border-left: 4px solid #6366f1; margin: 20px 0;">
              <p style="margin: 0;"><strong>Status:</strong> Approved & Authorized</p>
              <p style="margin: 5px 0 0 0;"><strong>Access:</strong> Your wallet is now whitelisted on the blockchain.</p>
            </div>
            <p>You can now participate in all ongoing elections and cast your vote securely.</p>
            <div style="text-align: center; margin-top: 30px;">
              <a href="http://localhost:3000/elections" style="background: #6366f1; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold;">Go to Elections</a>
            </div>
          </div>
          <div style="background: #f4f4f4; padding: 15px; text-align: center; color: #777; font-size: 12px;">
            <p>© 2026 Vote Setu. All rights reserved.</p>
            <p>This is an automated message, please do not reply.</p>
          </div>
        </div>
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log("📧 Email sent: %s", info.messageId);
    console.log("🔗 Preview URL: %s", nodemailer.getTestMessageUrl(info));
    
    return info;
  } catch (error) {
    console.error("❌ Email sending failed:", error);
    throw error;
  }
};

module.exports = { sendApprovalEmail };
