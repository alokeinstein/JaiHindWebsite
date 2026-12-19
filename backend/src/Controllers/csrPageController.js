import { pool } from "../DB/DB.js";
import { uploadToImageKit, deleteFromImageKit } from "../Configs/imageKit.js";

// ==================== GET PUBLIC CSR PAGE ====================
export const getPublicCSRPage = async (req, res) => {
    try {
        const [header] = await pool.query("SELECT * FROM csr_page_header WHERE id = 1");
        const [bannerImages] = await pool.query(
            "SELECT * FROM csr_banner_images WHERE is_active = TRUE ORDER BY display_order ASC"
        );
        const [initiatives] = await pool.query(
            "SELECT * FROM csr_initiatives WHERE is_active = TRUE ORDER BY display_order ASC"
        );
        const [closingStatement] = await pool.query("SELECT * FROM csr_closing_statement WHERE id = 1");

        res.json({
            success: true,
            data: {
                header: header.length > 0 ? {
                    title: header[0].title,
                    description: header[0].description,
                } : {
                    title: "Our CSR Initiatives",
                    description: "",
                },
                bannerImages: bannerImages.map(img => img.image_url),
                initiatives: initiatives.map(i => ({
                    id: i.id,
                    title: i.title,
                    description: i.description,
                    image: i.image_url,
                })),
                closingStatement: closingStatement.length > 0 ? closingStatement[0].quote : "",
            },
        });
    } catch (error) {
        console.error("Error fetching public CSR page:", error);
        res.status(500).json({ success: false, message: "Failed to fetch CSR data" });
    }
};

// ==================== GET ALL CSR PAGE (Admin) ====================
export const getCSRPage = async (req, res) => {
    try {
        const [header] = await pool.query("SELECT * FROM csr_page_header WHERE id = 1");
        const [bannerImages] = await pool.query("SELECT * FROM csr_banner_images ORDER BY display_order ASC");
        const [initiatives] = await pool.query("SELECT * FROM csr_initiatives ORDER BY display_order ASC");
        const [closingStatement] = await pool.query("SELECT * FROM csr_closing_statement WHERE id = 1");

        res.json({
            success: true,
            data: {
                header: header.length > 0 ? {
                    title: header[0].title,
                    description: header[0].description,
                } : {
                    title: "Our CSR Initiatives",
                    description: "",
                },
                bannerImages: bannerImages.map(img => ({
                    id: img.id,
                    imageUrl: img.image_url,
                    imageFileId: img.image_file_id || "",
                    isActive: img.is_active,
                })),
                initiatives: initiatives.map(i => ({
                    id: i.id,
                    title: i.title,
                    description: i.description,
                    imageUrl: i.image_url,
                    imageFileId: i.image_file_id || "",
                    isActive: i.is_active,
                })),
                closingStatement: closingStatement.length > 0 ? closingStatement[0].quote : "",
            },
        });
    } catch (error) {
        console.error("Error fetching CSR page:", error);
        res.status(500).json({ success: false, message: "Failed to fetch CSR data" });
    }
};

// ==================== UPDATE CSR HEADER ====================
export const updateCSRHeader = async (req, res) => {
    try {
        const { title, description } = req.body;

        if (!title || !description) {
            return res.status(400).json({ success: false, message: "Title and description are required" });
        }

        const [existing] = await pool.query("SELECT * FROM csr_page_header WHERE id = 1");

        if (existing.length > 0) {
            await pool.query(
                "UPDATE csr_page_header SET title = ?, description = ?, updated_at = NOW() WHERE id = 1",
                [title, description]
            );
        } else {
            await pool.query(
                "INSERT INTO csr_page_header (id, title, description) VALUES (1, ?, ?)",
                [title, description]
            );
        }

        res.json({
            success: true,
            message: "Header updated successfully",
            data: { title, description },
        });
    } catch (error) {
        console.error("Error updating header:", error);
        res.status(500).json({ success: false, message: "Failed to update header" });
    }
};

// ==================== ADD CSR BANNER IMAGE ====================
export const addCSRBannerImage = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: "Image is required" });
        }

        const [count] = await pool.query("SELECT COUNT(*) as count FROM csr_banner_images");
        if (count[0].count >= 10) {
            return res.status(400).json({ success: false, message: "Maximum 10 banner images allowed" });
        }

        // Upload image
        const uploadResult = await uploadToImageKit(req.file, "CSR/Banner");
        const imageUrl = uploadResult.url;
        const imageFileId = uploadResult.fileId;

        // Get max order
        const [maxOrder] = await pool.query("SELECT MAX(display_order) as maxOrder FROM csr_banner_images");
        const displayOrder = (maxOrder[0].maxOrder || 0) + 1;

        const [result] = await pool.query(
            `INSERT INTO csr_banner_images (image_url, image_file_id, display_order) VALUES (?, ?, ?)`,
            [imageUrl, imageFileId, displayOrder]
        );

        res.status(201).json({
            success: true,
            message: "Banner image added successfully",
            data: {
                id: result.insertId,
                imageUrl,
                imageFileId,
                isActive: true,
            },
        });
    } catch (error) {
        console.error("Error adding banner image:", error);
        res.status(500).json({ success: false, message: "Failed to add banner image" });
    }
};

