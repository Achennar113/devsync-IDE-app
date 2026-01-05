import { createClient } from 'redis';

export const redisClient = createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379'
});

redisClient.on('error', (err) => console.error('Redis Client Error', err));
redisClient.on('connect', () => console.log('Redis Client Connected'));

export const getRedisValue = async (key: string) => {
  return await redisClient.get(key);
};

export const setRedisValue = async (key: string, value: string, expiry?: number) => {
  if (expiry) {
    await redisClient.setEx(key, expiry, value);
  } else {
    await redisClient.set(key, value);
  }
};

export const publishToChannel = async (channel: string, message: string) => {
  await redisClient.publish(channel, message);
};