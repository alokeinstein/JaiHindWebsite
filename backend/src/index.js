import dotenv from 'dotenv';
import { connectDB } from './DB/DB.js';
import { app } from './app.js';
import path from "path";

dotenv.config();

const PORT = process.env.PORT || 3000;

connectDB()
    .then(() => {
        app.listen(PORT, '0.0.0.0', () => {
            console.log(`Server is listening on port: ${PORT}`);
        });
    })
    .catch((error) => {
        console.log("DB Connection Failed", error)
    })


// import { app } from './app.js';
// import { connectDB } from './DB/DB.js';
// import dotenv from 'dotenv';
// // import redis from './Configs/redisClient.js';

// dotenv.config();

// console.log("Server starting, PORT:", process.env.PORT);

// const PORT = process.env.PORT || 3000;

// connectDB()
//     .then(() => {
//         app.listen(PORT, '0.0.0.0', () => {
//             console.log(`Server is listening on port: ${PORT}`);
//         });
//     })
//     .catch((error) => {
//         console.log("DB Connection Failed", error);
//     })