import jwt from "jsonwebtoken";

export const verifyToken = (req, res, next) => {
    try {
        const authHeader = req.headers["authorization"];
        const authToken = authHeader && authHeader.split(" ")[1];

        if (!authToken)
            return res.status(401).json({ message: "Access Token Required" });

        jwt.verify(authToken, process.env.ACCESS_TOKEN_SECRET, (err, user) => {
            if (err) {
                return res.status(403).json({ message: "Invalid or Expired Access Token" });
            }

            req.user = user;
            next();

        });
    } catch (error) {
        console.error("Access Token Verification Failed:", error);
        res.status(500).json({ message: "Server Error" });

    }
};
