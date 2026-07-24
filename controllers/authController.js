const bcrypt = require('bcryptjs');
const { User } = require('../models');
const jwt = require('jsonwebtoken')
const SECRET_KEY = process.env.SECRET_KEY;
const crypto = require("crypto");
const sendVerificationEmail = require("../utils/sendEmail");


const register = async (req, res) => {
  try {
    const {
      firstname, lastname,
      email, password, phone
    } = req.body;



    const hashedPassword = await bcrypt.hash(password, 10);
    const role = req.body.role || "parent";
    const activate = req.body.activate || false;

    // check if user exists
    const existingUser = await User.findOne({
      where: { email }
    });

    if (existingUser) {
      return res.status(400).json({
        message: "Cet email est déjà utilisé."
      });
    }
    const token = crypto.randomBytes(32).toString("hex");
    console.log("Generating token:", token);

    // create user
    const user = await User.create({
      firstname,
      lastname,
      email,
      password: hashedPassword,
      phone,
      role,
      activate,
      verificationToken: token,
      verificationTokenExpiry: new Date(Date.now() + 24 * 60 * 60 * 1000)
    });

    // ✅ Emit Socket.io event for real-time dashboard update
    const { io } = require("../index");
    if (io) {
      io.emit("dashboard_update", { type: "NEW_USER", user: { firstname, lastname, role } });
    }

    console.log("User created with token:", user.verificationToken);
    console.log("User data:", user.toJSON());

    // Send verification email
    try {
      await sendVerificationEmail(email, token);
    } catch (emailErr) {
      console.error("Failed to send verification email:", emailErr);
      // We still created the user, but noted the email failed
    }

    res.status(201).json({
      message: "Utilisateur créé avec succès. Veuillez vérifier votre email.",
      user: {
        id: user.id,
        email: user.email,
        firstname: user.firstname,
        lastname: user.lastname
      }
    });

  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
};


const sendEmailVerification = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ where: { email } });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.activate) {
      return res.status(400).json({ message: "Email already verified" });
    }

    const token = crypto.randomBytes(32).toString("hex");
    user.verificationToken = token;
    user.verificationTokenExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await user.save();

    await sendVerificationEmail(email, token);

    res.status(200).json({ message: "Verification email sent" });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


const verifyEmail = async (req, res) => {
  try {
    const { token: verificationToken } = req.query;

    const user = await User.findOne({ where: { verificationToken } });


    if (!user) {
      return res.status(400).json({ message: "Invalid token" });
    }

    if (user.verificationTokenExpiry < new Date()) {
      return res.status(400).json({ message: "Token expired" });
    }

    user.activate = true;
    user.verificationToken = null;
    user.verificationTokenExpiry = null;
    await user.save();

    // Generate JWT token so user is automatically "logged in" after verification
    const token = jwt.sign(
      { id: user.id, role: user.role },
      SECRET_KEY,
      { expiresIn: "7d" }
    );

    const { password: _, ...userWithoutPassword } = user.toJSON();

    // Redirect to frontend enrollment page with success status, token and user data
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    const userData = encodeURIComponent(JSON.stringify(userWithoutPassword));
    res.redirect(`${frontendUrl}/auth/enrollment?verified=true&token=${token}&user=${userData}`);



  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. check user exists
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // 2. check account activated
    if (!user.activate) {
      return res.status(403).json({ message: "Account not activated. Check your email." });
    }

    // 3. check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Wrong password" });
    }

    // 4. generate token
    const token = jwt.sign(
      { id: user.id, role: user.role },
      SECRET_KEY,
      { expiresIn: "7d" }
    );

    const { password: _, ...userWithoutPassword } = user.toJSON();

    res.status(200).json({
      message: "User logged in successfully",
      token,
      user: userWithoutPassword
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


module.exports = { register, login, sendEmailVerification, verifyEmail };
