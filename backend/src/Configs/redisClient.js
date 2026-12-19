// import { createClient } from 'redis';

// const redis = createClient({
//   username: process.env.REDIS_USERNAME,
//   password: process.env.REDIS_PASSWORD,
//   socket: {
//     host: process.env.REDIS_HOST,
//     port: process.env.REDIS_PORT
//   }
// });

// redis.on('error', (err) => console.error('Redis Client Error', err.message));
// await redis.connect();
// console.log("Redis Connected");

// export default redis;



import { createClient } from 'redis';

const redis = createClient({
  username: process.env.REDIS_USERNAME,
  password: process.env.REDIS_PASSWORD,
  socket: {
    host: process.env.REDIS_HOST,
    port: parseInt(process.env.REDIS_PORT) || 6379,
    connectTimeout: 5000,  
    reconnectStrategy: false  
  }
});

redis.on('error', (err) => console.error('Redis Client Error', err.message));

// Connect in background — server ko block mat karo
redis.connect()
  .then(() => console.log("Redis Connected"))
  .catch((err) => console.error("Redis connection failed:", err.message));

export default redis;