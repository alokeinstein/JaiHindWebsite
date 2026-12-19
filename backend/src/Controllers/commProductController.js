import { pool } from "../DB/DB.js";
import { uploadToImageKit, deleteFromImageKit } from "../Configs/imageKit.js";


// ==================== GET PUBLIC CATEGORY DETAIL ====================
export const getPublicCategoryDetail = async (req, res) => {
    try {
        const { categoryId } = req.params;

        // Verify category exists
        const [category] = await pool.query(
            "SELECT * FROM product_categories WHERE id = ? AND is_active = TRUE",
            [categoryId]
        );

        if (category.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Category not found",
            });
        }

        // Get page settings
        const [settings] = await pool.query(
            "SELECT * FROM product_category_settings WHERE category_id = ?",
            [categoryId]
        );

        // Get active hero texts only
        const [heroTexts] = await pool.query(
            "SELECT * FROM product_category_hero_texts WHERE category_id = ? AND is_active = TRUE ORDER BY display_order ASC",
            [categoryId]
        );

        // Get active subcategories only
        const [subcategories] = await pool.query(
            "SELECT * FROM product_subcategories WHERE category_id = ? AND is_active = TRUE ORDER BY display_order ASC",
            [categoryId]
        );

        // Get active products only
        const [products] = await pool.query(
            "SELECT * FROM subcategory_products WHERE category_id = ? AND is_active = TRUE ORDER BY display_order ASC",
            [categoryId]
        );

        // Group products by subcategory
        const subcategoriesWithProducts = subcategories.map(sub => ({
            id: sub.id,
            name: sub.name,
            description: sub.description || "",
            products: products
                .filter(p => p.subcategory_id === sub.id)
                .map(p => ({
                    id: p.id,
                    title: p.title,
                    image: p.image_url,
                })),
        }));

        res.json({
            success: true,
            data: {
                category: {
                    id: category[0].id,
                    name: category[0].name,
                    slug: category[0].slug,
                },
                pageSettings: settings.length > 0 ? {
                    bannerImage: settings[0].banner_image || "",
                    sectionHeading: settings[0].section_heading || "",
                    ctaHeading: settings[0].cta_heading || "",
                    ctaButtonText: settings[0].cta_button_text || "Contact Us",
                } : null,
                heroTexts: heroTexts.map(h => h.text),
                subcategories: subcategoriesWithProducts,
            },
        });
    } catch (error) {
        console.error("Error fetching public category detail:", error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch category detail",
        });
    }
};

// ==================== GET CATEGORY DETAIL ====================
export const getCategoryDetail = async (req, res) => {
    try {
        const { categoryId } = req.params;

        // Verify category exists
        const [category] = await pool.query(
            "SELECT * FROM product_categories WHERE id = ?",
            [categoryId]
        );

        if (category.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Category not found",
            });
        }

        // Get page settings
        const [settings] = await pool.query(
            "SELECT * FROM product_category_settings WHERE category_id = ?",
            [categoryId]
        );

        // Get hero texts
        const [heroTexts] = await pool.query(
            "SELECT * FROM product_category_hero_texts WHERE category_id = ? ORDER BY display_order ASC",
            [categoryId]
        );

        // Get subcategories
        const [subcategories] = await pool.query(
            "SELECT * FROM product_subcategories WHERE category_id = ? ORDER BY display_order ASC",
            [categoryId]
        );

        // Get products
        const [products] = await pool.query(
            "SELECT * FROM subcategory_products WHERE category_id = ? ORDER BY display_order ASC",
            [categoryId]
        );

        res.json({
            success: true,
            data: {
                category: category[0],
                pageSettings: settings.length > 0 ? {
                    bannerImage: settings[0].banner_image || "",
                    bannerFileId: settings[0].banner_file_id || "",
                    sectionHeading: settings[0].section_heading || "",
                    ctaHeading: settings[0].cta_heading || "",
                    ctaButtonText: settings[0].cta_button_text || "Contact Us",
                } : {
                    bannerImage: "",
                    bannerFileId: "",
                    sectionHeading: "",
                    ctaHeading: "",
                    ctaButtonText: "Contact Us",
                },
                heroTexts: heroTexts.map(h => ({
                    id: h.id,
                    text: h.text,
                    displayOrder: h.display_order,
                    isActive: h.is_active,
                })),
                subcategories: subcategories.map(s => ({
                    id: s.id,
                    name: s.name,
                    description: s.description || "",
                    displayOrder: s.display_order,
                    isActive: s.is_active,
                })),
                products: products.map(p => ({
                    id: p.id,
                    title: p.title,
                    image: p.image_url,
                    imageFileId: p.image_file_id || "",
                    subcategoryId: p.subcategory_id,
                    displayOrder: p.display_order,
                    isActive: p.is_active,
                })),
            },
        });
    } catch (error) {
        console.error("Error fetching category detail:", error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch category detail",
        });
    }
};

