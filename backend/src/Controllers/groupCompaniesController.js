import { pool } from "../DB/DB.js";
import { uploadToImageKit, deleteFromImageKit } from "../Configs/imageKit.js";

// ==================== GET PUBLIC GROUP COMPANIES DATA ====================
// ==================== GET PUBLIC GROUP COMPANIES DATA ====================
export const getPublicGroupCompanies = async (req, res) => {
    try {
        // Get header
        const [headerRows] = await pool.query(
            "SELECT * FROM group_companies_header WHERE id = 1"
        );

        // Get active plants only
        const [plantRows] = await pool.query(
            "SELECT * FROM plants WHERE is_active = TRUE ORDER BY display_order ASC"
        );

        // Get active stats only
        const [statRows] = await pool.query(
            "SELECT * FROM company_stats WHERE is_active = TRUE ORDER BY display_order ASC"
        );

        res.status(200).json({
            success: true,
            data: {
                header: headerRows.length > 0 ? {
                    title: headerRows[0].title,
                    highlightedTitle: headerRows[0].highlighted_title,
                    description: headerRows[0].description,
                    buttonText: headerRows[0].button_text,
                } : null,
                plants: plantRows.map(plant => ({
                    id: plant.id,
                    name: plant.name,
                    company: plant.company,
                    address: plant.address,
                    image: plant.image,
                })),
                stats: statRows.map(stat => ({
                    id: stat.id,
                    icon: stat.icon,
                    number: stat.number,
                    suffix: stat.suffix || "",
                    label: stat.label,
                })),
            },
        });
    } catch (error) {
        console.error("Get public group companies error:", error);
        res.status(500).json({ success: false, message: "Failed to fetch group companies data" });
    }
};

