const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: false, // true for port 465
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const sendVerificationEmail = async (email, token) => {
  const verifyUrl = `${process.env.APP_URL}/api/auth/verify-email?token=${token}`;

  await transporter.sendMail({
    from: `"Hadana" <${process.env.SMTP_USER}>`,
    to: email,
    subject: "Verify Your Email Address - Hadana",
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
      </head>
      <body style="margin: 0; padding: 0; background-color: #f7f9fc;">
        <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; color: #333333; background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.05); margin-top: 40px; margin-bottom: 40px;">
          <!-- Header / Logo -->
          <div style="text-align: center; padding-bottom: 30px;">
            <h1 style="margin: 0; font-size: 32px; font-weight: 800; letter-spacing: -0.5px;">
              <span style="color: #F48299;">H</span><span style="color: #FFC740;">a</span><span style="color: #3BA172;">d</span><span style="color: #5E9CEF;">a</span><span style="color: #F48299;">n</span><span style="color: #FFC740;">a</span>
            </h1>
          </div>

          <div style="text-align: center;">
            <h2 style="margin: 0; font-size: 24px; font-weight: 700; color: #1a1a1a;">Verify Your Email Address</h2>
            <p style="margin: 10px 0 30px; font-size: 16px; color: #666666;">Thank you for registering with Hadana</p>
          </div>

          <div style="font-size: 16px; line-height: 1.6; color: #444444;">
            <p style="margin-top: 0;">Hello,</p>
            <p>Welcome to Hadana! We're so excited to have you and your little one join our family. To complete your registration and access our crèche services, please verify your email address by clicking the button below.</p>
            
            <div style="text-align: center; margin: 35px 0;">
              <a href="${verifyUrl}" style="background-color: #5E9CEF; color: #ffffff; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 16px; display: inline-block; box-shadow: 0 4px 6px rgba(94, 156, 239, 0.25);">Verify Email Address</a>
            </div>

            <p style="text-align: center; font-size: 14px; color: #888888; margin-bottom: 5px;">Or copy and paste this link into your browser:</p>
            <p style="text-align: center; font-size: 14px; word-break: break-all; margin-top: 0;">
              <a href="${verifyUrl}" style="color: #5E9CEF; text-decoration: none;">${verifyUrl}</a>
            </p>

            <!-- Security Notice -->
            <div style="background-color: #f8fafc; border-left: 4px solid #3BA172; padding: 16px; margin: 35px 0; border-radius: 0 8px 8px 0;">
              <p style="margin: 0 0 8px; font-weight: 600; color: #1a1a1a; display: flex; align-items: center; justify-content: flex-start;">
                <span style="margin-right: 8px; font-size: 18px;">🛡️</span> Security Notice
              </p>
              <p style="margin: 0; font-size: 14px; color: #64748b; line-height: 1.5;">This verification link will expire in 24 hours. For your security, please do not share this email with anyone.</p>
            </div>

            <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 40px 0;" />

            <!-- Need Help -->
            <h3 style="margin: 0 0 15px; font-size: 18px; color: #1a1a1a; font-weight: 600;">Need Help?</h3>
            <p style="margin: 0 0 20px; font-size: 15px; color: #64748b;">Our friendly support team is always here to assist you:</p>
            
            <table cellpadding="0" cellspacing="0" style="width: 100%; font-size: 14px; color: #64748b; margin-bottom: 40px; line-height: 1.5;">
              <tr>
                <td style="padding-bottom: 12px; width: 30px; font-size: 18px;">✉️</td>
                <td style="padding-bottom: 12px;"><a href="mailto:support@hadana.com" style="color: #64748b; text-decoration: none;">support@hadana.com</a></td>
              </tr>
              <tr>
                <td style="padding-bottom: 12px; width: 30px; font-size: 18px;">📞</td>
                <td style="padding-bottom: 12px;">+1 (555) 123-4567</td>
              </tr>
              <tr>
                <td style="width: 30px; font-size: 18px;">🕒</td>
                <td>Monday - Friday, 9:00 AM - 6:00 PM EST</td>
              </tr>
            </table>

            <!-- Footer -->
            <div style="text-align: center; font-size: 13px; color: #94a3b8; margin-top: 40px;">
              <p style="margin: 0 0 15px; letter-spacing: 8px;">
                <span style="font-size: 18px;">🧸</span>
                <span style="font-size: 18px;">🎨</span>
                <span style="font-size: 18px;">📚</span>
              </p>
              <p style="margin: 0 0 8px;">&copy; ${new Date().getFullYear()} Hadana. All rights reserved.</p>
              <p style="margin: 0 0 20px;">123 Crèche Lane, Childcare City, State 12345</p>
              <p style="margin: 0;">
                <a href="#" style="color: #94a3b8; text-decoration: none;">Unsubscribe</a> &nbsp;|&nbsp; 
                <a href="#" style="color: #94a3b8; text-decoration: none;">Privacy Policy</a> &nbsp;|&nbsp; 
                <a href="#" style="color: #94a3b8; text-decoration: none;">Terms of Service</a>
              </p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `,
  });
};

module.exports = sendVerificationEmail;