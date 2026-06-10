const bcrypt = require('bcryptjs');
const { User } = require('../models');
const jwt =require('jsonwebtoken')
const SECRET_KEY = process.env.SECRET_KEY;
const crypto = require("crypto");
const sendVerificationEmail = require("../utils/sendEmail");


const register = async (req, res) => {
  try {
    const { firstname, lastname, email, password } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    const role = req.body.role || "parent";
    const activate = req.body.activate || false;
    // check if user exists
    const existingUser = await User.findOne({
      where: { email }
    });

    if (existingUser) {
      return res.status(400).json({
        message: "User already exists"
      });
    }

    // create user
    const user = await User.create({
     firstname,
     lastname,
     email,
     password:hashedPassword,
     role,
     activate
    });

    res.status(201).json({
      message: "User created successfully",
      user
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
    const { token } = req.query;

    const user = await User.findOne({ where: { verificationToken: token } });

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

    res.status(200).json({ message: "Email verified successfully" });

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

module.exports = { register,login, sendEmailVerification, verifyEmail };
