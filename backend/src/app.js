import express from "express"
import cors from "cors"
import helmet from "helmet"
import cookieParser from "cookie-parser"

const app = express();

app.use(cors({
    origin: "http://localhost:5173",
    // origin: "https://www.jaihindautotech.com",
    credentials: true,
}));

app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(express.static("public"));
app.use(cookieParser());
app.use(helmet());
app.set('trust proxy', 1);


app.get('/', (req, res) => {
    res.status(200).json({ success: true, message: "Server is running (jai hind)", timestamp: new Date().toISOString() });
})


import { userRoutes } from "./Routes/userRoutes.js"
app.use('/api/v1/user', userRoutes)

import { contentRoutes } from "./Routes/contentRoutes.js";
app.use('/api/v1/content', contentRoutes)


export { app }

