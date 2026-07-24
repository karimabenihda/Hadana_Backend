const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: false, 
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

            <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 40px 0;" />
            <p style="text-align: center; font-size: 13px; color: #94a3b8;">&copy; ${new Date().getFullYear()} Hadana. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `,
  });
};

const sendApprovalEmail = async (email, childName) => {
  await transporter.sendMail({
    from: `"Hadana" <${process.env.SMTP_USER}>`,
    to: email,
    subject: `Félicitations ! Inscription de ${childName} acceptée - Hadana`,
    html: `
      <!DOCTYPE html>
      <html>
      <head><meta charset="utf-8"></head>
      <body style="margin: 0; padding: 0; background-color: #f7f9fc;">
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; color: #333333; background-color: #ffffff; border-radius: 12px; margin-top: 40px;">
          <div style="text-align: center; padding-bottom: 30px;">
            <h1 style="margin: 0; font-size: 32px; font-weight: 800;">
              <span style="color: #F48299;">H</span><span style="color: #FFC740;">a</span><span style="color: #3BA172;">d</span><span style="color: #5E9CEF;">a</span><span style="color: #F48299;">n</span><span style="color: #FFC740;">a</span>
            </h1>
          </div>
          <div style="text-align: center;">
            <h2 style="color: #3BA172;">Bonne nouvelle ! 🎉</h2>
            <p style="font-size: 18px;">L'inscription de <strong>${childName}</strong> a été acceptée.</p>
          </div>
          <div style="padding: 20px; line-height: 1.6;">
            <p>Bonjour,</p>
            <p>Nous sommes ravis de vous informer que votre demande d'inscription pour votre enfant a été validée par notre équipe administrative.</p>
            <p>Vous pouvez dès à présent suivre les prochaines étapes depuis votre tableau de bord parent dans la section "Suivi d'inscription".</p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${process.env.FRONTEND_URL}/dashboard/Parent/track" style="background-color: #3BA172; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: 600;">Voir mon suivi</a>
            </div>
            <p>À très bientôt dans notre établissement !</p>
          </div>
        </div>
      </body>
      </html>
    `,
  });
};

const sendRejectionEmail = async (email, childName, reason) => {
  await transporter.sendMail({
    from: `"Hadana" <${process.env.SMTP_USER}>`,
    to: email,
    subject: `Concernant l'inscription de ${childName} - Hadana`,
    html: `
      <!DOCTYPE html>
      <html>
      <head><meta charset="utf-8"></head>
      <body style="margin: 0; padding: 0; background-color: #f7f9fc;">
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; color: #333333; background-color: #ffffff; border-radius: 12px; margin-top: 40px;">
          <div style="text-align: center; padding-bottom: 30px;">
            <h1 style="margin: 0; font-size: 32px; font-weight: 800;">
              <span style="color: #F48299;">H</span><span style="color: #FFC740;">a</span><span style="color: #3BA172;">d</span><span style="color: #5E9CEF;">a</span><span style="color: #F48299;">n</span><span style="color: #FFC740;">a</span>
            </h1>
          </div>
          <div style="text-align: center;">
            <h2 style="color: #666;">Information sur votre demande</h2>
          </div>
          <div style="padding: 20px; line-height: 1.6;">
            <p>Bonjour,</p>
            <p>Nous avons bien étudié votre dossier d'inscription pour <strong>${childName}</strong>.</p>
            <p>Malheureusement, nous ne pouvons pas donner suite à votre demande pour le moment.</p>
            ${reason ? `<div style="background-color: #fff1f2; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #F48299;"><p style="margin:0;"><strong>Motif:</strong> ${reason}</p></div>` : ''}
            <p>Nous gardons toutefois votre dossier dans notre liste d'attente si vous le souhaitez.</p>
            <p>Merci de votre compréhension.</p>
          </div>
        </div>
      </body>
      </html>
    `,
  });
};

const sendEducatorWelcomeEmail = async (email, password, name) => {
  await transporter.sendMail({
    from: `"Hadana Admin" <${process.env.SMTP_USER}>`,
    to: email,
    subject: "Bienvenue dans l'équipe Hadana - Vos accès",
    html: `
      <!DOCTYPE html>
      <html>
      <head><meta charset="utf-8"></head>
      <body style="margin: 0; padding: 0; background-color: #f7f9fc;">
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; color: #333333; background-color: #ffffff; border-radius: 12px; margin-top: 40px;">
          <div style="text-align: center; padding-bottom: 30px;">
             <h1 style="margin: 0; font-size: 32px; font-weight: 800;">
              <span style="color: #F48299;">H</span><span style="color: #FFC740;">a</span><span style="color: #3BA172;">d</span><span style="color: #5E9CEF;">a</span><span style="color: #F48299;">n</span><span style="color: #FFC740;">a</span>
            </h1>
          </div>
          <div style="padding: 20px; line-height: 1.6;">
            <h2>Bienvenue ${name} !</h2>
            <p>Votre compte éducateur a été créé avec succès par l'administration.</p>
            <p>Voici vos identifiants pour vous connecter à votre espace professionnel :</p>
            <div style="background-color: #f1f5f9; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <p style="margin: 5px 0;"><strong>Email :</strong> ${email}</p>
              <p style="margin: 5px 0;"><strong>Mot de passe :</strong> ${password}</p>
            </div>
            <p>Vous pouvez vous connecter ici :</p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${process.env.FRONTEND_URL}/auth/login" style="background-color: #5E9CEF; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: 600;">Se connecter</a>
            </div>
            <p>Pour des raisons de sécurité, nous vous conseillons de changer votre mot de passe dès votre première connexion.</p>
            <p>Cordialement,<br>L'équipe Hadana</p>
          </div>
        </div>
      </body>
      </html>
    `,
  });
};

module.exports = {
  sendVerificationEmail,
  sendApprovalEmail,
  sendRejectionEmail,
  sendEducatorWelcomeEmail
};