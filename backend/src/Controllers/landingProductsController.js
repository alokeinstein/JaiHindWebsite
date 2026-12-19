import { pool } from "../DB/DB.js";
import { uploadToImageKit, deleteFromImageKit } from "../Configs/imageKit.js";


// ==================== GET PUBLIC LANDING PRODUCTS DATA ===============================================
export const getPublicLandingProducts = async (req, res) => {
    try {
        // Get header
        const [headerRows] = await pool.query(
            "SELECT * FROM landing_products_header WHERE id = 1"
        );

        // Get active divisions only
        const [divisionRows] = await pool.query(
            "SELECT * FROM product_divisions WHERE is_active = TRUE ORDER BY display_order ASC"
        );

        // Get images for each division
        const divisionsWithImages = await Promise.all(
            divisionRows.map(async (division) => {
                const [images] = await pool.query(
                    "SELECT * FROM division_images WHERE division_id = ? ORDER BY display_order ASC",
                    [division.id]
                );
                return {
                    id: division.id,
                    title: division.title,
                    description: division.description,
                    link: division.link || "",
                    images: images.map(img => img.image_url),
                };
            })
        );

        res.status(200).json({
            success: true,
            data: {
                header: headerRows.length > 0 ? {
                    subtitle: headerRows[0].subtitle,
                    title: headerRows[0].title,
                } : null,
                divisions: divisionsWithImages,
            },
        });
    } catch (error) {
        console.error("Get public landing products error:", error);
        res.status(500).json({ success: false, message: "Failed to fetch landing products data" });
    }
};

