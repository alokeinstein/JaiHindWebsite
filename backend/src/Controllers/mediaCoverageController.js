import { pool } from "../DB/DB.js";
import { uploadToImageKit, deleteFromImageKit } from "../Configs/imageKit.js";

// ==================== GET PUBLIC MEDIA COVERAGE DATA =========================================
export const getPublicMediaCoverage = async (req, res) => {
    try {
        // Get header
        const [headerRows] = await pool.query(
            "SELECT * FROM media_coverage_header WHERE id = 1"
        );

        // Get active entries only
        const [entryRows] = await pool.query(
            "SELECT * FROM media_entries WHERE is_active = TRUE ORDER BY display_order ASC"
        );

        // Get images for each entry
        const entriesWithImages = await Promise.all(
            entryRows.map(async (entry) => {
                const [images] = await pool.query(
                    "SELECT * FROM media_entry_images WHERE entry_id = ? ORDER BY display_order ASC",
                    [entry.id]
                );
                return {
                    id: entry.id,
                    month: entry.month,
                    description: entry.description,
                    images: images.map(img => img.image_url),
                };
            })
        );

        res.status(200).json({
            success: true,
            data: {
                header: headerRows.length > 0 ? {
                    title: headerRows[0].title,
                    subtitle: headerRows[0].subtitle,
                } : null,
                entries: entriesWithImages,
            },
        });
    } catch (error) {
        console.error("Get public media coverage error:", error);
        res.status(500).json({ success: false, message: "Failed to fetch media coverage data" });
    }
};

