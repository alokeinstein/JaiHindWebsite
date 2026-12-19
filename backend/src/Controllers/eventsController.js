import { pool } from "../DB/DB.js";
import { uploadToImageKit, deleteFromImageKit } from "../Configs/imageKit.js";

// ==================== GET PUBLIC EVENTS ====================
export const getPublicEvents = async (req, res) => {
    try {
        const [header] = await pool.query("SELECT * FROM events_header WHERE id = 1");
        const [gallery] = await pool.query(
            "SELECT * FROM events_gallery WHERE is_active = TRUE ORDER BY display_order ASC"
        );

        res.json({
            success: true,
            data: {
                header: header.length > 0 ? {
                    title: header[0].title,
                    description: header[0].description,
                } : {
                    title: "Moments That Define Us",
                    description: "From joyful celebrations to proud achievements, every moment at Jai Hind Auto Tech Industries reflects our vibrant culture, teamwork, and shared success.",
                },
                gallery: gallery.map(img => ({
                    id: img.id,
                    src: img.image_url,
                    caption: img.caption,
                })),
            },
        });
    } catch (error) {
        console.error("Error fetching public events:", error);
        res.status(500).json({ success: false, message: "Failed to fetch events data" });
    }
};

// ==================== GET ALL EVENTS (Admin) ====================
export const getEvents = async (req, res) => {
    try {
        const [header] = await pool.query("SELECT * FROM events_header WHERE id = 1");
        const [gallery] = await pool.query("SELECT * FROM events_gallery ORDER BY display_order ASC");

        res.json({
            success: true,
            data: {
                header: header.length > 0 ? {
                    title: header[0].title,
                    description: header[0].description,
                } : {
                    title: "Moments That Define Us",
                    description: "",
                },
                gallery: gallery.map(img => ({
                    id: img.id,
                    imageUrl: img.image_url,
                    imageFileId: img.image_file_id || "",
                    caption: img.caption,
                    isActive: img.is_active,
                })),
            },
        });
    } catch (error) {
        console.error("Error fetching events:", error);
        res.status(500).json({ success: false, message: "Failed to fetch events data" });
    }
};

