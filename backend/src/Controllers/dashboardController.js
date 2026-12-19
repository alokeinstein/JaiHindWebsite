import { pool } from "../DB/DB.js";

// Helper function to safely query a table (returns 0 if table doesn't exist)
const safeCount = async (query, params = []) => {
    try {
        const [result] = await pool.query(query, params);
        return result[0]?.count || 0;
    } catch (error) {
        console.log(`Query failed: ${query}`, error.message);
        return 0;
    }
};

// ==================== GET DASHBOARD STATS ====================
export const getDashboardStats = async (req, res) => {
    try {
        // Content counts - using correct table names from your schema
        const productCategories = await safeCount("SELECT COUNT(*) as count FROM product_categories");
        const subcategoryProducts = await safeCount("SELECT COUNT(*) as count FROM subcategory_products");
        const productSubcategories = await safeCount("SELECT COUNT(*) as count FROM product_subcategories");
        const jobOpenings = await safeCount("SELECT COUNT(*) as count FROM job_openings WHERE is_active = TRUE");
        const events = await safeCount("SELECT COUNT(*) as count FROM events_gallery");
        const achievements = await safeCount("SELECT COUNT(*) as count FROM achievement_items");
        const testimonials = await safeCount("SELECT COUNT(*) as count FROM testimonials");
        const mediaEntries = await safeCount("SELECT COUNT(*) as count FROM media_entries");
        const clients = await safeCount("SELECT COUNT(*) as count FROM client_logos");
        const leaders = await safeCount("SELECT COUNT(*) as count FROM main_leaders");
        const coreTeam = await safeCount("SELECT COUNT(*) as count FROM core_management_team");
        const csrInitiatives = await safeCount("SELECT COUNT(*) as count FROM csr_initiatives");
        const strengthCards = await safeCount("SELECT COUNT(*) as count FROM strength_cards");
        const plants = await safeCount("SELECT COUNT(*) as count FROM plants");
        const heroTexts = await safeCount("SELECT COUNT(*) as count FROM hero_texts");

        // Today's stats
        const today = new Date().toISOString().split('T')[0];
        const todayViews = await safeCount(
            "SELECT COUNT(*) as count FROM page_views WHERE DATE(created_at) = ?",
            [today]
        );
        const todayUniqueVisitors = await safeCount(
            "SELECT COUNT(DISTINCT session_id) as count FROM page_views WHERE DATE(created_at) = ?",
            [today]
        );

        // This week's stats
        const weekViews = await safeCount(
            "SELECT COUNT(*) as count FROM page_views WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)"
        );
        const weekUniqueVisitors = await safeCount(
            "SELECT COUNT(DISTINCT session_id) as count FROM page_views WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)"
        );

        // This month's stats
        const monthViews = await safeCount(
            "SELECT COUNT(*) as count FROM page_views WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)"
        );
        const monthUniqueVisitors = await safeCount(
            "SELECT COUNT(DISTINCT session_id) as count FROM page_views WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)"
        );

        // Recent admin logins
        const recentLogins = await safeCount(
            `SELECT COUNT(*) as count FROM admin_activity_log 
             WHERE action_type = 'login' AND created_at >= DATE_SUB(NOW(), INTERVAL 24 HOUR)`
        );

        res.json({
            success: true,
            data: {
                content: {
                    products: subcategoryProducts, // Total products
                    productCategories: productCategories,
                    productSubcategories: productSubcategories,
                    subcategoryProducts: subcategoryProducts,
                    jobOpenings: jobOpenings,
                    events: events,
                    achievements: achievements,
                    testimonials: testimonials,
                    mediaEntries: mediaEntries,
                    clients: clients,
                    leaders: leaders,
                    coreTeam: coreTeam,
                    csrInitiatives: csrInitiatives,
                    strengthCards: strengthCards,
                    plants: plants,
                    heroTexts: heroTexts,
                },
                traffic: {
                    today: {
                        views: todayViews,
                        visitors: todayUniqueVisitors,
                    },
                    week: {
                        views: weekViews,
                        visitors: weekUniqueVisitors,
                    },
                    month: {
                        views: monthViews,
                        visitors: monthUniqueVisitors,
                    },
                },
                activity: {
                    recentLogins: recentLogins,
                },
            },
        });
    } catch (error) {
        console.error("Error fetching dashboard stats:", error);
        res.status(500).json({ success: false, message: "Failed to fetch dashboard stats" });
    }
};

// ==================== GET RECENT ACTIVITY ====================
export const getRecentActivity = async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 20;

        // Check if table exists first
        try {
            const [activities] = await pool.query(
                `SELECT * FROM admin_activity_log 
                 ORDER BY created_at DESC 
                 LIMIT ?`,
                [limit]
            );

            res.json({
                success: true,
                data: activities.map(a => ({
                    id: a.id,
                    userId: a.user_id,
                    userName: a.user_name,
                    actionType: a.action_type,
                    entityType: a.entity_type,
                    entityId: a.entity_id,
                    entityName: a.entity_name,
                    ipAddress: a.ip_address,
                    createdAt: a.created_at,
                })),
            });
        } catch (tableError) {
            // Table doesn't exist yet
            res.json({ success: true, data: [] });
        }
    } catch (error) {
        console.error("Error fetching recent activity:", error);
        res.status(500).json({ success: false, message: "Failed to fetch recent activity" });
    }
};