// ==================== UPDATE CATEGORY SETTINGS ====================
export const updateCategorySettings = async (req, res) => {
    try {
        const { categoryId } = req.params;
        const { sectionHeading, ctaHeading, ctaButtonText } = req.body;

        // Verify category exists
        const [category] = await pool.query(
            "SELECT * FROM product_categories WHERE id = ?",
            [categoryId]
        );

        if (category.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Category not found",
            });
        }

        // Get existing settings
        const [existing] = await pool.query(
            "SELECT * FROM product_category_settings WHERE category_id = ?",
            [categoryId]
        );

        let bannerImage = existing.length > 0 ? existing[0].banner_image : "";
        let bannerFileId = existing.length > 0 ? existing[0].banner_file_id : "";

        // Handle new banner image upload
        if (req.file) {
            // Delete old image if exists
            if (bannerFileId) {
                try {
                    await deleteFromImageKit(bannerFileId);
                } catch (err) {
                    console.log("Failed to delete old banner:", err);
                }
            }

            // Upload new image
            const uploadResult = await uploadToImageKit(
                req.file,
                `Products/Category-${categoryId}`
            );
            bannerImage = uploadResult.url;
            bannerFileId = uploadResult.fileId;
        }

        // Update or insert settings
        if (existing.length > 0) {
            await pool.query(
                `UPDATE product_category_settings 
                 SET banner_image = ?, banner_file_id = ?, section_heading = ?, cta_heading = ?, cta_button_text = ?, updated_at = NOW() 
                 WHERE category_id = ?`,
                [
                    bannerImage,
                    bannerFileId,
                    sectionHeading || "",
                    ctaHeading || "",
                    ctaButtonText || "Contact Us",
                    categoryId,
                ]
            );
        } else {
            await pool.query(
                `INSERT INTO product_category_settings 
                 (category_id, banner_image, banner_file_id, section_heading, cta_heading, cta_button_text) 
                 VALUES (?, ?, ?, ?, ?, ?)`,
                [
                    categoryId,
                    bannerImage,
                    bannerFileId,
                    sectionHeading || "",
                    ctaHeading || "",
                    ctaButtonText || "Contact Us",
                ]
            );
        }

        res.json({
            success: true,
            message: "Settings updated successfully",
            data: {
                bannerImage,
                bannerFileId,
                sectionHeading: sectionHeading || "",
                ctaHeading: ctaHeading || "",
                ctaButtonText: ctaButtonText || "Contact Us",
            },
        });
    } catch (error) {
        console.error("Error updating category settings:", error);
        res.status(500).json({
            success: false,
            message: "Failed to update settings",
        });
    }
};

