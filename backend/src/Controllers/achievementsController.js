import { pool } from "../DB/DB.js";
import { uploadToImageKit, deleteFromImageKit } from "../Configs/imageKit.js";

// ==================== GET PUBLIC ACHIEVEMENTS ====================
export const getPublicAchievements = async (req, res) => {
    try {
        const [header] = await pool.query("SELECT * FROM achievements_header WHERE id = 1");
        const [slides] = await pool.query(
            "SELECT * FROM achievements_slides WHERE is_active = TRUE ORDER BY display_order ASC"
        );
        const [categories] = await pool.query(
            "SELECT * FROM achievement_categories WHERE is_active = TRUE ORDER BY display_order ASC"
        );
        const [items] = await pool.query(
            "SELECT * FROM achievement_items WHERE is_active = TRUE ORDER BY display_order ASC"
        );

        // Group items by category
        const categoriesWithItems = categories.map(cat => ({
            id: cat.id,
            name: cat.name,
            slug: cat.slug,
            sectionTitle: cat.section_title,
            hasLightbox: cat.has_lightbox,
            items: items
                .filter(item => item.category_id === cat.id)
                .map(item => ({
                    id: item.id,
                    title: item.title,
                    image: item.image_url,
                })),
        }));

        res.json({
            success: true,
            data: {
                header: header.length > 0 ? {
                    title: header[0].title,
                    description: header[0].description,
                } : {
                    title: "Awards & Achievements",
                    description: "",
                },
                slides: slides.map(s => ({
                    image: s.image_url,
                    text: s.overlay_text,
                })),
                categories: categoriesWithItems,
            },
        });
    } catch (error) {
        console.error("Error fetching public achievements:", error);
        res.status(500).json({ success: false, message: "Failed to fetch achievements data" });
    }
};

// ==================== GET ALL ACHIEVEMENTS (Admin) ====================
export const getAchievements = async (req, res) => {
    try {
        const [header] = await pool.query("SELECT * FROM achievements_header WHERE id = 1");
        const [slides] = await pool.query("SELECT * FROM achievements_slides ORDER BY display_order ASC");
        const [categories] = await pool.query("SELECT * FROM achievement_categories ORDER BY display_order ASC");
        const [items] = await pool.query("SELECT * FROM achievement_items ORDER BY display_order ASC");

        // Group items by category
        const categoriesWithItems = categories.map(cat => ({
            id: cat.id,
            name: cat.name,
            slug: cat.slug,
            sectionTitle: cat.section_title,
            hasLightbox: cat.has_lightbox,
            isActive: cat.is_active,
            items: items
                .filter(item => item.category_id === cat.id)
                .map(item => ({
                    id: item.id,
                    title: item.title,
                    imageUrl: item.image_url,
                    imageFileId: item.image_file_id || "",
                    isActive: item.is_active,
                })),
        }));

        res.json({
            success: true,
            data: {
                header: header.length > 0 ? {
                    title: header[0].title,
                    description: header[0].description,
                } : {
                    title: "Awards & Achievements",
                    description: "",
                },
                slides: slides.map(s => ({
                    id: s.id,
                    imageUrl: s.image_url,
                    imageFileId: s.image_file_id || "",
                    overlayText: s.overlay_text,
                    isActive: s.is_active,
                })),
                categories: categoriesWithItems,
            },
        });
    } catch (error) {
        console.error("Error fetching achievements:", error);
        res.status(500).json({ success: false, message: "Failed to fetch achievements data" });
    }
};

