const express = require("express");
const parentRouter = express.Router();
const authenticate = require("../middlewares/authenticate");
const authorize = require("../middlewares/authorize");
const { registerChild, getChildren } = require("../controllers/parent/childController");
const upload = require("../middlewares/upload");

// All routes here require authentication
parentRouter.use(authenticate);

// Route for a parent to register their child
// parentRouter.post("/children/register", authorize("parent"), registerChild);
parentRouter.get("/children", authorize("parent"), getChildren);

parentRouter.post(
  "/children/register",
  authenticate,
  authorize("parent"),
  upload.fields([
    { name: "parent_cin", maxCount: 1 },
    { name: "family_book", maxCount: 1 },

    { name: "birth_certificate_0", maxCount: 1 },
    { name: "child_photo_0", maxCount: 1 },

    { name: "birth_certificate_1", maxCount: 1 },
    { name: "child_photo_1", maxCount: 1 }
  ]),
  registerChild
);


module.exports = parentRouter;
