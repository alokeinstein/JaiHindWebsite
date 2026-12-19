import { pool } from "../DB/DB.js";

// ==================== GET PUBLIC TESTIMONIALS DATA ======================================
export const getPublicTestimonials = async (req, res) => {
    try {
        // Get header
        const [headerRows] = await pool.query(
            "SELECT * FROM testimonials_header WHERE id = 1"
        );

        // Get active testimonials only
        const [testimonialRows] = await pool.query(
            "SELECT * FROM testimonials WHERE is_active = TRUE ORDER BY display_order ASC"
        );

        res.status(200).json({
            success: true,
            data: {
                header: headerRows.length > 0 ? {
                    title: headerRows[0].title,
                } : null,
                testimonials: testimonialRows.map(t => ({
                    id: t.id,
                    name: t.name,
                    text: t.text,
                })),
            },
        });
    } catch (error) {
        console.error("Get public testimonials error:", error);
        res.status(500).json({ success: false, message: "Failed to fetch testimonials data" });
    }
};

// ==================== GET ALL TESTIMONIALS DATA ====================
export const getTestimonials = async (req, res) => {
    try {
        // Get header
        const [headerRows] = await pool.query(
            "SELECT * FROM testimonials_header WHERE id = 1"
        );

        // Get testimonials
        const [testimonialRows] = await pool.query(
            "SELECT * FROM testimonials WHERE is_active = TRUE ORDER BY display_order ASC"
        );

        // Format header data
        const header = headerRows.length > 0 ? {
            title: headerRows[0].title,
        } : null;

        // Format testimonials data
        const testimonials = testimonialRows.map(t => ({
            id: t.id,
            name: t.name,
            designation: t.designation || "",
            text: t.text,
        }));

        res.status(200).json({
            success: true,
            data: {
                header,
                testimonials,
            },
        });
    } catch (error) {
        console.error("Get testimonials error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// ==================== UPDATE HEADER ====================
export const updateTestimonialsHeader = async (req, res) => {
    try {
        const { title } = req.body;

        if (!title) {
            return res.status(400).json({ message: "Title is required" });
        }

        // Check if header exists
        const [existing] = await pool.query(
            "SELECT * FROM testimonials_header WHERE id = 1"
        );

        if (existing.length > 0) {
            await pool.query(
                `UPDATE testimonials_header SET title = ?, updated_at = NOW() WHERE id = 1`,
                [title]
            );
        } else {
            await pool.query(
                `INSERT INTO testimonials_header (id, title) VALUES (1, ?)`,
                [title]
            );
        }

        res.status(200).json({
            success: true,
            message: "Header updated successfully",
            data: { title },
        });
    } catch (error) {
        console.error("Update testimonials header error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// ==================== ADD TESTIMONIAL ====================
export const addTestimonial = async (req, res) => {
    try {
        const { name, designation, text } = req.body;

        if (!name || !text) {
            return res.status(400).json({ message: "Name and testimonial text are required" });
        }

        // Check testimonial count (max 20)
        const [countResult] = await pool.query(
            "SELECT COUNT(*) as count FROM testimonials WHERE is_active = TRUE"
        );

        if (countResult[0].count >= 20) {
            return res.status(400).json({ message: "Maximum 20 testimonials allowed" });
        }

        // Get max display order
        const [maxOrder] = await pool.query(
            "SELECT COALESCE(MAX(display_order), 0) + 1 as nextOrder FROM testimonials"
        );

        // Insert testimonial
        const [result] = await pool.query(
            `INSERT INTO testimonials (name, designation, text, display_order) VALUES (?, ?, ?, ?)`,
            [name, designation || "", text, maxOrder[0].nextOrder]
        );

        res.status(201).json({
            success: true,
            message: "Testimonial added successfully",
            data: {
                id: result.insertId,
                name,
                designation: designation || "",
                text,
            },
        });
    } catch (error) {
        console.error("Add testimonial error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// ==================== UPDATE TESTIMONIAL ====================
export const updateTestimonial = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, designation, text } = req.body;

        if (!name || !text) {
            return res.status(400).json({ message: "Name and testimonial text are required" });
        }

        const [existing] = await pool.query(
            "SELECT * FROM testimonials WHERE id = ?",
            [id]
        );

        if (existing.length === 0) {
            return res.status(404).json({ message: "Testimonial not found" });
        }

        await pool.query(
            `UPDATE testimonials SET name = ?, designation = ?, text = ?, updated_at = NOW() WHERE id = ?`,
            [name, designation || "", text, id]
        );

        res.status(200).json({
            success: true,
            message: "Testimonial updated successfully",
            data: {
                id: parseInt(id),
                name,
                designation: designation || "",
                text,
            },
        });
    } catch (error) {
        console.error("Update testimonial error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// ==================== DELETE TESTIMONIAL ====================
export const deleteTestimonial = async (req, res) => {
    try {
        const { id } = req.params;

        // Check testimonial count
        const [countResult] = await pool.query(
            "SELECT COUNT(*) as count FROM testimonials WHERE is_active = TRUE"
        );

        if (countResult[0].count <= 1) {
            return res.status(400).json({ message: "At least one testimonial is required" });
        }

        const [existing] = await pool.query(
            "SELECT * FROM testimonials WHERE id = ?",
            [id]
        );

        if (existing.length === 0) {
            return res.status(404).json({ message: "Testimonial not found" });
        }

        await pool.query("DELETE FROM testimonials WHERE id = ?", [id]);

        res.status(200).json({
            success: true,
            message: "Testimonial deleted successfully",
        });
    } catch (error) {
        console.error("Delete testimonial error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// ==================== REORDER TESTIMONIALS ====================
export const reorderTestimonials = async (req, res) => {
    try {
        const { orderedIds } = req.body;

        if (!orderedIds || !Array.isArray(orderedIds)) {
            return res.status(400).json({ message: "Ordered IDs array is required" });
        }

        const updatePromises = orderedIds.map((id, index) =>
            pool.query(
                "UPDATE testimonials SET display_order = ? WHERE id = ?",
                [index + 1, id]
            )
        );

        await Promise.all(updatePromises);

        res.status(200).json({
            success: true,
            message: "Testimonials reordered successfully",
        });
    } catch (error) {
        console.error("Reorder testimonials error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};