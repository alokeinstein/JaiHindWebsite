import { pool } from "../DB/DB.js";
import { uploadToImageKit, deleteFromImageKit } from "../Configs/imageKit.js";


// ==================== GET PUBLIC OUR CULTURE DATA ====================================
export const getPublicOurCulture = async (req, res) => {
    try {
        const [rows] = await pool.query(
            "SELECT * FROM our_culture WHERE id = 1"
        );

        if (rows.length === 0) {
            return res.status(200).json({
                success: true,
                data: null,
            });
        }

        const culture = rows[0];

        res.status(200).json({
            success: true,
            data: {
                title: culture.title,
                companyName: culture.company_name,
                mainParagraph: culture.main_paragraph,
                secondaryParagraph: culture.secondary_paragraph,
                buttonText: culture.button_text,
                buttonLink: culture.button_link,
                image: culture.image_url,
            },
        });
    } catch (error) {
        console.error("Get public our culture error:", error);
        res.status(500).json({ success: false, message: "Failed to fetch our culture data" });
    }
};

// ==================== GET CULTURE DATA ====================
export const getOurCulture = async (req, res) => {
    try {
        const [rows] = await pool.query(
            "SELECT * FROM our_culture WHERE id = 1"
        );

        if (rows.length === 0) {
            return res.status(200).json({
                success: true,
                data: null,
            });
        }

        const culture = rows[0];

        res.status(200).json({
            success: true,
            data: {
                title: culture.title,
                companyName: culture.company_name,
                mainParagraph: culture.main_paragraph,
                secondaryParagraph: culture.secondary_paragraph,
                buttonText: culture.button_text,
                buttonLink: culture.button_link,
                image: culture.image_url,
                imageFileId: culture.image_file_id,
            },
        });
    } catch (error) {
        console.error("Get our culture error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// ==================== UPDATE CULTURE DATA ====================
export const updateOurCulture = async (req, res) => {
    try {
        const {
            title,
            companyName,
            mainParagraph,
            secondaryParagraph,
            buttonText,
            buttonLink,
        } = req.body;
        const file = req.file;

        if (!title || !mainParagraph) {
            return res.status(400).json({ message: "Title and main paragraph are required" });
        }

        // Get existing data
        const [existing] = await pool.query(
            "SELECT * FROM our_culture WHERE id = 1"
        );

        let imageUrl = existing.length > 0 ? existing[0].image_url : "";
        let imageFileId = existing.length > 0 ? existing[0].image_file_id : "";

        // Upload new image if provided
        if (file) {
            const uploadResult = await uploadToImageKit(file, "Culture");

            if (!uploadResult.success) {
                return res.status(500).json({ message: "Failed to upload image" });
            }

            // Delete old image
            if (imageFileId) {
                await deleteFromImageKit(imageFileId);
            }

            imageUrl = uploadResult.data.url;
            imageFileId = uploadResult.data.fileId;
        }

        if (existing.length > 0) {
            // Update
            await pool.query(
                `UPDATE our_culture 
                 SET title = ?, company_name = ?, main_paragraph = ?, secondary_paragraph = ?,
                     button_text = ?, button_link = ?, image_url = ?, image_file_id = ?, updated_at = NOW()
                 WHERE id = 1`,
                [
                    title,
                    companyName || "",
                    mainParagraph,
                    secondaryParagraph || "",
                    buttonText || "",
                    buttonLink || "",
                    imageUrl,
                    imageFileId,
                ]
            );
        } else {
            // Insert
            await pool.query(
                `INSERT INTO our_culture 
                 (id, title, company_name, main_paragraph, secondary_paragraph, button_text, button_link, image_url, image_file_id)
                 VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    title,
                    companyName || "",
                    mainParagraph,
                    secondaryParagraph || "",
                    buttonText || "",
                    buttonLink || "",
                    imageUrl,
                    imageFileId,
                ]
            );
        }

        res.status(200).json({
            success: true,
            message: "Culture section updated successfully",
            data: {
                title,
                companyName: companyName || "",
                mainParagraph,
                secondaryParagraph: secondaryParagraph || "",
                buttonText: buttonText || "",
                buttonLink: buttonLink || "",
                image: imageUrl,
                imageFileId,
            },
        });
    } catch (error) {
        console.error("Update our culture error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};