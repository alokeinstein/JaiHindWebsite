import { pool } from "../DB/DB.js";
import { uploadToImageKit, deleteFromImageKit } from "../Configs/imageKit.js";

// ==================== GET PUBLIC CSR DATA ===================================
export const getPublicCSR = async (req, res) => {
    try {
        // Get content
        const [contentRows] = await pool.query(
            "SELECT * FROM csr_content WHERE id = 1"
        );

        // Get active work areas only
        const [workAreaRows] = await pool.query(
            "SELECT * FROM csr_work_areas WHERE is_active = TRUE ORDER BY display_order ASC"
        );

        // Get active images only
        const [imageRows] = await pool.query(
            "SELECT * FROM csr_images WHERE is_active = TRUE ORDER BY display_order ASC"
        );

        res.status(200).json({
            success: true,
            data: {
                content: contentRows.length > 0 ? {
                    title: contentRows[0].title,
                    companyName: contentRows[0].company_name,
                    description: contentRows[0].description,
                    buttonText: contentRows[0].button_text,
                    buttonLink: contentRows[0].button_link,
                    workAreasTitle: contentRows[0].work_areas_title,
                } : null,
                workAreas: workAreaRows.map(area => area.text),
                images: imageRows.map(img => img.image_url),
            },
        });
    } catch (error) {
        console.error("Get public CSR error:", error);
        res.status(500).json({ success: false, message: "Failed to fetch CSR data" });
    }
};

