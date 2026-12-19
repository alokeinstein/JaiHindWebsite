import { pool } from "../DB/DB.js";
import { uploadToImageKit, deleteFromImageKit } from "../Configs/imageKit.js";


// ==================== GET PUBLIC OUR CLIENTS DATA =========================================
export const getPublicOurClients = async (req, res) => {
    try {
        // Get header
        const [headerRows] = await pool.query(
            "SELECT * FROM our_clients_header WHERE id = 1"
        );

        // Get active logos only
        const [logoRows] = await pool.query(
            "SELECT * FROM client_logos WHERE is_active = TRUE ORDER BY display_order ASC"
        );

        res.status(200).json({
            success: true,
            data: {
                header: headerRows.length > 0 ? {
                    title: headerRows[0].title,
                    subtitle: headerRows[0].subtitle,
                    backgroundImage: headerRows[0].background_image,
                } : null,
                logos: logoRows.map(logo => logo.logo_url),
            },
        });
    } catch (error) {
        console.error("Get public our clients error:", error);
        res.status(500).json({ success: false, message: "Failed to fetch our clients data" });
    }
};

// ==================== GET ALL CLIENT DATA ====================
export const getOurClients = async (req, res) => {
    try {
        // Get header
        const [headerRows] = await pool.query(
            "SELECT * FROM our_clients_header WHERE id = 1"
        );

        // Get logos
        const [logoRows] = await pool.query(
            "SELECT * FROM client_logos WHERE is_active = TRUE ORDER BY display_order ASC"
        );

        // Format header data
        const header = headerRows.length > 0 ? {
            title: headerRows[0].title,
            subtitle: headerRows[0].subtitle,
            backgroundImage: headerRows[0].background_image,
        } : null;

        // Format logos data
        const logos = logoRows.map(logo => ({
            id: logo.id,
            url: logo.logo_url,
            fileId: logo.logo_file_id,
        }));

        res.status(200).json({
            success: true,
            data: {
                header,
                logos,
            },
        });
    } catch (error) {
        console.error("Get our clients error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// ==================== UPDATE HEADER ====================
export const updateOurClientsHeader = async (req, res) => {
    try {
        const { title, subtitle } = req.body;
        const file = req.file;

        if (!title || !subtitle) {
            return res.status(400).json({ message: "Title and subtitle are required" });
        }

        // Get existing header
        const [existing] = await pool.query(
            "SELECT * FROM our_clients_header WHERE id = 1"
        );

        let backgroundImage = existing.length > 0 ? existing[0].background_image : "";
        let backgroundFileId = existing.length > 0 ? existing[0].background_file_id : "";

        // Upload new background image if provided
        if (file) {
            const uploadResult = await uploadToImageKit(file, "Clients");

            if (!uploadResult.success) {
                return res.status(500).json({ message: "Failed to upload image" });
            }

            // Delete old image
            if (backgroundFileId) {
                await deleteFromImageKit(backgroundFileId);
            }

            backgroundImage = uploadResult.data.url;
            backgroundFileId = uploadResult.data.fileId;
        }

        if (existing.length > 0) {
            // Update
            await pool.query(
                `UPDATE our_clients_header 
                 SET title = ?, subtitle = ?, background_image = ?, background_file_id = ?, updated_at = NOW() 
                 WHERE id = 1`,
                [title, subtitle, backgroundImage, backgroundFileId]
            );
        } else {
            // Insert
            await pool.query(
                `INSERT INTO our_clients_header (id, title, subtitle, background_image, background_file_id) 
                 VALUES (1, ?, ?, ?, ?)`,
                [title, subtitle, backgroundImage, backgroundFileId]
            );
        }

        res.status(200).json({
            success: true,
            message: "Header updated successfully",
            data: {
                title,
                subtitle,
                backgroundImage,
            },
        });
    } catch (error) {
        console.error("Update clients header error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// ==================== ADD CLIENT LOGOS ====================
export const addClientLogos = async (req, res) => {
    try {
        const files = req.files;

        if (!files || files.length === 0) {
            return res.status(400).json({ message: "At least one logo is required" });
        }

        // Check logo count (max 20)
        const [countResult] = await pool.query(
            "SELECT COUNT(*) as count FROM client_logos WHERE is_active = TRUE"
        );

        if (countResult[0].count + files.length > 20) {
            return res.status(400).json({ message: "Maximum 20 client logos allowed" });
        }

        // Get max display order
        const [maxOrder] = await pool.query(
            "SELECT COALESCE(MAX(display_order), 0) as maxOrder FROM client_logos"
        );

        const uploadedLogos = [];

        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            const uploadResult = await uploadToImageKit(file, "Clients");

            if (uploadResult.success) {
                const [result] = await pool.query(
                    `INSERT INTO client_logos (logo_url, logo_file_id, display_order) 
                     VALUES (?, ?, ?)`,
                    [uploadResult.data.url, uploadResult.data.fileId, maxOrder[0].maxOrder + i + 1]
                );

                uploadedLogos.push({
                    id: result.insertId,
                    url: uploadResult.data.url,
                    fileId: uploadResult.data.fileId,
                });
            }
        }

        res.status(201).json({
            success: true,
            message: `${uploadedLogos.length} logo(s) uploaded successfully`,
            data: uploadedLogos,
        });
    } catch (error) {
        console.error("Add client logos error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// ==================== DELETE CLIENT LOGO ====================
export const deleteClientLogo = async (req, res) => {
    try {
        const { id } = req.params;

        // Check logo count
        const [countResult] = await pool.query(
            "SELECT COUNT(*) as count FROM client_logos WHERE is_active = TRUE"
        );

        if (countResult[0].count <= 1) {
            return res.status(400).json({ message: "At least one logo is required" });
        }

        // Get existing logo
        const [existing] = await pool.query(
            "SELECT * FROM client_logos WHERE id = ?",
            [id]
        );

        if (existing.length === 0) {
            return res.status(404).json({ message: "Logo not found" });
        }

        // Delete from ImageKit
        if (existing[0].logo_file_id) {
            await deleteFromImageKit(existing[0].logo_file_id);
        }

        // Delete from DB
        await pool.query("DELETE FROM client_logos WHERE id = ?", [id]);

        res.status(200).json({
            success: true,
            message: "Logo deleted successfully",
        });
    } catch (error) {
        console.error("Delete client logo error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// ==================== REORDER CLIENT LOGOS ====================
export const reorderClientLogos = async (req, res) => {
    try {
        const { orderedIds } = req.body;

        if (!orderedIds || !Array.isArray(orderedIds)) {
            return res.status(400).json({ message: "Ordered IDs array is required" });
        }

        const updatePromises = orderedIds.map((id, index) =>
            pool.query(
                "UPDATE client_logos SET display_order = ? WHERE id = ?",
                [index + 1, id]
            )
        );

        await Promise.all(updatePromises);

        res.status(200).json({
            success: true,
            message: "Logos reordered successfully",
        });
    } catch (error) {
        console.error("Reorder client logos error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};