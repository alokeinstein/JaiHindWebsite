import { pool } from "../DB/DB.js";
import { uploadToImageKit, deleteFromImageKit } from "../Configs/imageKit.js";


// ==================== GET PUBLIC OUR STRENGTH DATA ====================
export const getPublicOurStrength = async (req, res) => {
    try {
        // Get header
        const [headerRows] = await pool.query(
            "SELECT * FROM our_strength_header WHERE id = 1"
        );

        // Get active cards only
        const [cardRows] = await pool.query(
            "SELECT * FROM strength_cards WHERE is_active = TRUE ORDER BY display_order ASC"
        );

        res.status(200).json({
            success: true,
            data: {
                header: headerRows.length > 0 ? {
                    title: headerRows[0].title,
                    highlightedText: headerRows[0].highlighted_text,
                    description: headerRows[0].description,
                } : null,
                cards: cardRows.map(card => ({
                    id: card.id,
                    title: card.title,
                    description: card.description,
                    image: card.image,
                    link: card.link || "",
                })),
            },
        });
    } catch (error) {
        console.error("Get public our strength error:", error);
        res.status(500).json({ success: false, message: "Failed to fetch our strength data" });
    }
};

// ==================== GET ALL OUR STRENGTH DATA ====================
export const getOurStrength = async (req, res) => {
    try {
        // Get header
        const [headerRows] = await pool.query(
            "SELECT * FROM our_strength_header WHERE id = 1"
        );

        // Get cards
        const [cardRows] = await pool.query(
            "SELECT * FROM strength_cards WHERE is_active = TRUE ORDER BY display_order ASC"
        );

        // Format header data
        const header = headerRows.length > 0 ? {
            title: headerRows[0].title,
            highlightedText: headerRows[0].highlighted_text,
            description: headerRows[0].description,
        } : null;

        // Format cards data
        const cards = cardRows.map(card => ({
            id: card.id,
            title: card.title,
            description: card.description,
            image: card.image,
            imageFileId: card.image_file_id,
            link: card.link || "",
        }));

        res.status(200).json({
            success: true,
            data: {
                header,
                cards,
            },
        });
    } catch (error) {
        console.error("Get our strength error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// ==================== UPDATE HEADER ====================
export const updateOurStrengthHeader = async (req, res) => {
    try {
        const { title, highlightedText, description } = req.body;

        if (!title || !highlightedText || !description) {
            return res.status(400).json({ message: "All fields are required" });
        }

        // Check if header exists
        const [existing] = await pool.query(
            "SELECT * FROM our_strength_header WHERE id = 1"
        );

        if (existing.length > 0) {
            // Update
            await pool.query(
                `UPDATE our_strength_header 
                 SET title = ?, highlighted_text = ?, description = ?, updated_at = NOW() 
                 WHERE id = 1`,
                [title, highlightedText, description]
            );
        } else {
            // Insert
            await pool.query(
                `INSERT INTO our_strength_header (id, title, highlighted_text, description) 
                 VALUES (1, ?, ?, ?)`,
                [title, highlightedText, description]
            );
        }

        res.status(200).json({
            success: true,
            message: "Header updated successfully",
            data: {
                title,
                highlightedText,
                description,
            },
        });
    } catch (error) {
        console.error("Update strength header error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// ==================== ADD STRENGTH CARD ====================
export const addStrengthCard = async (req, res) => {
    try {
        const { title, description, link } = req.body;

        if (!title || !description) {
            return res.status(400).json({ message: "Title and description are required" });
        }

        // Check card count (max 6)
        const [countResult] = await pool.query(
            "SELECT COUNT(*) as count FROM strength_cards WHERE is_active = TRUE"
        );

        if (countResult[0].count >= 6) {
            return res.status(400).json({ message: "Maximum 6 strength cards allowed" });
        }

        let imageUrl = "";
        let imageFileId = "";

        // Upload image if provided
        if (req.file) {
            const uploadResult = await uploadToImageKit(req.file, "Strength");

            if (!uploadResult.success) {
                return res.status(500).json({ message: "Failed to upload image" });
            }

            imageUrl = uploadResult.data.url;
            imageFileId = uploadResult.data.fileId;
        }

        // Get max display order
        const [maxOrder] = await pool.query(
            "SELECT COALESCE(MAX(display_order), 0) + 1 as nextOrder FROM strength_cards"
        );

        // Insert card
        const [result] = await pool.query(
            `INSERT INTO strength_cards (title, description, image, image_file_id, link, display_order) 
             VALUES (?, ?, ?, ?, ?, ?)`,
            [title, description, imageUrl, imageFileId, link || "", maxOrder[0].nextOrder]
        );

        res.status(201).json({
            success: true,
            message: "Card added successfully",
            data: {
                id: result.insertId,
                title,
                description,
                image: imageUrl,
                imageFileId,
                link: link || "",
            },
        });
    } catch (error) {
        console.error("Add strength card error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// ==================== UPDATE STRENGTH CARD ====================
export const updateStrengthCard = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, link } = req.body;

        if (!title || !description) {
            return res.status(400).json({ message: "Title and description are required" });
        }

        // Get existing card
        const [existing] = await pool.query(
            "SELECT * FROM strength_cards WHERE id = ?",
            [id]
        );

        if (existing.length === 0) {
            return res.status(404).json({ message: "Card not found" });
        }

        let imageUrl = existing[0].image;
        let imageFileId = existing[0].image_file_id;

        // Upload new image if provided
        if (req.file) {
            const uploadResult = await uploadToImageKit(req.file, "Strength");

            if (!uploadResult.success) {
                return res.status(500).json({ message: "Failed to upload image" });
            }

            // Delete old image from ImageKit
            if (existing[0].image_file_id) {
                await deleteFromImageKit(existing[0].image_file_id);
            }

            imageUrl = uploadResult.data.url;
            imageFileId = uploadResult.data.fileId;
        }

        // Update card
        await pool.query(
            `UPDATE strength_cards 
             SET title = ?, description = ?, image = ?, image_file_id = ?, link = ?, updated_at = NOW() 
             WHERE id = ?`,
            [title, description, imageUrl, imageFileId, link || "", id]
        );

        res.status(200).json({
            success: true,
            message: "Card updated successfully",
            data: {
                id: parseInt(id),
                title,
                description,
                image: imageUrl,
                imageFileId,
                link: link || "",
            },
        });
    } catch (error) {
        console.error("Update strength card error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// ==================== DELETE STRENGTH CARD ====================
export const deleteStrengthCard = async (req, res) => {
    try {
        const { id } = req.params;

        // Check card count
        const [countResult] = await pool.query(
            "SELECT COUNT(*) as count FROM strength_cards WHERE is_active = TRUE"
        );

        if (countResult[0].count <= 1) {
            return res.status(400).json({ message: "At least one card is required" });
        }

        // Get existing card
        const [existing] = await pool.query(
            "SELECT * FROM strength_cards WHERE id = ?",
            [id]
        );

        if (existing.length === 0) {
            return res.status(404).json({ message: "Card not found" });
        }

        // Delete image from ImageKit
        if (existing[0].image_file_id) {
            await deleteFromImageKit(existing[0].image_file_id);
        }

        // Delete card
        await pool.query("DELETE FROM strength_cards WHERE id = ?", [id]);

        res.status(200).json({
            success: true,
            message: "Card deleted successfully",
        });
    } catch (error) {
        console.error("Delete strength card error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// ==================== REORDER STRENGTH CARDS ====================
export const reorderStrengthCards = async (req, res) => {
    try {
        const { orderedIds } = req.body;

        if (!orderedIds || !Array.isArray(orderedIds)) {
            return res.status(400).json({ message: "Ordered IDs array is required" });
        }

        // Update display order for each card
        const updatePromises = orderedIds.map((id, index) =>
            pool.query(
                "UPDATE strength_cards SET display_order = ? WHERE id = ?",
                [index + 1, id]
            )
        );

        await Promise.all(updatePromises);

        res.status(200).json({
            success: true,
            message: "Cards reordered successfully",
        });
    } catch (error) {
        console.error("Reorder strength cards error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};