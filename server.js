const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const User = require("./models/user.model");
const redisClient = require("./config/redis");
require("dotenv").config();
const app = express();
app.use(express.json());
const PORT = 5000;

// MongoDB connection
mongoose
  .connect(process.env.MONGODB_URL)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.log(err));

//Register User
app.post("/register", async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      username,
      email,
      password: hashedPassword,
    });

    res.status(201).json({
      message: "User registered successfully",
      data: newUser,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

//Get User by ID (with Redis cache)
app.get("/user/:id", async (req, res) => {
  const { id } = req.params;

  try {
    //Check Redis
    const cacheData = await redisClient.get(`user:${id}`);
    if (cacheData) {
      return res.json({
        source: "cache",
        data: JSON.parse(cacheData),
      });
    }

    //Fetch from MongoDB
    const user = await User.findById(id).select("-password"); // remove password from response
    if (!user) return res.status(404).json({ message: "User not found" });

    //Store in Redis for 60 seconds
    await redisClient.setEx(`user:${id}`, 60, JSON.stringify(user));

    res.json({
      source: "database",
      data: user,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

app.listen(PORT, () => console.log(`Server running at ${PORT}`));