// ==================== DELETE CSR BANNER IMAGE ====================
export const deleteCSRBannerImage = async (req, res) => {
    try {
        const { id } = req.params;

        const [existing] = await pool.query("SELECT * FROM csr_banner_images WHERE id = ?", [id]);
        if (existing.length === 0) {
            return res.status(404).json({ success: false, message: "Banner image not found" });
        }

        // Delete from ImageKit
        if (existing[0].image_file_id) {
            try {
                await deleteFromImageKit(existing[0].image_file_id);
            } catch (err) {
                console.log("Failed to delete from ImageKit:", err);
            }
        }

        await pool.query("DELETE FROM csr_banner_images WHERE id = ?", [id]);

        res.json({ success: true, message: "Banner image deleted successfully" });
    } catch (error) {
        console.error("Error deleting banner image:", error);
        res.status(500).json({ success: false, message: "Failed to delete banner image" });
    }
};

// ==================== ADD CSR INITIATIVE ====================
export const addCSRInitiative = async (req, res) => {
    try {
        const { title, description } = req.body;

        if (!title || !description) {
            return res.status(400).json({ success: false, message: "Title and description are required" });
        }

        const [count] = await pool.query("SELECT COUNT(*) as count FROM csr_initiatives");
        if (count[0].count >= 20) {
            return res.status(400).json({ success: false, message: "Maximum 20 initiatives allowed" });
        }

        let imageUrl = "", imageFileId = "";
        if (req.file) {
            const uploadResult = await uploadToImageKit(req.file, "CSR/Initiatives");
            imageUrl = uploadResult.url;
            imageFileId = uploadResult.fileId;
        }

        // Get max order
        const [maxOrder] = await pool.query("SELECT MAX(display_order) as maxOrder FROM csr_initiatives");
        const displayOrder = (maxOrder[0].maxOrder || 0) + 1;

        const [result] = await pool.query(
            `INSERT INTO csr_initiatives (title, description, image_url, image_file_id, display_order) 
             VALUES (?, ?, ?, ?, ?)`,
            [title.trim(), description.trim(), imageUrl, imageFileId, displayOrder]
        );

        res.status(201).json({
            success: true,
            message: "Initiative added successfully",
            data: {
                id: result.insertId,
                title: title.trim(),
                description: description.trim(),
                imageUrl,
                imageFileId,
                isActive: true,
            },
        });
    } catch (error) {
        console.error("Error adding initiative:", error);
        res.status(500).json({ success: false, message: "Failed to add initiative" });
    }
};

// ==================== UPDATE CSR INITIATIVE ====================
export const updateCSRInitiative = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description } = req.body;

        if (!title || !description) {
            return res.status(400).json({ success: false, message: "Title and description are required" });
        }

        const [existing] = await pool.query("SELECT * FROM csr_initiatives WHERE id = ?", [id]);
        if (existing.length === 0) {
            return res.status(404).json({ success: false, message: "Initiative not found" });
        }

        let imageUrl = existing[0].image_url;
        let imageFileId = existing[0].image_file_id;

        if (req.file) {
            // Delete old image
            if (imageFileId) {
                try {
                    await deleteFromImageKit(imageFileId);
                } catch (err) {
                    console.log("Failed to delete old image:", err);
                }
            }

            // Upload new image
            const uploadResult = await uploadToImageKit(req.file, "CSR/Initiatives");
            imageUrl = uploadResult.url;
            imageFileId = uploadResult.fileId;
        }

        await pool.query(
            `UPDATE csr_initiatives 
             SET title = ?, description = ?, image_url = ?, image_file_id = ?, updated_at = NOW() 
             WHERE id = ?`,
            [title.trim(), description.trim(), imageUrl, imageFileId, id]
        );

        res.json({
            success: true,
            message: "Initiative updated successfully",
            data: {
                id: parseInt(id),
                title: title.trim(),
                description: description.trim(),
                imageUrl,
                imageFileId,
                isActive: existing[0].is_active,
            },
        });
    } catch (error) {
        console.error("Error updating initiative:", error);
        res.status(500).json({ success: false, message: "Failed to update initiative" });
    }
};

// ==================== DELETE CSR INITIATIVE ====================
export const deleteCSRInitiative = async (req, res) => {
    try {
        const { id } = req.params;

        const [existing] = await pool.query("SELECT * FROM csr_initiatives WHERE id = ?", [id]);
        if (existing.length === 0) {
            return res.status(404).json({ success: false, message: "Initiative not found" });
        }

        // Delete image from ImageKit
        if (existing[0].image_file_id) {
            try {
                await deleteFromImageKit(existing[0].image_file_id);
            } catch (err) {
                console.log("Failed to delete image:", err);
            }
        }

        await pool.query("DELETE FROM csr_initiatives WHERE id = ?", [id]);

        res.json({ success: true, message: "Initiative deleted successfully" });
    } catch (error) {
        console.error("Error deleting initiative:", error);
        res.status(500).json({ success: false, message: "Failed to delete initiative" });
    }
};

// ==================== UPDATE CSR CLOSING STATEMENT ====================
export const updateCSRClosingStatement = async (req, res) => {
    try {
        const { quote } = req.body;

        if (!quote) {
            return res.status(400).json({ success: false, message: "Quote is required" });
        }

        const [existing] = await pool.query("SELECT * FROM csr_closing_statement WHERE id = 1");

        if (existing.length > 0) {
            await pool.query(
                "UPDATE csr_closing_statement SET quote = ?, updated_at = NOW() WHERE id = 1",
                [quote]
            );
        } else {
            await pool.query(
                "INSERT INTO csr_closing_statement (id, quote) VALUES (1, ?)",
                [quote]
            );
        }

        res.json({
            success: true,
            message: "Closing statement updated successfully",
            data: { quote },
        });
    } catch (error) {
        console.error("Error updating closing statement:", error);
        res.status(500).json({ success: false, message: "Failed to update closing statement" });
    }
};