// ==================== GET ALL GROUP COMPANIES DATA ====================
export const getGroupCompanies = async (req, res) => {
    try {
        // Get header
        const [headerRows] = await pool.query(
            "SELECT * FROM group_companies_header WHERE id = 1"
        );

        // Get plants
        const [plantRows] = await pool.query(
            "SELECT * FROM plants WHERE is_active = TRUE ORDER BY display_order ASC"
        );

        // Get stats
        const [statRows] = await pool.query(
            "SELECT * FROM company_stats WHERE is_active = TRUE ORDER BY display_order ASC"
        );

        // Format header data
        const header = headerRows.length > 0 ? {
            title: headerRows[0].title,
            highlightedTitle: headerRows[0].highlighted_title,
            description: headerRows[0].description,
            buttonText: headerRows[0].button_text,
        } : null;

        // Format plants data
        const plants = plantRows.map(plant => ({
            id: plant.id,
            name: plant.name,
            company: plant.company,
            address: plant.address,
            image: plant.image,
            imageFileId: plant.image_file_id,
        }));

        // Format stats data
        const stats = statRows.map(stat => ({
            id: stat.id,
            icon: stat.icon,
            iconFileId: stat.icon_file_id,
            number: stat.number,
            suffix: stat.suffix || "",
            label: stat.label,
        }));

        res.status(200).json({
            success: true,
            data: {
                header,
                plants,
                stats,
            },
        });
    } catch (error) {
        console.error("Get group companies error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// ==================== UPDATE HEADER ====================
export const updateGroupCompaniesHeader = async (req, res) => {
    try {
        const { title, highlightedTitle, description, buttonText } = req.body;

        if (!title || !highlightedTitle || !description || !buttonText) {
            return res.status(400).json({ message: "All fields are required" });
        }

        // Check if header exists
        const [existing] = await pool.query(
            "SELECT * FROM group_companies_header WHERE id = 1"
        );

        if (existing.length > 0) {
            // Update
            await pool.query(
                `UPDATE group_companies_header 
                 SET title = ?, highlighted_title = ?, description = ?, button_text = ?, updated_at = NOW() 
                 WHERE id = 1`,
                [title, highlightedTitle, description, buttonText]
            );
        } else {
            // Insert
            await pool.query(
                `INSERT INTO group_companies_header (id, title, highlighted_title, description, button_text) 
                 VALUES (1, ?, ?, ?, ?)`,
                [title, highlightedTitle, description, buttonText]
            );
        }

        res.status(200).json({
            success: true,
            message: "Header updated successfully",
            data: {
                title,
                highlightedTitle,
                description,
                buttonText,
            },
        });
    } catch (error) {
        console.error("Update header error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// ==================== ADD PLANT ====================
export const addPlant = async (req, res) => {
    try {
        const { name, company, address } = req.body;

        if (!name || !company || !address) {
            return res.status(400).json({ message: "Name, company, and address are required" });
        }

        let imageUrl = "";
        let imageFileId = "";

        // Upload image if provided
        if (req.file) {
            const uploadResult = await uploadToImageKit(req.file, "GroupCompanies");

            if (!uploadResult.success) {
                return res.status(500).json({ message: "Failed to upload image" });
            }

            imageUrl = uploadResult.data.url;
            imageFileId = uploadResult.data.fileId;
        }

        // Get max display order
        const [maxOrder] = await pool.query(
            "SELECT COALESCE(MAX(display_order), 0) + 1 as nextOrder FROM plants"
        );

        // Insert plant
        const [result] = await pool.query(
            `INSERT INTO plants (name, company, address, image, image_file_id, display_order) 
             VALUES (?, ?, ?, ?, ?, ?)`,
            [name, company, address, imageUrl, imageFileId, maxOrder[0].nextOrder]
        );

        res.status(201).json({
            success: true,
            message: "Plant added successfully",
            data: {
                id: result.insertId,
                name,
                company,
                address,
                image: imageUrl,
                imageFileId,
            },
        });
    } catch (error) {
        console.error("Add plant error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// ==================== UPDATE PLANT ====================
export const updatePlant = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, company, address } = req.body;

        if (!name || !company || !address) {
            return res.status(400).json({ message: "Name, company, and address are required" });
        }

        // Get existing plant
        const [existing] = await pool.query(
            "SELECT * FROM plants WHERE id = ?",
            [id]
        );

        if (existing.length === 0) {
            return res.status(404).json({ message: "Plant not found" });
        }

        let imageUrl = existing[0].image;
        let imageFileId = existing[0].image_file_id;

        // Upload new image if provided
        if (req.file) {
            const uploadResult = await uploadToImageKit(req.file, "GroupCompanies");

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

        // Update plant
        await pool.query(
            `UPDATE plants 
             SET name = ?, company = ?, address = ?, image = ?, image_file_id = ?, updated_at = NOW() 
             WHERE id = ?`,
            [name, company, address, imageUrl, imageFileId, id]
        );

        res.status(200).json({
            success: true,
            message: "Plant updated successfully",
            data: {
                id: parseInt(id),
                name,
                company,
                address,
                image: imageUrl,
                imageFileId,
            },
        });
    } catch (error) {
        console.error("Update plant error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// ==================== DELETE PLANT ====================
export const deletePlant = async (req, res) => {
    try {
        const { id } = req.params;

        // Check plant count
        const [countResult] = await pool.query(
            "SELECT COUNT(*) as count FROM plants WHERE is_active = TRUE"
        );

        if (countResult[0].count <= 1) {
            return res.status(400).json({ message: "At least one plant is required" });
        }

        // Get existing plant
        const [existing] = await pool.query(
            "SELECT * FROM plants WHERE id = ?",
            [id]
        );

        if (existing.length === 0) {
            return res.status(404).json({ message: "Plant not found" });
        }

        // Delete image from ImageKit
        if (existing[0].image_file_id) {
            await deleteFromImageKit(existing[0].image_file_id);
        }

        // Delete plant (or soft delete)
        await pool.query("DELETE FROM plants WHERE id = ?", [id]);

        res.status(200).json({
            success: true,
            message: "Plant deleted successfully",
        });
    } catch (error) {
        console.error("Delete plant error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// ==================== ADD STAT ====================
export const addStat = async (req, res) => {
    try {
        const { number, suffix, label } = req.body;

        if (!number || !label) {
            return res.status(400).json({ message: "Number and label are required" });
        }

        // Check stat count (max 6)
        const [countResult] = await pool.query(
            "SELECT COUNT(*) as count FROM company_stats WHERE is_active = TRUE"
        );

        if (countResult[0].count >= 6) {
            return res.status(400).json({ message: "Maximum 6 statistics allowed" });
        }

        let iconUrl = "";
        let iconFileId = "";

        // Upload icon if provided
        if (req.file) {
            const uploadResult = await uploadToImageKit(req.file, "Stats");

            if (!uploadResult.success) {
                return res.status(500).json({ message: "Failed to upload icon" });
            }

            iconUrl = uploadResult.data.url;
            iconFileId = uploadResult.data.fileId;
        }

        // Get max display order
        const [maxOrder] = await pool.query(
            "SELECT COALESCE(MAX(display_order), 0) + 1 as nextOrder FROM company_stats"
        );

        // Insert stat
        const [result] = await pool.query(
            `INSERT INTO company_stats (icon, icon_file_id, number, suffix, label, display_order) 
             VALUES (?, ?, ?, ?, ?, ?)`,
            [iconUrl, iconFileId, number, suffix || "", label, maxOrder[0].nextOrder]
        );

        res.status(201).json({
            success: true,
            message: "Statistic added successfully",
            data: {
                id: result.insertId,
                icon: iconUrl,
                iconFileId,
                number,
                suffix: suffix || "",
                label,
            },
        });
    } catch (error) {
        console.error("Add stat error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// ==================== UPDATE STAT ====================
export const updateStat = async (req, res) => {
    try {
        const { id } = req.params;
        const { number, suffix, label } = req.body;

        if (!number || !label) {
            return res.status(400).json({ message: "Number and label are required" });
        }

        // Get existing stat
        const [existing] = await pool.query(
            "SELECT * FROM company_stats WHERE id = ?",
            [id]
        );

        if (existing.length === 0) {
            return res.status(404).json({ message: "Statistic not found" });
        }

        let iconUrl = existing[0].icon;
        let iconFileId = existing[0].icon_file_id;

        // Upload new icon if provided
        if (req.file) {
            const uploadResult = await uploadToImageKit(req.file, "Stats");

            if (!uploadResult.success) {
                return res.status(500).json({ message: "Failed to upload icon" });
            }

            // Delete old icon from ImageKit
            if (existing[0].icon_file_id) {
                await deleteFromImageKit(existing[0].icon_file_id);
            }

            iconUrl = uploadResult.data.url;
            iconFileId = uploadResult.data.fileId;
        }

        // Update stat
        await pool.query(
            `UPDATE company_stats 
             SET icon = ?, icon_file_id = ?, number = ?, suffix = ?, label = ?, updated_at = NOW() 
             WHERE id = ?`,
            [iconUrl, iconFileId, number, suffix || "", label, id]
        );

        res.status(200).json({
            success: true,
            message: "Statistic updated successfully",
            data: {
                id: parseInt(id),
                icon: iconUrl,
                iconFileId,
                number,
                suffix: suffix || "",
                label,
            },
        });
    } catch (error) {
        console.error("Update stat error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// ==================== DELETE STAT ====================
export const deleteStat = async (req, res) => {
    try {
        const { id } = req.params;

        // Check stat count
        const [countResult] = await pool.query(
            "SELECT COUNT(*) as count FROM company_stats WHERE is_active = TRUE"
        );

        if (countResult[0].count <= 1) {
            return res.status(400).json({ message: "At least one statistic is required" });
        }

        // Get existing stat
        const [existing] = await pool.query(
            "SELECT * FROM company_stats WHERE id = ?",
            [id]
        );

        if (existing.length === 0) {
            return res.status(404).json({ message: "Statistic not found" });
        }

        // Delete icon from ImageKit
        if (existing[0].icon_file_id) {
            await deleteFromImageKit(existing[0].icon_file_id);
        }

        // Delete stat
        await pool.query("DELETE FROM company_stats WHERE id = ?", [id]);

        res.status(200).json({
            success: true,
            message: "Statistic deleted successfully",
        });
    } catch (error) {
        console.error("Delete stat error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};