import { pool } from "../DB/DB.js";
import { uploadToImageKit, deleteFromImageKit } from "../Configs/imageKit.js";

// ==================== GET PUBLIC OUR CORE DATA ====================
export const getPublicOurCore = async (req, res) => {
    try {
        // Get header
        const [headerRows] = await pool.query(
            "SELECT * FROM our_core_header WHERE id = 1"
        );

        // Get active equipment only
        const [equipmentRows] = await pool.query(
            "SELECT * FROM our_core_equipment WHERE is_active = TRUE ORDER BY display_order ASC"
        );

        res.status(200).json({
            success: true,
            data: {
                header: headerRows.length > 0 ? {
                    title: headerRows[0].title,
                    description: headerRows[0].description,
                } : {
                    title: "Our Core Strength",
                    description: "Our state-of-the-art infrastructure and precision machinery empower us to deliver excellence. Each unit of equipment symbolizes our commitment to quality, innovation, and reliability.",
                },
                equipment: equipmentRows.map(item => ({
                    id: item.id,
                    name: item.name,
                    description: item.description,
                    image: item.image_url,
                })),
            },
        });
    } catch (error) {
        console.error("Get public our core error:", error);
        res.status(500).json({ success: false, message: "Failed to fetch our core data" });
    }
};

// ==================== GET ALL OUR CORE DATA ====================
export const getOurCore = async (req, res) => {
    try {
        // Get header
        const [headerRows] = await pool.query(
            "SELECT * FROM our_core_header WHERE id = 1"
        );

        // Get equipment
        const [equipmentRows] = await pool.query(
            "SELECT * FROM our_core_equipment WHERE is_active = TRUE ORDER BY display_order ASC"
        );

        // Format header data
        const header = headerRows.length > 0 ? {
            title: headerRows[0].title,
            description: headerRows[0].description,
        } : null;

        // Format equipment data
        const equipment = equipmentRows.map(item => ({
            id: item.id,
            name: item.name,
            description: item.description,
            image: item.image_url,
            imageFileId: item.image_file_id,
        }));

        res.status(200).json({
            success: true,
            data: {
                header,
                equipment,
            },
        });
    } catch (error) {
        console.error("Get our core error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// ==================== UPDATE HEADER ====================
export const updateOurCoreHeader = async (req, res) => {
    try {
        const { title, description } = req.body;

        if (!title || !description) {
            return res.status(400).json({ message: "Title and description are required" });
        }

        // Check if header exists
        const [existing] = await pool.query(
            "SELECT * FROM our_core_header WHERE id = 1"
        );

        if (existing.length > 0) {
            await pool.query(
                `UPDATE our_core_header SET title = ?, description = ?, updated_at = NOW() WHERE id = 1`,
                [title, description]
            );
        } else {
            await pool.query(
                `INSERT INTO our_core_header (id, title, description) VALUES (1, ?, ?)`,
                [title, description]
            );
        }

        res.status(200).json({
            success: true,
            message: "Header updated successfully",
            data: { title, description },
        });
    } catch (error) {
        console.error("Update our core header error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// ==================== ADD EQUIPMENT ====================
export const addEquipment = async (req, res) => {
    try {
        const { name, description } = req.body;
        const file = req.file;

        if (!name || !description) {
            return res.status(400).json({ message: "Name and description are required" });
        }

        if (!file) {
            return res.status(400).json({ message: "Image is required" });
        }

        // Check equipment count (max 30)
        const [countResult] = await pool.query(
            "SELECT COUNT(*) as count FROM our_core_equipment WHERE is_active = TRUE"
        );

        if (countResult[0].count >= 30) {
            return res.status(400).json({ message: "Maximum 30 equipment items allowed" });
        }

        // Upload image
        const uploadResult = await uploadToImageKit(file, "Our Core");

        if (!uploadResult.success) {
            return res.status(500).json({ message: "Failed to upload image" });
        }

        // Get max display order
        const [maxOrder] = await pool.query(
            "SELECT COALESCE(MAX(display_order), 0) + 1 as nextOrder FROM our_core_equipment"
        );

        // Insert equipment
        const [result] = await pool.query(
            `INSERT INTO our_core_equipment (name, description, image_url, image_file_id, display_order) 
             VALUES (?, ?, ?, ?, ?)`,
            [name, description, uploadResult.data.url, uploadResult.data.fileId, maxOrder[0].nextOrder]
        );

        res.status(201).json({
            success: true,
            message: "Equipment added successfully",
            data: {
                id: result.insertId,
                name,
                description,
                image: uploadResult.data.url,
                imageFileId: uploadResult.data.fileId,
            },
        });
    } catch (error) {
        console.error("Add equipment error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// ==================== UPDATE EQUIPMENT ====================
export const updateEquipment = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description } = req.body;
        const file = req.file;

        if (!name || !description) {
            return res.status(400).json({ message: "Name and description are required" });
        }

        // Get existing equipment
        const [existing] = await pool.query(
            "SELECT * FROM our_core_equipment WHERE id = ?",
            [id]
        );

        if (existing.length === 0) {
            return res.status(404).json({ message: "Equipment not found" });
        }

        let imageUrl = existing[0].image_url;
        let imageFileId = existing[0].image_file_id;

        // Handle new image upload
        if (file) {
            // Delete old image
            if (existing[0].image_file_id) {
                await deleteFromImageKit(existing[0].image_file_id);
            }

            // Upload new image
            const uploadResult = await uploadToImageKit(file, "Our Core");

            if (!uploadResult.success) {
                return res.status(500).json({ message: "Failed to upload image" });
            }

            imageUrl = uploadResult.data.url;
            imageFileId = uploadResult.data.fileId;
        }

        // Update equipment
        await pool.query(
            `UPDATE our_core_equipment 
             SET name = ?, description = ?, image_url = ?, image_file_id = ?, updated_at = NOW() 
             WHERE id = ?`,
            [name, description, imageUrl, imageFileId, id]
        );

        res.status(200).json({
            success: true,
            message: "Equipment updated successfully",
            data: {
                id: parseInt(id),
                name,
                description,
                image: imageUrl,
                imageFileId,
            },
        });
    } catch (error) {
        console.error("Update equipment error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// ==================== DELETE EQUIPMENT ====================
export const deleteEquipment = async (req, res) => {
    try {
        const { id } = req.params;

        // Check equipment count
        const [countResult] = await pool.query(
            "SELECT COUNT(*) as count FROM our_core_equipment WHERE is_active = TRUE"
        );

        if (countResult[0].count <= 1) {
            return res.status(400).json({ message: "At least one equipment item is required" });
        }

        // Get existing equipment
        const [existing] = await pool.query(
            "SELECT * FROM our_core_equipment WHERE id = ?",
            [id]
        );

        if (existing.length === 0) {
            return res.status(404).json({ message: "Equipment not found" });
        }

        // Delete image from ImageKit
        if (existing[0].image_file_id) {
            await deleteFromImageKit(existing[0].image_file_id);
        }

        // Delete from DB
        await pool.query("DELETE FROM our_core_equipment WHERE id = ?", [id]);

        res.status(200).json({
            success: true,
            message: "Equipment deleted successfully",
        });
    } catch (error) {
        console.error("Delete equipment error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// ==================== REORDER EQUIPMENT ====================
export const reorderEquipment = async (req, res) => {
    try {
        const { orderedIds } = req.body;

        if (!orderedIds || !Array.isArray(orderedIds)) {
            return res.status(400).json({ message: "Ordered IDs array is required" });
        }

        const updatePromises = orderedIds.map((id, index) =>
            pool.query(
                "UPDATE our_core_equipment SET display_order = ? WHERE id = ?",
                [index + 1, id]
            )
        );

        await Promise.all(updatePromises);

        res.status(200).json({
            success: true,
            message: "Equipment reordered successfully",
        });
    } catch (error) {
        console.error("Reorder equipment error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};