// ==================== UPDATE ACHIEVEMENTS HEADER ====================
export const updateAchievementsHeader = async (req, res) => {
    try {
        const { title, description } = req.body;

        if (!title || !description) {
            return res.status(400).json({ success: false, message: "Title and description are required" });
        }

        const [existing] = await pool.query("SELECT * FROM achievements_header WHERE id = 1");

        if (existing.length > 0) {
            await pool.query(
                "UPDATE achievements_header SET title = ?, description = ?, updated_at = NOW() WHERE id = 1",
                [title, description]
            );
        } else {
            await pool.query(
                "INSERT INTO achievements_header (id, title, description) VALUES (1, ?, ?)",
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

// ==================== ADD ACHIEVEMENT SLIDE ====================
export const addAchievementSlide = async (req, res) => {
    try {
        const { overlayText } = req.body;

        if (!req.file) {
            return res.status(400).json({ success: false, message: "Image is required" });
        }

        const [count] = await pool.query("SELECT COUNT(*) as count FROM achievements_slides");
        if (count[0].count >= 10) {
            return res.status(400).json({ success: false, message: "Maximum 10 slides allowed" });
        }

        // Upload image
        const uploadResult = await uploadToImageKit(req.file, "Awards/Slides");
        const imageUrl = uploadResult.url;
        const imageFileId = uploadResult.fileId;

        // Get max order
        const [maxOrder] = await pool.query("SELECT MAX(display_order) as maxOrder FROM achievements_slides");
        const displayOrder = (maxOrder[0].maxOrder || 0) + 1;

        const [result] = await pool.query(
            `INSERT INTO achievements_slides (image_url, image_file_id, overlay_text, display_order) 
             VALUES (?, ?, ?, ?)`,
            [imageUrl, imageFileId, overlayText || "", displayOrder]
        );

        res.status(201).json({
            success: true,
            message: "Slide added successfully",
            data: {
                id: result.insertId,
                imageUrl,
                imageFileId,
                overlayText: overlayText || "",
                isActive: true,
            },
        });
    } catch (error) {
        console.error("Error adding slide:", error);
        res.status(500).json({ success: false, message: "Failed to add slide" });
    }
};

// ==================== UPDATE ACHIEVEMENT SLIDE ====================
export const updateAchievementSlide = async (req, res) => {
    try {
        const { id } = req.params;
        const { overlayText } = req.body;

        const [existing] = await pool.query("SELECT * FROM achievements_slides WHERE id = ?", [id]);
        if (existing.length === 0) {
            return res.status(404).json({ success: false, message: "Slide not found" });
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
            const uploadResult = await uploadToImageKit(req.file, "Awards/Slides");
            imageUrl = uploadResult.url;
            imageFileId = uploadResult.fileId;
        }

        await pool.query(
            `UPDATE achievements_slides 
             SET image_url = ?, image_file_id = ?, overlay_text = ?, updated_at = NOW() 
             WHERE id = ?`,
            [imageUrl, imageFileId, overlayText || "", id]
        );

        res.json({
            success: true,
            message: "Slide updated successfully",
            data: {
                id: parseInt(id),
                imageUrl,
                imageFileId,
                overlayText: overlayText || "",
                isActive: existing[0].is_active,
            },
        });
    } catch (error) {
        console.error("Error updating slide:", error);
        res.status(500).json({ success: false, message: "Failed to update slide" });
    }
};

// ==================== DELETE ACHIEVEMENT SLIDE ====================
export const deleteAchievementSlide = async (req, res) => {
    try {
        const { id } = req.params;

        const [existing] = await pool.query("SELECT * FROM achievements_slides WHERE id = ?", [id]);
        if (existing.length === 0) {
            return res.status(404).json({ success: false, message: "Slide not found" });
        }

        // Delete from ImageKit
        if (existing[0].image_file_id) {
            try {
                await deleteFromImageKit(existing[0].image_file_id);
            } catch (err) {
                console.log("Failed to delete from ImageKit:", err);
            }
        }

        await pool.query("DELETE FROM achievements_slides WHERE id = ?", [id]);

        res.json({ success: true, message: "Slide deleted successfully" });
    } catch (error) {
        console.error("Error deleting slide:", error);
        res.status(500).json({ success: false, message: "Failed to delete slide" });
    }
};

// ==================== UPDATE CATEGORY SECTION TITLE ====================
export const updateCategorySectionTitle = async (req, res) => {
    try {
        const { id } = req.params;
        const { sectionTitle } = req.body;

        if (!sectionTitle) {
            return res.status(400).json({ success: false, message: "Section title is required" });
        }

        const [existing] = await pool.query("SELECT * FROM achievement_categories WHERE id = ?", [id]);
        if (existing.length === 0) {
            return res.status(404).json({ success: false, message: "Category not found" });
        }

        await pool.query(
            "UPDATE achievement_categories SET section_title = ?, updated_at = NOW() WHERE id = ?",
            [sectionTitle, id]
        );

        res.json({
            success: true,
            message: "Section title updated successfully",
            data: { id: parseInt(id), sectionTitle },
        });
    } catch (error) {
        console.error("Error updating category:", error);
        res.status(500).json({ success: false, message: "Failed to update category" });
    }
};

// ==================== ADD ACHIEVEMENT ITEM ====================
export const addAchievementItem = async (req, res) => {
    try {
        const { categoryId, title } = req.body;

        if (!categoryId || !title) {
            return res.status(400).json({ success: false, message: "Category and title are required" });
        }

        if (!req.file) {
            return res.status(400).json({ success: false, message: "Image is required" });
        }

        // Verify category exists
        const [category] = await pool.query("SELECT * FROM achievement_categories WHERE id = ?", [categoryId]);
        if (category.length === 0) {
            return res.status(404).json({ success: false, message: "Category not found" });
        }

        // Check max items per category
        const [count] = await pool.query("SELECT COUNT(*) as count FROM achievement_items WHERE category_id = ?", [categoryId]);
        if (count[0].count >= 30) {
            return res.status(400).json({ success: false, message: "Maximum 30 items per category" });
        }

        // Upload image
        const uploadResult = await uploadToImageKit(req.file, "Awards");
        const imageUrl = uploadResult.url;
        const imageFileId = uploadResult.fileId;

        // Get max order
        const [maxOrder] = await pool.query(
            "SELECT MAX(display_order) as maxOrder FROM achievement_items WHERE category_id = ?",
            [categoryId]
        );
        const displayOrder = (maxOrder[0].maxOrder || 0) + 1;

        const [result] = await pool.query(
            `INSERT INTO achievement_items (category_id, title, image_url, image_file_id, display_order) 
             VALUES (?, ?, ?, ?, ?)`,
            [categoryId, title.trim(), imageUrl, imageFileId, displayOrder]
        );

        res.status(201).json({
            success: true,
            message: "Item added successfully",
            data: {
                id: result.insertId,
                categoryId: parseInt(categoryId),
                title: title.trim(),
                imageUrl,
                imageFileId,
                isActive: true,
            },
        });
    } catch (error) {
        console.error("Error adding item:", error);
        res.status(500).json({ success: false, message: "Failed to add item" });
    }
};

// ==================== UPDATE ACHIEVEMENT ITEM ====================
export const updateAchievementItem = async (req, res) => {
    try {
        const { id } = req.params;
        const { title } = req.body;

        if (!title) {
            return res.status(400).json({ success: false, message: "Title is required" });
        }

        const [existing] = await pool.query("SELECT * FROM achievement_items WHERE id = ?", [id]);
        if (existing.length === 0) {
            return res.status(404).json({ success: false, message: "Item not found" });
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
            const uploadResult = await uploadToImageKit(req.file, "Awards");
            imageUrl = uploadResult.url;
            imageFileId = uploadResult.fileId;
        }

        await pool.query(
            `UPDATE achievement_items 
             SET title = ?, image_url = ?, image_file_id = ?, updated_at = NOW() 
             WHERE id = ?`,
            [title.trim(), imageUrl, imageFileId, id]
        );

        res.json({
            success: true,
            message: "Item updated successfully",
            data: {
                id: parseInt(id),
                title: title.trim(),
                imageUrl,
                imageFileId,
                isActive: existing[0].is_active,
            },
        });
    } catch (error) {
        console.error("Error updating item:", error);
        res.status(500).json({ success: false, message: "Failed to update item" });
    }
};

// ==================== DELETE ACHIEVEMENT ITEM ====================
export const deleteAchievementItem = async (req, res) => {
    try {
        const { id } = req.params;

        const [existing] = await pool.query("SELECT * FROM achievement_items WHERE id = ?", [id]);
        if (existing.length === 0) {
            return res.status(404).json({ success: false, message: "Item not found" });
        }

        // Delete from ImageKit
        if (existing[0].image_file_id) {
            try {
                await deleteFromImageKit(existing[0].image_file_id);
            } catch (err) {
                console.log("Failed to delete from ImageKit:", err);
            }
        }

        await pool.query("DELETE FROM achievement_items WHERE id = ?", [id]);

        res.json({ success: true, message: "Item deleted successfully" });
    } catch (error) {
        console.error("Error deleting item:", error);
        res.status(500).json({ success: false, message: "Failed to delete item" });
    }
};