// ==================== HERO TEXTS ====================
export const addHeroTextProducts = async (req, res) => {
    try {
        const { categoryId } = req.params;
        const { text } = req.body;

        if (!text || !text.trim()) {
            return res.status(400).json({
                success: false,
                message: "Text is required",
            });
        }

        // Check count
        const [existing] = await pool.query(
            "SELECT COUNT(*) as count FROM product_category_hero_texts WHERE category_id = ?",
            [categoryId]
        );

        if (existing[0].count >= 5) {
            return res.status(400).json({
                success: false,
                message: "Maximum 5 hero texts allowed per category",
            });
        }

        // Get max order
        const [maxOrder] = await pool.query(
            "SELECT MAX(display_order) as maxOrder FROM product_category_hero_texts WHERE category_id = ?",
            [categoryId]
        );

        const displayOrder = (maxOrder[0].maxOrder || 0) + 1;

        const [result] = await pool.query(
            "INSERT INTO product_category_hero_texts (category_id, text, display_order) VALUES (?, ?, ?)",
            [categoryId, text.trim(), displayOrder]
        );

        res.status(201).json({
            success: true,
            message: "Hero text added successfully",
            data: {
                id: result.insertId,
                text: text.trim(),
                displayOrder,
                isActive: true,
            },
        });
    } catch (error) {
        console.error("Error adding hero text:", error);
        res.status(500).json({
            success: false,
            message: "Failed to add hero text",
        });
    }
};

export const updateHeroTextProducts = async (req, res) => {
    try {
        const { categoryId, textId } = req.params;
        const { text } = req.body;

        if (!text || !text.trim()) {
            return res.status(400).json({
                success: false,
                message: "Text is required",
            });
        }

        // Verify exists
        const [existing] = await pool.query(
            "SELECT * FROM product_category_hero_texts WHERE id = ? AND category_id = ?",
            [textId, categoryId]
        );

        if (existing.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Hero text not found",
            });
        }

        await pool.query(
            "UPDATE product_category_hero_texts SET text = ?, updated_at = NOW() WHERE id = ?",
            [text.trim(), textId]
        );

        res.json({
            success: true,
            message: "Hero text updated successfully",
            data: {
                id: parseInt(textId),
                text: text.trim(),
                displayOrder: existing[0].display_order,
                isActive: existing[0].is_active,
            },
        });
    } catch (error) {
        console.error("Error updating hero text:", error);
        res.status(500).json({
            success: false,
            message: "Failed to update hero text",
        });
    }
};

export const deleteHeroTextProducts = async (req, res) => {
    try {
        const { categoryId, textId } = req.params;

        // Check minimum count
        const [count] = await pool.query(
            "SELECT COUNT(*) as count FROM product_category_hero_texts WHERE category_id = ?",
            [categoryId]
        );

        if (count[0].count <= 1) {
            return res.status(400).json({
                success: false,
                message: "At least one hero text is required",
            });
        }

        // Verify exists
        const [existing] = await pool.query(
            "SELECT * FROM product_category_hero_texts WHERE id = ? AND category_id = ?",
            [textId, categoryId]
        );

        if (existing.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Hero text not found",
            });
        }

        await pool.query("DELETE FROM product_category_hero_texts WHERE id = ?", [textId]);

        res.json({
            success: true,
            message: "Hero text deleted successfully",
        });
    } catch (error) {
        console.error("Error deleting hero text:", error);
        res.status(500).json({
            success: false,
            message: "Failed to delete hero text",
        });
    }
};

// ==================== SUBCATEGORIES ====================
export const addSubcategory = async (req, res) => {
    try {
        const { categoryId } = req.params;
        const { name, description } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Name is required",
            });
        }

        // Check count
        const [existing] = await pool.query(
            "SELECT COUNT(*) as count FROM product_subcategories WHERE category_id = ?",
            [categoryId]
        );

        if (existing[0].count >= 15) {
            return res.status(400).json({
                success: false,
                message: "Maximum 15 subcategories allowed per category",
            });
        }

        // Get max order
        const [maxOrder] = await pool.query(
            "SELECT MAX(display_order) as maxOrder FROM product_subcategories WHERE category_id = ?",
            [categoryId]
        );

        const displayOrder = (maxOrder[0].maxOrder || 0) + 1;

        const [result] = await pool.query(
            "INSERT INTO product_subcategories (category_id, name, description, display_order) VALUES (?, ?, ?, ?)",
            [categoryId, name.trim(), description || "", displayOrder]
        );

        res.status(201).json({
            success: true,
            message: "Subcategory added successfully",
            data: {
                id: result.insertId,
                name: name.trim(),
                description: description || "",
                displayOrder,
                isActive: true,
            },
        });
    } catch (error) {
        console.error("Error adding subcategory:", error);
        res.status(500).json({
            success: false,
            message: "Failed to add subcategory",
        });
    }
};

