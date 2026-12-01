
import { createClient } from "redis";

let redisClient;

export const getRedisClient = () => {
  if (!redisClient) {
    if (!process.env.REDIS_URL) {
      throw new Error("REDIS_URL is not configured");
    }

    redisClient = createClient({
      url: process.env.REDIS_URL,
    });

    redisClient.on("error", (error) => {
      console.error("Redis error:", error.message);
    });

    redisClient.on("connect", () => {
      console.log("Redis connecting...");
    });

    redisClient.on("ready", () => {
      console.log("Redis connected and ready");
    });
  }

  return redisClient;
};

export const connectRedis = async () => {
  const client = getRedisClient();

  if (!client.isOpen) {
    await client.connect();
  }

  return client;
};

export const disconnectRedis = async () => {
  if (redisClient?.isOpen) {
    await redisClient.quit();
    console.log("Redis connection closed");
  }
};