// ==================== GET ALL MEDIA COVERAGE DATA ====================
export const getMediaCoverage = async (req, res) => {
    try {
        // Get header
        const [headerRows] = await pool.query(
            "SELECT * FROM media_coverage_header WHERE id = 1"
        );

        // Get entries
        const [entryRows] = await pool.query(
            "SELECT * FROM media_entries WHERE is_active = TRUE ORDER BY display_order ASC"
        );

        // Get images for each entry
        const entriesWithImages = await Promise.all(
            entryRows.map(async (entry) => {
                const [images] = await pool.query(
                    "SELECT * FROM media_entry_images WHERE entry_id = ? ORDER BY display_order ASC",
                    [entry.id]
                );
                return {
                    id: entry.id,
                    month: entry.month,
                    description: entry.description,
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
            title: headerRows[0].title,
            subtitle: headerRows[0].subtitle,
        } : null;

        res.status(200).json({
            success: true,
            data: {
                header,
                entries: entriesWithImages,
            },
        });
    } catch (error) {
        console.error("Get media coverage error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// ==================== UPDATE HEADER ====================
export const updateMediaCoverageHeader = async (req, res) => {
    try {
        const { title, subtitle } = req.body;

        if (!title) {
            return res.status(400).json({ message: "Title is required" });
        }

        // Check if header exists
        const [existing] = await pool.query(
            "SELECT * FROM media_coverage_header WHERE id = 1"
        );

        if (existing.length > 0) {
            await pool.query(
                `UPDATE media_coverage_header SET title = ?, subtitle = ?, updated_at = NOW() WHERE id = 1`,
                [title, subtitle || ""]
            );
        } else {
            await pool.query(
                `INSERT INTO media_coverage_header (id, title, subtitle) VALUES (1, ?, ?)`,
                [title, subtitle || ""]
            );
        }

        res.status(200).json({
            success: true,
            message: "Header updated successfully",
            data: { title, subtitle: subtitle || "" },
        });
    } catch (error) {
        console.error("Update media coverage header error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// ==================== ADD MEDIA ENTRY ====================
export const addMediaEntry = async (req, res) => {
    try {
        const { month, description } = req.body;
        const files = req.files;

        if (!month || !description) {
            return res.status(400).json({ message: "Month and description are required" });
        }

        if (!files || files.length === 0) {
            return res.status(400).json({ message: "At least one image is required" });
        }

        // Check entry count (max 20)
        const [countResult] = await pool.query(
            "SELECT COUNT(*) as count FROM media_entries WHERE is_active = TRUE"
        );

        if (countResult[0].count >= 20) {
            return res.status(400).json({ message: "Maximum 20 media entries allowed" });
        }

        // Get min display order (newest first)
        const [minOrder] = await pool.query(
            "SELECT COALESCE(MIN(display_order), 1) - 1 as prevOrder FROM media_entries"
        );

        // Insert entry
        const [entryResult] = await pool.query(
            `INSERT INTO media_entries (month, description, display_order) VALUES (?, ?, ?)`,
            [month, description, minOrder[0].prevOrder]
        );

        const entryId = entryResult.insertId;

        // Upload images
        const uploadedImages = [];
        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            const uploadResult = await uploadToImageKit(file, "News");

            // if (uploadResult.success) {
            //                 const [imgResult] = await pool.query(
            //                     `INSERT INTO media_entry_images (entry_id, image_url, image_file_id, display_order) VALUES (?, ?, ?, ?)`,
            //                     [entryId, uploadResult.data.url, uploadResult.data.fileId, i + 1]
            //                 );

            //                 uploadedImages.push({
            //                     id: imgResult.insertId,
            //                     url: uploadResult.data.url,
            //                     fileId: uploadResult.data.fileId,
            //                 });
            //             }
            //console.log(uploadResult.success);

            if (uploadResult.url) {
                const [imgResult] = await pool.query(
                    `INSERT INTO media_entry_images (entry_id, image_url, image_file_id, display_order) VALUES (?, ?, ?, ?)`,
                    [entryId, uploadResult.url, uploadResult.fileId, i + 1]
                );
                uploadedImages.push({
                    id: imgResult.insertId,
                    url: uploadResult.url,
                    fileId: uploadResult.fileId,
                });
            }
        }

        res.status(201).json({
            success: true,
            message: "Media entry added successfully",
            data: {
                id: entryId,
                month,
                description,
                images: uploadedImages,
            },
        });
    } catch (error) {
        console.error("Add media entry error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// ==================== UPDATE MEDIA ENTRY ====================
export const updateMediaEntry = async (req, res) => {
    try {
        const { id } = req.params;
        const { month, description, keepImageIds, deleteImageIds } = req.body;
        const files = req.files;

        if (!month || !description) {
            return res.status(400).json({ message: "Month and description are required" });
        }

        // Get existing entry
        const [existing] = await pool.query(
            "SELECT * FROM media_entries WHERE id = ?",
            [id]
        );

        if (existing.length === 0) {
            return res.status(404).json({ message: "Entry not found" });
        }

        // Update entry
        await pool.query(
            `UPDATE media_entries SET month = ?, description = ?, updated_at = NOW() WHERE id = ?`,
            [month, description, id]
        );

        // Delete specified images
        if (deleteImageIds) {
            const idsToDelete = JSON.parse(deleteImageIds);
            for (const imageId of idsToDelete) {
                const [imgRow] = await pool.query(
                    "SELECT * FROM media_entry_images WHERE id = ?",
                    [imageId]
                );
                if (imgRow.length > 0 && imgRow[0].image_file_id) {
                    await deleteFromImageKit(imgRow[0].image_file_id);
                }
                await pool.query("DELETE FROM media_entry_images WHERE id = ?", [imageId]);
            }
        }

        // Get current max order for new images
        const [maxImgOrder] = await pool.query(
            "SELECT COALESCE(MAX(display_order), 0) as maxOrder FROM media_entry_images WHERE entry_id = ?",
            [id]
        );

        // Upload new images
        if (files && files.length > 0) {
            for (let i = 0; i < files.length; i++) {
                const file = files[i];
                const uploadResult = await uploadToImageKit(file, "News");

                // if (uploadResult.success) {
                //     await pool.query(
                //         `INSERT INTO media_entry_images (entry_id, image_url, image_file_id, display_order) VALUES (?, ?, ?, ?)`,
                //         [id, uploadResult.data.url, uploadResult.data.fileId, maxImgOrder[0].maxOrder + i + 1]
                //     );
                // }

                if (uploadResult.url) {
                    await pool.query(
                        `INSERT INTO media_entry_images (entry_id, image_url, image_file_id, display_order) VALUES (?, ?, ?, ?)`,
                        [id, uploadResult.url, uploadResult.fileId, maxImgOrder[0].maxOrder + i + 1]
                    );
                }
            }
        }

        // Get all current images
        const [allImages] = await pool.query(
            "SELECT * FROM media_entry_images WHERE entry_id = ? ORDER BY display_order ASC",
            [id]
        );

        res.status(200).json({
            success: true,
            message: "Entry updated successfully",
            data: {
                id: parseInt(id),
                month,
                description,
                images: allImages.map(img => ({
                    id: img.id,
                    url: img.image_url,
                    fileId: img.image_file_id,
                })),
            },
        });
    } catch (error) {
        console.error("Update media entry error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// ==================== DELETE MEDIA ENTRY ====================
export const deleteMediaEntry = async (req, res) => {
    try {
        const { id } = req.params;

        // Check entry count
        const [countResult] = await pool.query(
            "SELECT COUNT(*) as count FROM media_entries WHERE is_active = TRUE"
        );

        if (countResult[0].count <= 1) {
            return res.status(400).json({ message: "At least one media entry is required" });
        }

        // Get existing entry
        const [existing] = await pool.query(
            "SELECT * FROM media_entries WHERE id = ?",
            [id]
        );

        if (existing.length === 0) {
            return res.status(404).json({ message: "Entry not found" });
        }

        // Get and delete all images
        const [images] = await pool.query(
            "SELECT * FROM media_entry_images WHERE entry_id = ?",
            [id]
        );

        for (const img of images) {
            if (img.image_file_id) {
                await deleteFromImageKit(img.image_file_id);
            }
        }

        // Delete images from DB
        await pool.query("DELETE FROM media_entry_images WHERE entry_id = ?", [id]);

        // Delete entry
        await pool.query("DELETE FROM media_entries WHERE id = ?", [id]);

        res.status(200).json({
            success: true,
            message: "Entry deleted successfully",
        });
    } catch (error) {
        console.error("Delete media entry error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// ==================== REORDER MEDIA ENTRIES ====================
export const reorderMediaEntries = async (req, res) => {
    try {
        const { orderedIds } = req.body;

        if (!orderedIds || !Array.isArray(orderedIds)) {
            return res.status(400).json({ message: "Ordered IDs array is required" });
        }

        const updatePromises = orderedIds.map((id, index) =>
            pool.query(
                "UPDATE media_entries SET display_order = ? WHERE id = ?",
                [index + 1, id]
            )
        );

        await Promise.all(updatePromises);

        res.status(200).json({
            success: true,
            message: "Entries reordered successfully",
        });
    } catch (error) {
        console.error("Reorder media entries error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};