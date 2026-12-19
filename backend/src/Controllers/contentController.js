import { pool } from "../DB/DB.js";
import { uploadToImageKit, deleteFromImageKit } from "../Configs/imageKit.js";

// ==================== GET PUBLIC BANNER DATA ====================
export const getPublicBanner = async (req, res) => {
    try {
        // Get video
        const [videoRows] = await pool.query(
            "SELECT * FROM banner_video WHERE id = 1"
        );

        // Get active texts only
        const [textRows] = await pool.query(
            "SELECT * FROM hero_texts WHERE is_active = TRUE ORDER BY display_order ASC"
        );

        res.status(200).json({
            success: true,
            data: {
                video: videoRows.length > 0 ? {
                    url: videoRows[0].video_url,
                } : null,
                heroTexts: textRows.map(t => ({
                    id: t.id,
                    text: t.text,
                })),
            },
        });
    } catch (error) {
        console.error("Get public banner error:", error);
        res.status(500).json({ success: false, message: "Failed to fetch banner data" });
    }
};

// ===================== GET BANNER (Video + Texts) =====================
export const getBanner = async (req, res) => {
    try {
        // Get video
        const [videoRows] = await pool.query(
            "SELECT * FROM banner_video WHERE id = 1"
        );

        // Get texts
        const [textRows] = await pool.query(
            "SELECT * FROM hero_texts ORDER BY display_order ASC"
        );

        res.status(200).json({
            success: true,
            data: {
                video: videoRows[0] || null,
                heroTexts: textRows,
            },
        });
    } catch (error) {
        console.log("Get banner error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// ===================== UPDATE BANNER VIDEO =====================
export const updateBannerVideo = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: "Video file is required" });
        }

        // Upload to ImageKit
        const uploadResult = await uploadToImageKit(req.file, "Video");

        if (!uploadResult.success) {
            return res.status(500).json({ message: "Failed to upload video" });
        }

        // Get existing video to delete old one
        const [existing] = await pool.query(
            "SELECT * FROM banner_video WHERE id = 1"
        );

        console.log(existing[0].file_id)

        if (existing.length > 0) {
            // Delete old video from ImageKit (if file_id exists)
            if (existing[0].file_id) {
                await deleteFromImageKit(existing[0].file_id);
            }

            // Update record
            await pool.query(
                `UPDATE banner_video 
                 SET url = ?, file_id = ?, filename = ?, updated_at = NOW() 
                 WHERE id = 1`,
                [uploadResult.data.url, uploadResult.data.fileId, uploadResult.data.name]
            );
        } else {
            // Insert new record
            await pool.query(
                `INSERT INTO banner_video (id, url, file_id, filename) 
                 VALUES (1, ?, ?, ?)`,
                [uploadResult.data.url, uploadResult.data.fileId, uploadResult.data.name]
            );
        }

        res.status(200).json({
            success: true,
            message: "Video updated successfully",
            data: {
                url: uploadResult.data.url,
                fileId: uploadResult.data.fileId,
            },
        });
    } catch (error) {
        console.log("Update video error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// ===================== GET HERO TEXTS =====================
export const getHeroTexts = async (req, res) => {
    try {
        const [rows] = await pool.query(
            "SELECT * FROM hero_texts ORDER BY display_order ASC"
        );

        res.status(200).json({
            success: true,
            data: rows,
        });
    } catch (error) {
        console.log("Get hero texts error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// ===================== ADD HERO TEXT =====================
export const addHeroText = async (req, res) => {
    try {
        const { text } = req.body;

        if (!text || !text.trim()) {
            return res.status(400).json({ message: "Text is required" });
        }

        // Check count limit
        const [countResult] = await pool.query(
            "SELECT COUNT(*) as count FROM hero_texts"
        );

        if (countResult[0].count >= 10) {
            return res.status(400).json({ message: "Maximum 10 texts allowed" });
        }

        // Get max display_order
        const [maxOrder] = await pool.query(
            "SELECT COALESCE(MAX(display_order), 0) as max_order FROM hero_texts"
        );

        const newOrder = maxOrder[0].max_order + 1;

        // Insert
        const [result] = await pool.query(
            "INSERT INTO hero_texts (text, display_order) VALUES (?, ?)",
            [text.trim(), newOrder]
        );

        res.status(201).json({
            success: true,
            message: "Text added successfully",
            data: {
                id: result.insertId,
                text: text.trim(),
                display_order: newOrder,
            },
        });
    } catch (error) {
        console.log("Add hero text error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// ===================== UPDATE HERO TEXT =====================
export const updateHeroText = async (req, res) => {
    try {
        const { id } = req.params;
        const { text } = req.body;

        if (!text || !text.trim()) {
            return res.status(400).json({ message: "Text is required" });
        }

        // Check if exists
        const [existing] = await pool.query(
            "SELECT * FROM hero_texts WHERE id = ?",
            [id]
        );

        if (existing.length === 0) {
            return res.status(404).json({ message: "Text not found" });
        }

        // Update
        await pool.query(
            "UPDATE hero_texts SET text = ?, updated_at = NOW() WHERE id = ?",
            [text.trim(), id]
        );

        res.status(200).json({
            success: true,
            message: "Text updated successfully",
            data: {
                id: parseInt(id),
                text: text.trim(),
            },
        });
    } catch (error) {
        console.log("Update hero text error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// ===================== DELETE HERO TEXT =====================
export const deleteHeroText = async (req, res) => {
    try {
        const { id } = req.params;

        // Check count - at least 1 should remain
        const [countResult] = await pool.query(
            "SELECT COUNT(*) as count FROM hero_texts"
        );

        if (countResult[0].count <= 1) {
            return res.status(400).json({ message: "At least one text is required" });
        }

        // Check if exists
        const [existing] = await pool.query(
            "SELECT * FROM hero_texts WHERE id = ?",
            [id]
        );

        if (existing.length === 0) {
            return res.status(404).json({ message: "Text not found" });
        }

        // Delete
        await pool.query("DELETE FROM hero_texts WHERE id = ?", [id]);

        res.status(200).json({
            success: true,
            message: "Text deleted successfully",
        });
    } catch (error) {
        console.log("Delete hero text error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// ===================== REORDER HERO TEXTS =====================
export const reorderHeroTexts = async (req, res) => {
    try {
        const { orderedIds } = req.body; // Array of IDs in new order

        if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
            return res.status(400).json({ message: "Ordered IDs array is required" });
        }

        // Update each text's display_order
        const updatePromises = orderedIds.map((id, index) =>
            pool.query(
                "UPDATE hero_texts SET display_order = ? WHERE id = ?",
                [index + 1, id]
            )
        );

        await Promise.all(updatePromises);

        res.status(200).json({
            success: true,
            message: "Order updated successfully",
        });
    } catch (error) {
        console.log("Reorder hero texts error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

