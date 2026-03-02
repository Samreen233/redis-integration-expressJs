const redis = require("redis");
require("dotenv").config();
// Connection string MUST include the port at the end
const REDIS_URL = process.env.REDIS_URL;

const redisClient = redis.createClient({
  url: REDIS_URL,
});

// Event listeners for debugging
redisClient.on("error", (err) => console.error("Redis Client Error:", err));
redisClient.on("connect", () => console.log("Connecting to Redis..."));
redisClient.on("ready", () => console.log("Redis connected and ready to use!"));

// Initialize connection
(async () => {
  try {
    await redisClient.connect();
  } catch (err) {
    console.error("Could not connect to Redis:", err);
  }
})();

module.exports = redisClient;
