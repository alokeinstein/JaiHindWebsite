import mysql from "mysql2/promise";

const config = {
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: parseInt(process.env.DB_PORT) || 3306,

    // ── Pool sizing ───────────────────────────────────────
    waitForConnections: true,   // queue requests when pool is full
    connectionLimit: 20,     // max simultaneous connections
    queueLimit: 50,     // max queued requests (0 = unlimited)

    // ── Prevent ECONNRESET on idle connections ────────────
    enableKeepAlive: true,   // sends TCP keepalive to MySQL
    keepAliveInitialDelay: 10000,  // start keepalive after 10s idle

    // ── Timeouts ──────────────────────────────────────────
    connectTimeout: 60000,   // 60s to establish connection
    multipleStatements: true, // allow multi-statement queries (keep if needed)
};

export const pool = mysql.createPool(config);

// ── Verify connection on server start ────────────────────
export const connectDB = async () => {
    let conn;
    try {
        conn = await pool.getConnection();   // actually borrows a connection
        await conn.ping();                   // sends a ping to MySQL server
        console.log("DB connection successful");
    } catch (err) {
        console.error("DB connection failed:", err.message);
        process.exit(1);                     // crash early — don't run without DB
    } finally {
        if (conn) conn.release();            // always return connection to pool
    }
};

// ── Global stale connection handler ──────────────────────
// Catches ECONNRESET silently without crashing the server
pool.on("connection", (connection) => {
    connection.on("error", (err) => {
        if (
            err.code === "ECONNRESET" ||
            err.code === "PROTOCOL_CONNECTION_LOST" ||
            err.code === "ENOTFOUND"
        ) {
            console.warn("DB connection lost — pool will reconnect automatically");
        } else {
            console.error("DB connection error:", err);
        }
    });
});