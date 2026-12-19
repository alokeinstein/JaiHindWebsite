import { pool } from "../DB/DB.js";

// ==================== SUBMIT CONTACT FORM ====================
export const submitContactForm = async (req, res) => {
    try {
        const { name, email, phone, message } = req.body;

        if (!name || !email || !phone || !message) {
            return res.status(400).json({
                success: false,
                message: "All fields are required",
            });
        }

        await pool.query(
            `INSERT INTO contact_submissions (name, email, phone, message) VALUES (?, ?, ?, ?)`,
            [name.trim(), email.trim(), phone.trim(), message.trim()]
        );

        res.status(201).json({
            success: true,
            message: "Contact form submitted successfully",
        });
    } catch (error) {
        console.error("Error submitting contact form:", error);
        res.status(500).json({
            success: false,
            message: "Failed to submit contact form",
        });
    }
};

// ==================== GET ALL SUBMISSIONS (Admin) ====================
export const getContactSubmissions = async (req, res) => {
    try {
        const [submissions] = await pool.query(
            "SELECT * FROM contact_submissions ORDER BY submitted_at DESC"
        );

        res.json({
            success: true,
            data: submissions.map(s => ({
                id: s.id,
                name: s.name,
                email: s.email,
                phone: s.phone,
                message: s.message,
                submittedAt: s.submitted_at,
            })),
        });
    } catch (error) {
        console.error("Error fetching contact submissions:", error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch contact submissions",
        });
    }
};

// ==================== DELETE SUBMISSION (Admin) ====================
export const deleteContactSubmission = async (req, res) => {
    try {
        const { id } = req.params;

        const [existing] = await pool.query(
            "SELECT * FROM contact_submissions WHERE id = ?", [id]
        );

        if (existing.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Submission not found",
            });
        }

        await pool.query("DELETE FROM contact_submissions WHERE id = ?", [id]);

        res.json({
            success: true,
            message: "Submission deleted successfully",
        });
    } catch (error) {
        console.error("Error deleting submission:", error);
        res.status(500).json({
            success: false,
            message: "Failed to delete submission",
        });
    }
};