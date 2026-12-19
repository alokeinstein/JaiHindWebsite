import jwt from "jsonwebtoken"

export const generateAccessToken = ({ id, role }) => {
    const token = jwt.sign(
        { id: id, role: role },
        process.env.ACCESS_TOKEN_SECRET,
        { expiresIn: process.env.ACCESS_TOKEN_EXPIRY }
    );
    return token;
}

export const generateRefreshToken = ({ id, role }) => {
    const token = jwt.sign({ id: id, role: role },
        process.env.REFRESH_TOKEN_SECRET,
        { expiresIn: process.env.REFRESH_TOKEN_EXPIRY }
    );
    return token
}