// ==================== GET ALL LANDING PRODUCTS DATA ====================
export const getLandingProducts = async (req, res) => {
    try {
        // Get header
        const [headerRows] = await pool.query(
            "SELECT * FROM landing_products_header WHERE id = 1"
        );

        // Get divisions
        const [divisionRows] = await pool.query(
            "SELECT * FROM product_divisions WHERE is_active = TRUE ORDER BY display_order ASC"
        );

        // Get images for each division
        const divisionsWithImages = await Promise.all(
            divisionRows.map(async (division) => {
                const [images] = await pool.query(
                    "SELECT * FROM division_images WHERE division_id = ? ORDER BY display_order ASC",
                    [division.id]
                );
                return {
                    id: division.id,
                    title: division.title,
                    description: division.description,
                    link: division.link || "",
                    images: images.map(img => ({
                        id: img.id,
                        url: img.image_url,
                        fileId: img.image_file_id,
                    })),
                };
            })
        );

        // Format header data
        const header = headerRows.length > 0 ? {
            subtitle: headerRows[0].subtitle,
            title: headerRows[0].title,
        } : null;

        res.status(200).json({
            success: true,
            data: {
                header,
                divisions: divisionsWithImages,
            },
        });
    } catch (error) {
        console.error("Get landing products error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// ==================== UPDATE HEADER ====================
export const updateLandingProductsHeader = async (req, res) => {
    try {
        const { subtitle, title } = req.body;

        if (!subtitle || !title) {
            return res.status(400).json({ message: "All fields are required" });
        }

        // Check if header exists
        const [existing] = await pool.query(
            "SELECT * FROM landing_products_header WHERE id = 1"
        );

        if (existing.length > 0) {
            await pool.query(
                `UPDATE landing_products_header 
                 SET subtitle = ?, title = ?, updated_at = NOW() 
                 WHERE id = 1`,
                [subtitle, title]
            );
        } else {
            await pool.query(
                `INSERT INTO landing_products_header (id, subtitle, title) 
                 VALUES (1, ?, ?)`,
                [subtitle, title]
            );
        }

        res.status(200).json({
            success: true,
            message: "Header updated successfully",
            data: { subtitle, title },
        });
    } catch (error) {
        console.error("Update landing products header error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// ==================== ADD DIVISION ====================
export const addProductDivision = async (req, res) => {
    try {
        const { title, description, link } = req.body;
        const files = req.files;

        if (!title || !description) {
            return res.status(400).json({ message: "Title and description are required" });
        }

        if (!files || files.length === 0) {
            return res.status(400).json({ message: "At least one image is required" });
        }

        // Check division count (max 6)
        const [countResult] = await pool.query(
            "SELECT COUNT(*) as count FROM product_divisions WHERE is_active = TRUE"
        );

        if (countResult[0].count >= 6) {
            return res.status(400).json({ message: "Maximum 6 divisions allowed" });
        }

        // Get max display order
        const [maxOrder] = await pool.query(
            "SELECT COALESCE(MAX(display_order), 0) + 1 as nextOrder FROM product_divisions"
        );

        // Insert division
        const [divisionResult] = await pool.query(
            `INSERT INTO product_divisions (title, description, link, display_order) 
             VALUES (?, ?, ?, ?)`,
            [title, description, link || "", maxOrder[0].nextOrder]
        );

        const divisionId = divisionResult.insertId;

        // Upload images
        const uploadedImages = [];
        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            const uploadResult = await uploadToImageKit(file, "Products");

            if (uploadResult.success) {
                const [imgResult] = await pool.query(
                    `INSERT INTO division_images (division_id, image_url, image_file_id, display_order) 
                     VALUES (?, ?, ?, ?)`,
                    [divisionId, uploadResult.data.url, uploadResult.data.fileId, i + 1]
                );

                uploadedImages.push({
                    id: imgResult.insertId,
                    url: uploadResult.data.url,
                    fileId: uploadResult.data.fileId,
                });
            }
        }

        res.status(201).json({
            success: true,
            message: "Division added successfully",
            data: {
                id: divisionId,
                title,
                description,
                link: link || "",
                images: uploadedImages,
            },
        });
    } catch (error) {
        console.error("Add product division error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// ==================== UPDATE DIVISION ====================
export const updateProductDivision = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, link, keepImageIds, deleteImageIds } = req.body;
        const files = req.files;

        if (!title || !description) {
            return res.status(400).json({ message: "Title and description are required" });
        }

        // Get existing division
        const [existing] = await pool.query(
            "SELECT * FROM product_divisions WHERE id = ?",
            [id]
        );

        if (existing.length === 0) {
            return res.status(404).json({ message: "Division not found" });
        }

        // Update division
        await pool.query(
            `UPDATE product_divisions 
             SET title = ?, description = ?, link = ?, updated_at = NOW() 
             WHERE id = ?`,
            [title, description, link || "", id]
        );

        // Delete specified images
        if (deleteImageIds) {
            const idsToDelete = JSON.parse(deleteImageIds);
            for (const imageId of idsToDelete) {
                const [imgRow] = await pool.query(
                    "SELECT * FROM division_images WHERE id = ?",
                    [imageId]
                );
                if (imgRow.length > 0 && imgRow[0].image_file_id) {
                    await deleteFromImageKit(imgRow[0].image_file_id);
                }
                await pool.query("DELETE FROM division_images WHERE id = ?", [imageId]);
            }
        }

        // Get current max order for new images
        const [maxImgOrder] = await pool.query(
            "SELECT COALESCE(MAX(display_order), 0) as maxOrder FROM division_images WHERE division_id = ?",
            [id]
        );

        // Upload new images
        const uploadedImages = [];
        if (files && files.length > 0) {
            for (let i = 0; i < files.length; i++) {
                const file = files[i];
                const uploadResult = await uploadToImageKit(file, "Products");

                if (uploadResult.success) {
                    const [imgResult] = await pool.query(
                        `INSERT INTO division_images (division_id, image_url, image_file_id, display_order) 
                         VALUES (?, ?, ?, ?)`,
                        [id, uploadResult.data.url, uploadResult.data.fileId, maxImgOrder[0].maxOrder + i + 1]
                    );

                    uploadedImages.push({
                        id: imgResult.insertId,
                        url: uploadResult.data.url,
                        fileId: uploadResult.data.fileId,
                    });
                }
            }
        }

        // Get all current images
        const [allImages] = await pool.query(
            "SELECT * FROM division_images WHERE division_id = ? ORDER BY display_order ASC",
            [id]
        );

        res.status(200).json({
            success: true,
            message: "Division updated successfully",
            data: {
                id: parseInt(id),
                title,
                description,
                link: link || "",
                images: allImages.map(img => ({
                    id: img.id,
                    url: img.image_url,
                    fileId: img.image_file_id,
                })),
            },
        });
    } catch (error) {
        console.error("Update product division error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// ==================== DELETE DIVISION ====================
export const deleteProductDivision = async (req, res) => {
    try {
        const { id } = req.params;

        // Check division count
        const [countResult] = await pool.query(
            "SELECT COUNT(*) as count FROM product_divisions WHERE is_active = TRUE"
        );

        if (countResult[0].count <= 1) {
            return res.status(400).json({ message: "At least one division is required" });
        }

        // Get existing division
        const [existing] = await pool.query(
            "SELECT * FROM product_divisions WHERE id = ?",
            [id]
        );

        if (existing.length === 0) {
            return res.status(404).json({ message: "Division not found" });
        }

        // Get and delete all images
        const [images] = await pool.query(
            "SELECT * FROM division_images WHERE division_id = ?",
            [id]
        );

        for (const img of images) {
            if (img.image_file_id) {
                await deleteFromImageKit(img.image_file_id);
            }
        }

        // Delete images from DB
        await pool.query("DELETE FROM division_images WHERE division_id = ?", [id]);

        // Delete division
        await pool.query("DELETE FROM product_divisions WHERE id = ?", [id]);

        res.status(200).json({
            success: true,
            message: "Division deleted successfully",
        });
    } catch (error) {
        console.error("Delete product division error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// ==================== DELETE SINGLE IMAGE ====================
export const deleteDivisionImage = async (req, res) => {
    try {
        const { divisionId, imageId } = req.params;

        // Check image count
        const [countResult] = await pool.query(
            "SELECT COUNT(*) as count FROM division_images WHERE division_id = ?",
            [divisionId]
        );

        if (countResult[0].count <= 1) {
            return res.status(400).json({ message: "At least one image is required" });
        }

        // Get image
        const [imgRow] = await pool.query(
            "SELECT * FROM division_images WHERE id = ? AND division_id = ?",
            [imageId, divisionId]
        );

        if (imgRow.length === 0) {
            return res.status(404).json({ message: "Image not found" });
        }

        // Delete from ImageKit
        if (imgRow[0].image_file_id) {
            await deleteFromImageKit(imgRow[0].image_file_id);
        }

        // Delete from DB
        await pool.query("DELETE FROM division_images WHERE id = ?", [imageId]);

        res.status(200).json({
            success: true,
            message: "Image deleted successfully",
        });
    } catch (error) {
        console.error("Delete division image error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// ==================== REORDER DIVISIONS ====================
export const reorderProductDivisions = async (req, res) => {
    try {
        const { orderedIds } = req.body;

        if (!orderedIds || !Array.isArray(orderedIds)) {
            return res.status(400).json({ message: "Ordered IDs array is required" });
        }

        const updatePromises = orderedIds.map((id, index) =>
            pool.query(
                "UPDATE product_divisions SET display_order = ? WHERE id = ?",
                [index + 1, id]
            )
        );

        await Promise.all(updatePromises);

        res.status(200).json({
            success: true,
            message: "Divisions reordered successfully",
        });
    } catch (error) {
        console.error("Reorder product divisions error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};