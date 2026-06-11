require("dotenv").config();
const express = require("express");
const router = require("./routes/authRoutes");
const userRouter = require("./routes/userRoutes");
const adminRouter = require("./routes/adminRoutes");
const { sequelize } = require("./models");

// test DB connection
sequelize.authenticate()
  .then(() => console.log("✅ Database connected"))
  .catch(err => console.error("❌ Database connection failed:", err.message));

const app = express();

app.use(express.json());
app.use("/api/auth", router);
app.use("/api/users", userRouter);
app.use("/api/admin", adminRouter);




const PORT = process.env.PORT || 8000;

// test route
app.get("/", (req, res) => {
  res.json({
    message: "Hadana API is running 🚀",
    url: `http://localhost:${PORT}`
  });
});

app.listen(PORT, () => {
  console.log(`server is running on port ${PORT}`);
});