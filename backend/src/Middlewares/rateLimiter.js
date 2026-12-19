import rateLimit, { ipKeyGenerator } from "express-rate-limit"

export const loginLimiter = rateLimit({
    windowMs: 3 * 60 * 1000,
    max: 5,
    standardHeaders: true,
    legacyHeaders: false,

    message: { error: "Too many login attempts. Try again after 3 minutes" },

    keyGenerator: (req) => {
        const email = req.body?.email?.toLowerCase() || "unknown";
        return `${email}-${ipKeyGenerator(req)}`;
    },

})