// ==================== UPDATE EVENTS HEADER ====================
export const updateEventsHeader = async (req, res) => {
    try {
        const { title, description } = req.body;

        if (!title || !description) {
            return res.status(400).json({ success: false, message: "Title and description are required" });
        }

        const [existing] = await pool.query("SELECT * FROM events_header WHERE id = 1");

        if (existing.length > 0) {
            await pool.query(
                "UPDATE events_header SET title = ?, description = ?, updated_at = NOW() WHERE id = 1",
                [title, description]
            );
        } else {
            await pool.query(
                "INSERT INTO events_header (id, title, description) VALUES (1, ?, ?)",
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

// ==================== ADD EVENT IMAGE ====================
export const addEventImage = async (req, res) => {
    try {
        const { caption } = req.body;

        if (!req.file) {
            return res.status(400).json({ success: false, message: "Image is required" });
        }

        if (!caption) {
            return res.status(400).json({ success: false, message: "Caption is required" });
        }

        const [count] = await pool.query("SELECT COUNT(*) as count FROM events_gallery");
        if (count[0].count >= 100) {
            return res.status(400).json({ success: false, message: "Maximum 100 images allowed" });
        }

        // Upload image
        const uploadResult = await uploadToImageKit(req.file, "Events");
        const imageUrl = uploadResult.url;
        const imageFileId = uploadResult.fileId;

        // Get max order
        const [maxOrder] = await pool.query("SELECT MAX(display_order) as maxOrder FROM events_gallery");
        const displayOrder = (maxOrder[0].maxOrder || 0) + 1;

        const [result] = await pool.query(
            `INSERT INTO events_gallery (image_url, image_file_id, caption, display_order) 
             VALUES (?, ?, ?, ?)`,
            [imageUrl, imageFileId, caption.trim(), displayOrder]
        );

        res.status(201).json({
            success: true,
            message: "Image added successfully",
            data: {
                id: result.insertId,
                imageUrl,
                imageFileId,
                caption: caption.trim(),
                isActive: true,
            },
        });
    } catch (error) {
        console.error("Error adding image:", error);
        res.status(500).json({ success: false, message: "Failed to add image" });
    }
};

// ==================== UPDATE EVENT IMAGE ====================
export const updateEventImage = async (req, res) => {
    try {
        const { id } = req.params;
        const { caption } = req.body;

        if (!caption) {
            return res.status(400).json({ success: false, message: "Caption is required" });
        }

        const [existing] = await pool.query("SELECT * FROM events_gallery WHERE id = ?", [id]);
        if (existing.length === 0) {
            return res.status(404).json({ success: false, message: "Image not found" });
        }

        let imageUrl = existing[0].image_url;
        let imageFileId = existing[0].image_file_id;

        // Handle new image upload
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
            const uploadResult = await uploadToImageKit(req.file, "Events");
            imageUrl = uploadResult.url;
            imageFileId = uploadResult.fileId;
        }

        await pool.query(
            `UPDATE events_gallery 
             SET image_url = ?, image_file_id = ?, caption = ?, updated_at = NOW() 
             WHERE id = ?`,
            [imageUrl, imageFileId, caption.trim(), id]
        );

        res.json({
            success: true,
            message: "Image updated successfully",
            data: {
                id: parseInt(id),
                imageUrl,
                imageFileId,
                caption: caption.trim(),
                isActive: existing[0].is_active,
            },
        });
    } catch (error) {
        console.error("Error updating image:", error);
        res.status(500).json({ success: false, message: "Failed to update image" });
    }
};

// ==================== DELETE EVENT IMAGE ====================
export const deleteEventImage = async (req, res) => {
    try {
        const { id } = req.params;

        const [existing] = await pool.query("SELECT * FROM events_gallery WHERE id = ?", [id]);
        if (existing.length === 0) {
            return res.status(404).json({ success: false, message: "Image not found" });
        }

        // Delete from ImageKit
        if (existing[0].image_file_id) {
            try {
                await deleteFromImageKit(existing[0].image_file_id);
            } catch (err) {
                console.log("Failed to delete image from ImageKit:", err);
            }
        }

        await pool.query("DELETE FROM events_gallery WHERE id = ?", [id]);

        res.json({ success: true, message: "Image deleted successfully" });
    } catch (error) {
        console.error("Error deleting image:", error);
        res.status(500).json({ success: false, message: "Failed to delete image" });
    }
};

// ==================== BULK UPLOAD EVENT IMAGES ====================
export const bulkUploadEventImages = async (req, res) => {
    try {
        const { captions } = req.body;

        if (!req.files || req.files.length === 0) {
            return res.status(400).json({ success: false, message: "At least one image is required" });
        }

        // Parse captions (sent as JSON string or array)
        let captionsArray = [];
        if (captions) {
            try {
                captionsArray = typeof captions === "string" ? JSON.parse(captions) : captions;
            } catch {
                captionsArray = Array(req.files.length).fill("Event");
            }
        } else {
            captionsArray = Array(req.files.length).fill("Event");
        }

        const [count] = await pool.query("SELECT COUNT(*) as count FROM events_gallery");
        const remaining = 100 - count[0].count;

        if (req.files.length > remaining) {
            return res.status(400).json({
                success: false,
                message: `Only ${remaining} more images can be added (max 100)`
            });
        }

        // Get max order
        const [maxOrder] = await pool.query("SELECT MAX(display_order) as maxOrder FROM events_gallery");
        let displayOrder = (maxOrder[0].maxOrder || 0) + 1;

        const uploadedImages = [];

        for (let i = 0; i < req.files.length; i++) {
            const file = req.files[i];
            const caption = captionsArray[i] || `Event ${displayOrder}`;

            try {
                const uploadResult = await uploadToImageKit(file, "Events");

                const [result] = await pool.query(
                    `INSERT INTO events_gallery (image_url, image_file_id, caption, display_order) 
                     VALUES (?, ?, ?, ?)`,
                    [uploadResult.url, uploadResult.fileId, caption.trim(), displayOrder]
                );

                uploadedImages.push({
                    id: result.insertId,
                    imageUrl: uploadResult.url,
                    imageFileId: uploadResult.fileId,
                    caption: caption.trim(),
                    isActive: true,
                });

                displayOrder++;
            } catch (uploadErr) {
                console.log(`Failed to upload image ${i + 1}:`, uploadErr);
            }
        }

        res.status(201).json({
            success: true,
            message: `${uploadedImages.length} images uploaded successfully`,
            data: uploadedImages,
        });
    } catch (error) {
        console.error("Error bulk uploading images:", error);
        res.status(500).json({ success: false, message: "Failed to upload images" });
    }
};