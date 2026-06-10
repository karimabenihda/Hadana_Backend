const express = require("express");
const router = express.Router();
const authenticate = require("../middlewares/authenticate");
const authorize   = require("../middlewares/authorize");
const {
  getUsers,
  getUser,
  createUser,
  updateUser,
  updateProfile
} = require("../controllers/userController");

// all routes require authentication
router.use(authenticate);

router.get("/",            authorize("admin", "educator", "parent"), getUsers);
router.get("/:id",         authorize("admin", "educator", "parent"), getUser);
router.post("/",           authorize("admin"),                       createUser);
router.put("/:id",         authorize("admin"),                       updateUser);
router.put("/me/profile",  updateProfile);

module.exports = router;