// ==================== GET TRAFFIC ANALYTICS ====================
export const getTrafficAnalytics = async (req, res) => {
    try {
        const days = parseInt(req.query.days) || 30;

        // Check if page_views table exists
        let dailyViews = [];
        let deviceBreakdown = [];
        let browserBreakdown = [];
        let hourlyDistribution = [];
        let topReferrers = [];

        try {
            // Daily views for chart
            const [dailyResult] = await pool.query(
                `SELECT 
                    DATE(created_at) as date,
                    COUNT(*) as views,
                    COUNT(DISTINCT session_id) as visitors
                 FROM page_views 
                 WHERE created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
                 GROUP BY DATE(created_at)
                 ORDER BY date ASC`,
                [days]
            );
            dailyViews = dailyResult;

            // Device breakdown
            const [deviceResult] = await pool.query(
                `SELECT 
                    device_type,
                    COUNT(*) as count
                 FROM page_views 
                 WHERE created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
                 GROUP BY device_type`,
                [days]
            );
            deviceBreakdown = deviceResult;

            // Browser breakdown
            const [browserResult] = await pool.query(
                `SELECT 
                    browser,
                    COUNT(*) as count
                 FROM page_views 
                 WHERE created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
                 GROUP BY browser
                 ORDER BY count DESC
                 LIMIT 5`,
                [days]
            );
            browserBreakdown = browserResult;

            // Hourly distribution (for today)
            const [hourlyResult] = await pool.query(
                `SELECT 
                    HOUR(created_at) as hour,
                    COUNT(*) as views
                 FROM page_views 
                 WHERE DATE(created_at) = CURDATE()
                 GROUP BY HOUR(created_at)
                 ORDER BY hour ASC`
            );
            hourlyDistribution = hourlyResult;

            // Top referrers
            const [referrerResult] = await pool.query(
                `SELECT 
                    CASE 
                        WHEN referrer = '' OR referrer IS NULL THEN 'Direct'
                        ELSE SUBSTRING_INDEX(SUBSTRING_INDEX(referrer, '://', -1), '/', 1)
                    END as source,
                    COUNT(*) as count
                 FROM page_views 
                 WHERE created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
                 GROUP BY source
                 ORDER BY count DESC
                 LIMIT 10`,
                [days]
            );
            topReferrers = referrerResult;
        } catch (tableError) {
            console.log("page_views table may not exist yet:", tableError.message);
        }

        res.json({
            success: true,
            data: {
                dailyViews: dailyViews.map(d => ({
                    date: d.date,
                    views: d.views,
                    visitors: d.visitors,
                })),
                deviceBreakdown: deviceBreakdown.map(d => ({
                    device: d.device_type || 'desktop',
                    count: d.count,
                })),
                browserBreakdown: browserBreakdown.map(b => ({
                    browser: b.browser || 'Unknown',
                    count: b.count,
                })),
                hourlyDistribution: hourlyDistribution.map(h => ({
                    hour: h.hour,
                    views: h.views,
                })),
                topReferrers: topReferrers.map(r => ({
                    source: r.source,
                    count: r.count,
                })),
            },
        });
    } catch (error) {
        console.error("Error fetching traffic analytics:", error);
        res.status(500).json({ success: false, message: "Failed to fetch traffic analytics" });
    }
};

