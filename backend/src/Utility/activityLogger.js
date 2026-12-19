// Utility to log admin activities from other controllers
import { pool } from "../DB/DB.js";

export const logActivity = async (req, actionType, entityType, entityId = null, entityName = "") => {
    try {
        const userId = req.user?.id || 0;
        const userName = req.user?.name || "System";
        const ipAddress = req.ip || req.connection?.remoteAddress || "";
        const userAgent = req.headers?.["user-agent"] || "";

        await pool.query(
            `INSERT INTO admin_activity_log 
             (user_id, user_name, action_type, entity_type, entity_id, entity_name, ip_address, user_agent) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [userId, userName, actionType, entityType, entityId, entityName, ipAddress, userAgent]
        );
    } catch (error) {
        console.error("Failed to log activity:", error);
    }
};