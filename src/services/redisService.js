import redis from "redis";
const { promisify } = require("util");
const redisClient = redis.createClient();

const pexpire = promisify(redisClient.expire).bind(redisClient);
const setnxAsync = promisify(redisClient.setnx).bind(redisClient);

const acquireLock = async (productId, quantity, cartId) => {
  let lockKey = `lock:${productId}:${cartId}`;
  const retryTime = 10;
  const expireTime = 3000;

  for (let i = 0; i < retryTime; i++) {
    // tao 1 key thang nao nam dc vao thanh toan
    const result = await setnxAsync(lockKey, expireTime);

    if (result === 1) {
      return key;
    } else {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }
};

const releaseLock = async (keylock) => {
  const delAsyncKey = promisify(redisClient.del).bind(redisClient);
  await delAsyncKey(keylock);
};

export { acquireLock, releaseLock };
