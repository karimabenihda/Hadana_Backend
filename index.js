require("dotenv").config();
const express = require("express");
const http = require("http"); // ✅ FIX 1
const path = require("path");
const { Server } = require("socket.io");

const router = require("./routes/authRoutes");
const userRouter = require("./routes/userRoutes");
const adminRouter = require("./routes/adminRoutes");
const parentRouter = require("./routes/parentRoutes");

const { sequelize } = require("./models");

const app = express();

// ✅ CREATE HTTP SERVER
const server = http.createServer(app);

// ✅ SOCKET.IO ATTACHED TO SERVER
const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

// ✅ EXPORT io so you can use it in controllers
module.exports.io = io;

// ================= SOCKET =================
let activeVisitors = 0;

io.on("connection", (socket) => {
  activeVisitors++;
  // console.log("User connected:", socket.id, "| Total active:", activeVisitors);
  
  // Broadcast active visitors count
  io.emit("active_visitors", activeVisitors);

  socket.on("disconnect", () => {
    activeVisitors--;
    console.log("User disconnected:", socket.id, "| Total active:", activeVisitors);
    io.emit("active_visitors", activeVisitors);
  });
});

// ================= DB =================
sequelize.authenticate()
  .then(() => console.log("✅ Database connected"))
  .catch(err => console.error("❌ Database connection failed:", err.message));

// ================= MIDDLEWARE =================
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "http://localhost:3000");
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, Authorization");
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, PATCH, OPTIONS");
  if (req.method === "OPTIONS") return res.sendStatus(200);
  next();
});

app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ================= ROUTES =================
app.use("/api/auth", router);
app.use("/api/users", userRouter);
app.use("/api/admin", adminRouter);
app.use("/api/parent", parentRouter);

// ================= TEST ROUTE =================
app.get("/", (req, res) => {
  res.json({
    message: "Hadana API is running 🚀"
  });
});

// ================= START SERVER =================
const PORT = process.env.PORT || 8000;

server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});




// require("dotenv").config();
// const express = require("express");
// const router = require("./routes/authRoutes");
// const userRouter = require("./routes/userRoutes");
// const adminRouter = require("./routes/adminRoutes");
// const parentRouter = require("./routes/parentRoutes");
// const { sequelize } = require("./models");

// // test DB connection
// sequelize.authenticate()
//   .then(() => console.log("✅ Database connected"))
//   .catch(err => console.error("❌ Database connection failed:", err.message));

// const app = express();

// app.use((req, res, next) => {
//   res.header("Access-Control-Allow-Origin", "http://localhost:3000");
//   res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, Authorization");
//   res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
//   if (req.method === 'OPTIONS') {
//     return res.sendStatus(200);
//   }
//   next();
// });

// app.use(express.json());
// const path = require("path");
// app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// app.use("/api/auth", router);
// app.use("/api/users", userRouter);
// app.use("/api/admin", adminRouter);
// app.use("/api/parent", parentRouter);




// const PORT = process.env.PORT || 8000;

// // test route
// app.get("/", (req, res) => {
//   res.json({
//     message: "Hadana API is running 🚀",
//     url: `http://localhost:${PORT}`
//   });
// });

// app.listen(PORT, () => {
//   console.log(`server is running on port ${PORT}`);
// });