export const updateSubcategory = async (req, res) => {
    try {
        const { categoryId, subcategoryId } = req.params;
        const { name, description } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Name is required",
            });
        }

        // Verify exists
        const [existing] = await pool.query(
            "SELECT * FROM product_subcategories WHERE id = ? AND category_id = ?",
            [subcategoryId, categoryId]
        );

        if (existing.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Subcategory not found",
            });
        }

        await pool.query(
            "UPDATE product_subcategories SET name = ?, description = ?, updated_at = NOW() WHERE id = ?",
            [name.trim(), description || "", subcategoryId]
        );

        res.json({
            success: true,
            message: "Subcategory updated successfully",
            data: {
                id: parseInt(subcategoryId),
                name: name.trim(),
                description: description || "",
                displayOrder: existing[0].display_order,
                isActive: existing[0].is_active,
            },
        });
    } catch (error) {
        console.error("Error updating subcategory:", error);
        res.status(500).json({
            success: false,
            message: "Failed to update subcategory",
        });
    }
};

export const deleteSubcategory = async (req, res) => {
    try {
        const { categoryId, subcategoryId } = req.params;

        // Check if has products
        const [products] = await pool.query(
            "SELECT COUNT(*) as count FROM subcategory_products WHERE subcategory_id = ?",
            [subcategoryId]
        );

        if (products[0].count > 0) {
            return res.status(400).json({
                success: false,
                message: `Cannot delete subcategory with ${products[0].count} products. Delete products first.`,
            });
        }

        // Check minimum count
        const [count] = await pool.query(
            "SELECT COUNT(*) as count FROM product_subcategories WHERE category_id = ?",
            [categoryId]
        );

        if (count[0].count <= 1) {
            return res.status(400).json({
                success: false,
                message: "At least one subcategory is required",
            });
        }

        // Verify exists
        const [existing] = await pool.query(
            "SELECT * FROM product_subcategories WHERE id = ? AND category_id = ?",
            [subcategoryId, categoryId]
        );

        if (existing.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Subcategory not found",
            });
        }

        await pool.query("DELETE FROM product_subcategories WHERE id = ?", [subcategoryId]);

        res.json({
            success: true,
            message: "Subcategory deleted successfully",
        });
    } catch (error) {
        console.error("Error deleting subcategory:", error);
        res.status(500).json({
            success: false,
            message: "Failed to delete subcategory",
        });
    }
};

// ==================== SUBCATEGORY PRODUCTS ====================
export const addCategoryProduct = async (req, res) => {
    try {
        const { categoryId } = req.params;
        const { title, subcategoryId } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({
                success: false,
                message: "Title is required",
            });
        }

        if (!subcategoryId) {
            return res.status(400).json({
                success: false,
                message: "Subcategory is required",
            });
        }

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Product image is required",
            });
        }

        // Verify subcategory exists and belongs to category
        const [subcategory] = await pool.query(
            "SELECT * FROM product_subcategories WHERE id = ? AND category_id = ?",
            [subcategoryId, categoryId]
        );

        if (subcategory.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid subcategory",
            });
        }

        // Upload image
        const uploadResult = await uploadToImageKit(
            req.file,
            `Products/Category-${categoryId}`
        );

        // Get max order
        const [maxOrder] = await pool.query(
            "SELECT MAX(display_order) as maxOrder FROM subcategory_products WHERE subcategory_id = ?",
            [subcategoryId]
        );

        const displayOrder = (maxOrder[0].maxOrder || 0) + 1;

        const [result] = await pool.query(
            `INSERT INTO subcategory_products 
             (category_id, subcategory_id, title, image_url, image_file_id, display_order) 
             VALUES (?, ?, ?, ?, ?, ?)`,
            [categoryId, subcategoryId, title.trim(), uploadResult.url, uploadResult.fileId, displayOrder]
        );

        res.status(201).json({
            success: true,
            message: "Product added successfully",
            data: {
                id: result.insertId,
                title: title.trim(),
                image: uploadResult.url,
                imageFileId: uploadResult.fileId,
                subcategoryId: parseInt(subcategoryId),
                displayOrder,
                isActive: true,
            },
        });
    } catch (error) {
        console.error("Error adding product:", error);
        res.status(500).json({
            success: false,
            message: "Failed to add product",
        });
    }
};