// ==================== GET CONTENT BREAKDOWN ====================
export const getContentBreakdown = async (req, res) => {
    try {
        // Landing page sections status - with safe queries
        const sections = [
            { name: "Banner", table: "banner_video", type: "singleton" },
            { name: "Hero Texts", table: "hero_texts", type: "list" },
            { name: "Group Companies (Plants)", table: "plants", type: "list" },
            { name: "Company Stats", table: "company_stats", type: "list" },
            { name: "Our Strength", table: "strength_cards", type: "list" },
            { name: "Product Divisions", table: "product_divisions", type: "list" },
            { name: "Our Clients", table: "client_logos", type: "list" },
            { name: "Testimonials", table: "testimonials", type: "list" },
            { name: "Media Coverage", table: "media_entries", type: "list" },
            { name: "Our Core Equipment", table: "our_core_equipment", type: "list" },
            { name: "CSR Work Areas", table: "csr_work_areas", type: "list" },
            { name: "CSR Images", table: "csr_images", type: "list" },
        ];

        const sectionStats = [];
        for (const section of sections) {
            const count = await safeCount(`SELECT COUNT(*) as count FROM ${section.table}`);
            sectionStats.push({
                name: section.name,
                count: count,
                type: section.type,
            });
        }

        // Products by category
        let productsByCategory = [];
        try {
            const [result] = await pool.query(
                `SELECT 
                    pc.name as category,
                    COUNT(sp.id) as count
                 FROM product_categories pc
                 LEFT JOIN product_subcategories ps ON pc.id = ps.category_id
                 LEFT JOIN subcategory_products sp ON ps.id = sp.subcategory_id
                 GROUP BY pc.id, pc.name`
            );
            productsByCategory = result;
        } catch (e) {
            console.log("Products query failed:", e.message);
        }

        // Jobs by status
        let jobStats = { active: 0, inactive: 0 };
        try {
            const [result] = await pool.query(
                `SELECT 
                    is_active,
                    COUNT(*) as count
                 FROM job_openings
                 GROUP BY is_active`
            );
            jobStats = {
                active: result.find(j => j.is_active === 1)?.count || 0,
                inactive: result.find(j => j.is_active === 0)?.count || 0,
            };
        } catch (e) {
            console.log("Jobs query failed:", e.message);
        }

        // Achievements by category
        let achievementsByCategory = [];
        try {
            const [result] = await pool.query(
                `SELECT 
                    ac.name as category,
                    COUNT(ai.id) as count
                 FROM achievement_categories ac
                 LEFT JOIN achievement_items ai ON ac.id = ai.category_id
                 GROUP BY ac.id, ac.name`
            );
            achievementsByCategory = result;
        } catch (e) {
            console.log("Achievements query failed:", e.message);
        }

        res.json({
            success: true,
            data: {
                landingSections: sectionStats,
                productsByCategory: productsByCategory.map(p => ({
                    category: p.category,
                    count: p.count,
                })),
                jobStats: jobStats,
                achievementsByCategory: achievementsByCategory.map(a => ({
                    category: a.category,
                    count: a.count,
                })),
            },
        });
    } catch (error) {
        console.error("Error fetching content breakdown:", error);
        res.status(500).json({ success: false, message: "Failed to fetch content breakdown" });
    }
};

// ==================== GET POPULAR PAGES ====================
export const getPopularPages = async (req, res) => {
    try {
        const days = parseInt(req.query.days) || 7;

        let popularPages = [];
        try {
            const [result] = await pool.query(
                `SELECT 
                    page_path,
                    page_title,
                    COUNT(*) as views,
                    COUNT(DISTINCT session_id) as unique_visitors
                 FROM page_views 
                 WHERE created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
                 GROUP BY page_path, page_title
                 ORDER BY views DESC
                 LIMIT 10`,
                [days]
            );
            popularPages = result;
        } catch (e) {
            console.log("Popular pages query failed:", e.message);
        }

        res.json({
            success: true,
            data: popularPages.map(p => ({
                path: p.page_path,
                title: p.page_title || p.page_path,
                views: p.views,
                uniqueVisitors: p.unique_visitors,
            })),
        });
    } catch (error) {
        console.error("Error fetching popular pages:", error);
        res.status(500).json({ success: false, message: "Failed to fetch popular pages" });
    }
};

// ==================== LOG ADMIN ACTIVITY ====================
export const logAdminActivity = async (req, res) => {
    try {
        const { actionType, entityType, entityId, entityName } = req.body;
        const userId = req.user.id;
        const userName = req.user.name || "Admin";
        const ipAddress = req.ip || req.connection?.remoteAddress || "";
        const userAgent = req.headers["user-agent"] || "";

        await pool.query(
            `INSERT INTO admin_activity_log 
             (user_id, user_name, action_type, entity_type, entity_id, entity_name, ip_address, user_agent) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [userId, userName, actionType, entityType, entityId || null, entityName || "", ipAddress, userAgent]
        );

        res.json({ success: true, message: "Activity logged" });
    } catch (error) {
        console.error("Error logging activity:", error);
        res.status(500).json({ success: false, message: "Failed to log activity" });
    }
};

// ==================== TRACK PAGE VIEW (Public) ====================
export const trackPageView = async (req, res) => {
    try {
        const { pagePath, pageTitle, referrer, sessionId } = req.body;
        const userAgent = req.headers["user-agent"] || "";
        const ipAddress = req.ip || req.connection?.remoteAddress || "";

        // Parse user agent for device and browser
        const deviceType = /mobile/i.test(userAgent) ? "mobile" : /tablet/i.test(userAgent) ? "tablet" : "desktop";
        const browser = getBrowserFromUA(userAgent);

        await pool.query(
            `INSERT INTO page_views 
             (page_path, page_title, referrer, user_agent, ip_address, device_type, browser, session_id) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [pagePath, pageTitle || "", referrer || "", userAgent, ipAddress, deviceType, browser, sessionId || ""]
        );

        res.json({ success: true });
    } catch (error) {
        console.error("Error tracking page view:", error);
        res.status(500).json({ success: false });
    }
};

// Helper function to parse browser from user agent
function getBrowserFromUA(ua) {
    if (/edg/i.test(ua)) return "Edge";
    if (/chrome/i.test(ua)) return "Chrome";
    if (/firefox/i.test(ua)) return "Firefox";
    if (/safari/i.test(ua)) return "Safari";
    if (/opera|opr/i.test(ua)) return "Opera";
    if (/msie|trident/i.test(ua)) return "IE";
    return "Other";
}