// ==================== GET ALL CSR DATA ====================
export const getCSR = async (req, res) => {
    try {
        // Get content
        const [contentRows] = await pool.query(
            "SELECT * FROM csr_content WHERE id = 1"
        );

        // Get work areas
        const [workAreaRows] = await pool.query(
            "SELECT * FROM csr_work_areas WHERE is_active = TRUE ORDER BY display_order ASC"
        );

        // Get images
        const [imageRows] = await pool.query(
            "SELECT * FROM csr_images WHERE is_active = TRUE ORDER BY display_order ASC"
        );

        // Format content data
        const content = contentRows.length > 0 ? {
            title: contentRows[0].title,
            companyName: contentRows[0].company_name,
            description: contentRows[0].description,
            buttonText: contentRows[0].button_text,
            buttonLink: contentRows[0].button_link,
            workAreasTitle: contentRows[0].work_areas_title,
        } : null;

        // Format work areas data
        const workAreas = workAreaRows.map(area => ({
            id: area.id,
            text: area.text,
        }));

        // Format images data
        const images = imageRows.map(img => ({
            id: img.id,
            url: img.image_url,
            fileId: img.image_file_id,
        }));

        res.status(200).json({
            success: true,
            data: {
                content,
                workAreas,
                images,
            },
        });
    } catch (error) {
        console.error("Get CSR error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// ==================== UPDATE CONTENT ====================
export const updateCSRContent = async (req, res) => {
    try {
        const { title, companyName, description, buttonText, buttonLink, workAreasTitle } = req.body;

        if (!title || !description) {
            return res.status(400).json({ message: "Title and description are required" });
        }

        // Check if content exists
        const [existing] = await pool.query(
            "SELECT * FROM csr_content WHERE id = 1"
        );

        if (existing.length > 0) {
            await pool.query(
                `UPDATE csr_content 
                 SET title = ?, company_name = ?, description = ?, button_text = ?, 
                     button_link = ?, work_areas_title = ?, updated_at = NOW()
                 WHERE id = 1`,
                [title, companyName || "", description, buttonText || "", buttonLink || "", workAreasTitle || ""]
            );
        } else {
            await pool.query(
                `INSERT INTO csr_content 
                 (id, title, company_name, description, button_text, button_link, work_areas_title) 
                 VALUES (1, ?, ?, ?, ?, ?, ?)`,
                [title, companyName || "", description, buttonText || "", buttonLink || "", workAreasTitle || ""]
            );
        }

        res.status(200).json({
            success: true,
            message: "Content updated successfully",
            data: {
                title,
                companyName: companyName || "",
                description,
                buttonText: buttonText || "",
                buttonLink: buttonLink || "",
                workAreasTitle: workAreasTitle || "",
            },
        });
    } catch (error) {
        console.error("Update CSR content error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// ==================== ADD WORK AREA ====================
export const addCSRWorkArea = async (req, res) => {
    try {
        const { text } = req.body;

        if (!text) {
            return res.status(400).json({ message: "Text is required" });
        }

        // Check work area count (max 10)
        const [countResult] = await pool.query(
            "SELECT COUNT(*) as count FROM csr_work_areas WHERE is_active = TRUE"
        );

        if (countResult[0].count >= 10) {
            return res.status(400).json({ message: "Maximum 10 work areas allowed" });
        }

        // Get max display order
        const [maxOrder] = await pool.query(
            "SELECT COALESCE(MAX(display_order), 0) + 1 as nextOrder FROM csr_work_areas"
        );

        // Insert work area
        const [result] = await pool.query(
            `INSERT INTO csr_work_areas (text, display_order) VALUES (?, ?)`,
            [text, maxOrder[0].nextOrder]
        );

        res.status(201).json({
            success: true,
            message: "Work area added successfully",
            data: {
                id: result.insertId,
                text,
            },
        });
    } catch (error) {
        console.error("Add CSR work area error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// ==================== UPDATE WORK AREA ====================
export const updateCSRWorkArea = async (req, res) => {
    try {
        const { id } = req.params;
        const { text } = req.body;

        if (!text) {
            return res.status(400).json({ message: "Text is required" });
        }

        const [existing] = await pool.query(
            "SELECT * FROM csr_work_areas WHERE id = ?",
            [id]
        );

        if (existing.length === 0) {
            return res.status(404).json({ message: "Work area not found" });
        }

        await pool.query(
            "UPDATE csr_work_areas SET text = ?, updated_at = NOW() WHERE id = ?",
            [text, id]
        );

        res.status(200).json({
            success: true,
            message: "Work area updated successfully",
            data: {
                id: parseInt(id),
                text,
            },
        });
    } catch (error) {
        console.error("Update CSR work area error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// ==================== DELETE WORK AREA ====================
export const deleteCSRWorkArea = async (req, res) => {
    try {
        const { id } = req.params;

        // Check work area count
        const [countResult] = await pool.query(
            "SELECT COUNT(*) as count FROM csr_work_areas WHERE is_active = TRUE"
        );

        if (countResult[0].count <= 1) {
            return res.status(400).json({ message: "At least one work area is required" });
        }

        const [existing] = await pool.query(
            "SELECT * FROM csr_work_areas WHERE id = ?",
            [id]
        );

        if (existing.length === 0) {
            return res.status(404).json({ message: "Work area not found" });
        }

        await pool.query("DELETE FROM csr_work_areas WHERE id = ?", [id]);

        res.status(200).json({
            success: true,
            message: "Work area deleted successfully",
        });
    } catch (error) {
        console.error("Delete CSR work area error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// ==================== ADD CSR IMAGES ====================
export const addCSRImages = async (req, res) => {
    try {
        const files = req.files;

        if (!files || files.length === 0) {
            return res.status(400).json({ message: "At least one image is required" });
        }

        // Check image count (max 6)
        const [countResult] = await pool.query(
            "SELECT COUNT(*) as count FROM csr_images WHERE is_active = TRUE"
        );

        if (countResult[0].count + files.length > 6) {
            return res.status(400).json({ message: "Maximum 6 CSR images allowed" });
        }

        // Get max display order
        const [maxOrder] = await pool.query(
            "SELECT COALESCE(MAX(display_order), 0) as maxOrder FROM csr_images"
        );

        const uploadedImages = [];

        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            const uploadResult = await uploadToImageKit(file, "CSR");

            if (uploadResult.success) {
                const [result] = await pool.query(
                    `INSERT INTO csr_images (image_url, image_file_id, display_order) VALUES (?, ?, ?)`,
                    [uploadResult.data.url, uploadResult.data.fileId, maxOrder[0].maxOrder + i + 1]
                );

                uploadedImages.push({
                    id: result.insertId,
                    url: uploadResult.data.url,
                    fileId: uploadResult.data.fileId,
                });
            }
        }

        res.status(201).json({
            success: true,
            message: `${uploadedImages.length} image(s) uploaded successfully`,
            data: uploadedImages,
        });
    } catch (error) {
        console.error("Add CSR images error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// ==================== DELETE CSR IMAGE ====================
export const deleteCSRImage = async (req, res) => {
    try {
        const { id } = req.params;

        // Check image count
        const [countResult] = await pool.query(
            "SELECT COUNT(*) as count FROM csr_images WHERE is_active = TRUE"
        );

        if (countResult[0].count <= 1) {
            return res.status(400).json({ message: "At least one image is required" });
        }

        const [existing] = await pool.query(
            "SELECT * FROM csr_images WHERE id = ?",
            [id]
        );

        if (existing.length === 0) {
            return res.status(404).json({ message: "Image not found" });
        }

        // Delete from ImageKit
        if (existing[0].image_file_id) {
            await deleteFromImageKit(existing[0].image_file_id);
        }

        // Delete from DB
        await pool.query("DELETE FROM csr_images WHERE id = ?", [id]);

        res.status(200).json({
            success: true,
            message: "Image deleted successfully",
        });
    } catch (error) {
        console.error("Delete CSR image error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// ==================== REORDER WORK AREAS ====================
export const reorderCSRWorkAreas = async (req, res) => {
    try {
        const { orderedIds } = req.body;

        if (!orderedIds || !Array.isArray(orderedIds)) {
            return res.status(400).json({ message: "Ordered IDs array is required" });
        }

        const updatePromises = orderedIds.map((id, index) =>
            pool.query(
                "UPDATE csr_work_areas SET display_order = ? WHERE id = ?",
                [index + 1, id]
            )
        );

        await Promise.all(updatePromises);

        res.status(200).json({
            success: true,
            message: "Work areas reordered successfully",
        });
    } catch (error) {
        console.error("Reorder CSR work areas error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};