export const updateCategoryProduct = async (req, res) => {
    try {
        const { categoryId, productId } = req.params;
        const { title, subcategoryId } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({
                success: false,
                message: "Title is required",
            });
        }

        if (!subcategoryId) {
            return res.status(400).json({
                success: false,
                message: "Subcategory is required",
            });
        }

        // Verify product exists
        const [existing] = await pool.query(
            "SELECT * FROM subcategory_products WHERE id = ? AND category_id = ?",
            [productId, categoryId]
        );

        if (existing.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Product not found",
            });
        }

        // Verify subcategory belongs to category
        const [subcategory] = await pool.query(
            "SELECT * FROM product_subcategories WHERE id = ? AND category_id = ?",
            [subcategoryId, categoryId]
        );

        if (subcategory.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid subcategory",
            });
        }

        let imageUrl = existing[0].image_url;
        let imageFileId = existing[0].image_file_id || "";

        // Handle new image upload
        if (req.file) {
            // Delete old image if exists
            if (imageFileId) {
                try {
                    await deleteFromImageKit(imageFileId);
                } catch (err) {
                    console.log("Failed to delete old image:", err);
                }
            }

            // Upload new image
            const uploadResult = await uploadToImageKit(
                req.file,
                `Products/Category-${categoryId}`
            );
            imageUrl = uploadResult.url;
            imageFileId = uploadResult.fileId;
        }

        await pool.query(
            `UPDATE subcategory_products 
             SET title = ?, subcategory_id = ?, image_url = ?, image_file_id = ?, updated_at = NOW() 
             WHERE id = ?`,
            [title.trim(), subcategoryId, imageUrl, imageFileId, productId]
        );

        res.json({
            success: true,
            message: "Product updated successfully",
            data: {
                id: parseInt(productId),
                title: title.trim(),
                image: imageUrl,
                imageFileId,
                subcategoryId: parseInt(subcategoryId),
                displayOrder: existing[0].display_order,
                isActive: existing[0].is_active,
            },
        });
    } catch (error) {
        console.error("Error updating product:", error);
        res.status(500).json({
            success: false,
            message: "Failed to update product",
        });
    }
};

export const deleteCategoryProduct = async (req, res) => {
    try {
        const { categoryId, productId } = req.params;

        // Verify exists
        const [existing] = await pool.query(
            "SELECT * FROM subcategory_products WHERE id = ? AND category_id = ?",
            [productId, categoryId]
        );

        if (existing.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Product not found",
            });
        }

        // Delete image from ImageKit
        if (existing[0].image_file_id) {
            try {
                await deleteFromImageKit(existing[0].image_file_id);
            } catch (err) {
                console.log("Failed to delete image:", err);
            }
        }

        await pool.query("DELETE FROM subcategory_products WHERE id = ?", [productId]);

        res.json({
            success: true,
            message: "Product deleted successfully",
        });
    } catch (error) {
        console.error("Error deleting product:", error);
        res.status(500).json({
            success: false,
            message: "Failed to delete product",
        });
    }
};