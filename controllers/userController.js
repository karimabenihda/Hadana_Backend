const bcrypt = require("bcryptjs");
const { User } = require("../models");

// ─── GET USERS ────────────────────────────────────────────────────────────────
// admin    → all users
// educator → children only
// parent   → their own children only

const getUsers = async (req, res) => {
  try {
    const { role, id } = req.user;

    let users;

    if (role === "admin") {
      users = await User.findAll({
        attributes: { exclude: ["password", "verificationToken", "verificationTokenExpiry"] }
      });

    } else if (role === "educator") {
      users = await User.findAll({
        where: { role: "child" },
        attributes: { exclude: ["password", "verificationToken", "verificationTokenExpiry"] }
      });

    } else if (role === "parent") {
      users = await User.findAll({
        where: { id: id, role: "child" },
        attributes: { exclude: ["password", "verificationToken", "verificationTokenExpiry"] }
      });

    } else {
      return res.status(403).json({ message: "Access denied" });
    }

    res.status(200).json({ users });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─── GET SINGLE USER ──────────────────────────────────────────────────────────
const getUser = async (req, res) => {
  try {
    const { role, id } = req.user;
    const targetId = parseInt(req.params.id);

    const user = await User.findByPk(targetId, {
      attributes: { exclude: ["password", "verificationToken", "verificationTokenExpiry"] }
    });

    if (!user) return res.status(404).json({ message: "User not found" });

    // parent can only view their own children
    if (role === "parent" && (user.role !== "child" || user.id !== id)) {
      return res.status(403).json({ message: "Access denied" });
    }

    // educator can only view children
    if (role === "educator" && user.role !== "child") {
      return res.status(403).json({ message: "Access denied" });
    }

    res.status(200).json({ user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─── CREATE USER (admin only) ─────────────────────────────────────────────────
// admin can create: parent, educator, admin
const createUser = async (req, res) => {
  try {
    const { firstname, lastname, email, password, role,phone } = req.body;

    const allowedRoles = ["parent", "educator", "admin"];
    if (!allowedRoles.includes(role)) {
      return res.status(400).json({
        message: `Invalid role. Allowed: ${allowedRoles.join(", ")}`
      });
    }

    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return res.status(400).json({ message: "Email already in use" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      firstname,
      lastname,
      email,
      password: hashedPassword,
      phone,
      role,
      activate: true // admin-created users are pre-verified
    });

    const { password: _, ...userWithoutPassword } = user.toJSON();

    res.status(201).json({
      message: "User created successfully",
      user: userWithoutPassword
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─── UPDATE USER (admin only) ─────────────────────────────────────────────────
// admin can edit any user: parent, educator, admin
const updateUser = async (req, res) => {
  try {
    const targetId = req.params.id;
    const { firstname, lastname, email, role, password ,phone} = req.body;

    const user = await User.findByPk(targetId);
    if (!user) return res.status(404).json({ message: "User not found" });

    const allowedRoles = ["parent", "educator", "admin"];
    if (role && !allowedRoles.includes(role)) {
      return res.status(400).json({
        message: `Invalid role. Allowed: ${allowedRoles.join(", ")}`
      });
    }

    // check email uniqueness if changing
    if (email && email !== user.email) {
      const existing = await User.findOne({ where: { email } });
      if (existing) return res.status(400).json({ message: "Email already in use" });
    }

    if (firstname) user.firstname = firstname;
    if (lastname)  user.lastname  = lastname;
    if (email)     user.email     = email;
    if (phone)     user.phone     = phone;
    if (role)      user.role      = role;
    if (password)  user.password  = await bcrypt.hash(password, 10);

    await user.save();

    const { password: _, ...userWithoutPassword } = user.toJSON();

    res.status(200).json({
      message: "User updated successfully",
      user: userWithoutPassword
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─── UPDATE OWN PROFILE (any authenticated user) ─────────────────────────────
const updateProfile = async (req, res) => {
  try {
    const { id } = req.user;
    const { firstname, lastname, email, password, currentPassword ,phone} = req.body;

    const user = await User.findByPk(id);
    if (!user) return res.status(404).json({ message: "User not found" });

    // require current password to make any changes
    if (!currentPassword) {
      return res.status(400).json({ message: "Current password is required" });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Current password is incorrect" });
    }

    // check email uniqueness if changing
    if (email && email !== user.email) {
      const existing = await User.findOne({ where: { email } });
      if (existing) return res.status(400).json({ message: "Email already in use" });
    }

    if (firstname) user.firstname = firstname;
    if (lastname)  user.lastname  = lastname;
    if (email)     user.email     = email;
    if (phone)     user.phone     = phone;
    if (password)  user.password  = await bcrypt.hash(password, 10);

    await user.save();

    const { password: _, ...userWithoutPassword } = user.toJSON();

    res.status(200).json({
      message: "Profile updated successfully",
      user: userWithoutPassword
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getUsers, getUser, createUser, updateUser, updateProfile };