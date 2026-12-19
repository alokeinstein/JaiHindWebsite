import { pool } from "../DB/DB.js";
import { uploadToImageKit, deleteFromImageKit } from "../Configs/imageKit.js";

// ==================== GET PUBLIC CAREERS DATA (For Website) ====================
export const getPublicCareers = async (req, res) => {
    try {
        // Get Life Section
        const [lifeSection] = await pool.query("SELECT * FROM careers_life_section WHERE id = 1");

        // Get Info Section
        const [infoSection] = await pool.query("SELECT * FROM careers_info_section WHERE id = 1");

        // Get Active Job Openings Only
        const [openings] = await pool.query(
            "SELECT * FROM job_openings WHERE is_active = TRUE ORDER BY display_order ASC"
        );

        res.json({
            success: true,
            data: {
                lifeSection: lifeSection.length > 0 ? {
                    title: lifeSection[0].title,
                    paragraphOne: lifeSection[0].paragraph_one,
                    paragraphTwo: lifeSection[0].paragraph_two || "",
                    imageUrl: lifeSection[0].image_url || "",
                } : null,
                infoSection: infoSection.length > 0 ? {
                    title: infoSection[0].title,
                    paragraphOne: infoSection[0].paragraph_one,
                    paragraphTwo: infoSection[0].paragraph_two || "",
                    hrEmail: infoSection[0].hr_email || "hr@jaihindautotech.com",
                } : null,
                openings: openings.map(o => ({
                    id: o.id,
                    title: o.title,
                    department: o.department,
                    location: o.location,
                    experience: o.experience,
                })),
            },
        });
    } catch (error) {
        console.error("Error fetching public careers data:", error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch careers data",
        });
    }
};

// ==================== GET ALL CAREERS DATA (Admin) ====================
export const getCareers = async (req, res) => {
    try {
        // Get Life Section
        const [lifeSection] = await pool.query("SELECT * FROM careers_life_section WHERE id = 1");

        // Get Info Section
        const [infoSection] = await pool.query("SELECT * FROM careers_info_section WHERE id = 1");

        // Get All Job Openings
        const [openings] = await pool.query(
            "SELECT * FROM job_openings ORDER BY display_order ASC"
        );

        res.json({
            success: true,
            data: {
                lifeSection: lifeSection.length > 0 ? {
                    title: lifeSection[0].title,
                    paragraphOne: lifeSection[0].paragraph_one,
                    paragraphTwo: lifeSection[0].paragraph_two || "",
                    imageUrl: lifeSection[0].image_url || "",
                    imageFileId: lifeSection[0].image_file_id || "",
                } : {
                    title: "Life @ Jai Hind Auto Tech Industries",
                    paragraphOne: "",
                    paragraphTwo: "",
                    imageUrl: "",
                    imageFileId: "",
                },
                infoSection: infoSection.length > 0 ? {
                    title: infoSection[0].title,
                    paragraphOne: infoSection[0].paragraph_one,
                    paragraphTwo: infoSection[0].paragraph_two || "",
                    hrEmail: infoSection[0].hr_email || "hr@jaihindautotech.com",
                } : {
                    title: "Careers at Jai Hind Auto Tech Industries",
                    paragraphOne: "",
                    paragraphTwo: "",
                    hrEmail: "hr@jaihindautotech.com",
                },
                openings: openings.map(o => ({
                    id: o.id,
                    title: o.title,
                    department: o.department,
                    location: o.location,
                    experience: o.experience,
                    description: o.description || "",
                })),
            },
        });
    } catch (error) {
        console.error("Error fetching careers data:", error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch careers data",
        });
    }
};

// ==================== UPDATE LIFE SECTION ====================
export const updateLifeSection = async (req, res) => {
    try {
        const { title, paragraphOne, paragraphTwo } = req.body;

        if (!title || !paragraphOne) {
            return res.status(400).json({
                success: false,
                message: "Title and first paragraph are required",
            });
        }

        // Get existing data
        const [existing] = await pool.query("SELECT * FROM careers_life_section WHERE id = 1");

        let imageUrl = existing.length > 0 ? existing[0].image_url : "";
        let imageFileId = existing.length > 0 ? existing[0].image_file_id : "";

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
            const uploadResult = await uploadToImageKit(req.file, "Careers");
            imageUrl = uploadResult.url;
            imageFileId = uploadResult.fileId;
        }

        // Update or insert
        if (existing.length > 0) {
            await pool.query(
                `UPDATE careers_life_section 
                 SET title = ?, paragraph_one = ?, paragraph_two = ?, image_url = ?, image_file_id = ?, updated_at = NOW() 
                 WHERE id = 1`,
                [title, paragraphOne, paragraphTwo || "", imageUrl, imageFileId]
            );
        } else {
            await pool.query(
                `INSERT INTO careers_life_section (id, title, paragraph_one, paragraph_two, image_url, image_file_id) 
                 VALUES (1, ?, ?, ?, ?, ?)`,
                [title, paragraphOne, paragraphTwo || "", imageUrl, imageFileId]
            );
        }

        res.json({
            success: true,
            message: "Life section updated successfully",
            data: {
                title,
                paragraphOne,
                paragraphTwo: paragraphTwo || "",
                imageUrl,
                imageFileId,
            },
        });
    } catch (error) {
        console.error("Error updating life section:", error);
        res.status(500).json({
            success: false,
            message: "Failed to update life section",
        });
    }
};

// ==================== UPDATE INFO SECTION ====================
export const updateInfoSection = async (req, res) => {
    try {
        const { title, paragraphOne, paragraphTwo, hrEmail } = req.body;

        if (!title || !paragraphOne) {
            return res.status(400).json({
                success: false,
                message: "Title and first paragraph are required",
            });
        }

        // Get existing data
        const [existing] = await pool.query("SELECT * FROM careers_info_section WHERE id = 1");

        // Update or insert
        if (existing.length > 0) {
            await pool.query(
                `UPDATE careers_info_section 
                 SET title = ?, paragraph_one = ?, paragraph_two = ?, hr_email = ?, updated_at = NOW() 
                 WHERE id = 1`,
                [title, paragraphOne, paragraphTwo || "", hrEmail || "hr@jaihindautotech.com"]
            );
        } else {
            await pool.query(
                `INSERT INTO careers_info_section (id, title, paragraph_one, paragraph_two, hr_email) 
                 VALUES (1, ?, ?, ?, ?)`,
                [title, paragraphOne, paragraphTwo || "", hrEmail || "hr@jaihindautotech.com"]
            );
        }

        res.json({
            success: true,
            message: "Info section updated successfully",
            data: {
                title,
                paragraphOne,
                paragraphTwo: paragraphTwo || "",
                hrEmail: hrEmail || "hr@jaihindautotech.com",
            },
        });
    } catch (error) {
        console.error("Error updating info section:", error);
        res.status(500).json({
            success: false,
            message: "Failed to update info section",
        });
    }
};

// ==================== ADD JOB OPENING ====================
export const addJobOpening = async (req, res) => {
    try {
        const { title, department, location, experience, description } = req.body;

        if (!title || !department || !location || !experience) {
            return res.status(400).json({
                success: false,
                message: "Title, department, location, and experience are required",
            });
        }

        // Check count (max 20)
        const [count] = await pool.query("SELECT COUNT(*) as count FROM job_openings");

        if (count[0].count >= 20) {
            return res.status(400).json({
                success: false,
                message: "Maximum 20 job openings allowed",
            });
        }

        // Get max order
        const [maxOrder] = await pool.query(
            "SELECT MAX(display_order) as maxOrder FROM job_openings"
        );

        const displayOrder = (maxOrder[0].maxOrder || 0) + 1;

        const [result] = await pool.query(
            `INSERT INTO job_openings (title, department, location, experience, description, display_order) 
             VALUES (?, ?, ?, ?, ?, ?)`,
            [title.trim(), department.trim(), location.trim(), experience.trim(), description || "", displayOrder]
        );

        res.status(201).json({
            success: true,
            message: "Job opening added successfully",
            data: {
                id: result.insertId,
                title: title.trim(),
                department: department.trim(),
                location: location.trim(),
                experience: experience.trim(),
                description: description || "",
            },
        });
    } catch (error) {
        console.error("Error adding job opening:", error);
        res.status(500).json({
            success: false,
            message: "Failed to add job opening",
        });
    }
};

// ==================== UPDATE JOB OPENING ====================
export const updateJobOpening = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, department, location, experience, description } = req.body;

        if (!title || !department || !location || !experience) {
            return res.status(400).json({
                success: false,
                message: "Title, department, location, and experience are required",
            });
        }

        // Verify exists
        const [existing] = await pool.query("SELECT * FROM job_openings WHERE id = ?", [id]);

        if (existing.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Job opening not found",
            });
        }

        await pool.query(
            `UPDATE job_openings 
             SET title = ?, department = ?, location = ?, experience = ?, description = ?, updated_at = NOW() 
             WHERE id = ?`,
            [title.trim(), department.trim(), location.trim(), experience.trim(), description || "", id]
        );

        res.json({
            success: true,
            message: "Job opening updated successfully",
            data: {
                id: parseInt(id),
                title: title.trim(),
                department: department.trim(),
                location: location.trim(),
                experience: experience.trim(),
                description: description || "",
            },
        });
    } catch (error) {
        console.error("Error updating job opening:", error);
        res.status(500).json({
            success: false,
            message: "Failed to update job opening",
        });
    }
};

// ==================== DELETE JOB OPENING ====================
export const deleteJobOpening = async (req, res) => {
    try {
        const { id } = req.params;

        // Verify exists
        const [existing] = await pool.query("SELECT * FROM job_openings WHERE id = ?", [id]);

        if (existing.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Job opening not found",
            });
        }

        await pool.query("DELETE FROM job_openings WHERE id = ?", [id]);

        res.json({
            success: true,
            message: "Job opening deleted successfully",
        });
    } catch (error) {
        console.error("Error deleting job opening:", error);
        res.status(500).json({
            success: false,
            message: "Failed to delete job opening",
        });
    }
};


// ==================== SUBMIT JOB APPLICATION ====================
export const submitJobApplication = async (req, res) => {
    try {
        const { jobId, jobTitle, name, email, message } = req.body;

        if (!jobId || !jobTitle || !name || !email) {
            return res.status(400).json({
                success: false,
                message: "Job ID, name, and email are required",
            });
        }

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Resume is required",
            });
        }

        // Upload resume to ImageKit under "Resumes" folder
        const uploadResult = await uploadToImageKit(req.file, "Resumes");

        // Save to DB
        await pool.query(
            `INSERT INTO job_applications (job_id, job_title, name, email, message, resume_url, resume_file_id) 
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                jobId,
                jobTitle,
                name.trim(),
                email.trim(),
                message || "",
                uploadResult.url,
                uploadResult.fileId,
            ]
        );

        res.status(201).json({
            success: true,
            message: "Application submitted successfully",
            data: { resumeUrl: uploadResult.url },
        });
    } catch (error) {
        console.error("Error submitting application:", error);
        res.status(500).json({
            success: false,
            message: "Failed to submit application",
        });
    }
};

// ==================== GET ALL APPLICATIONS (Admin) ====================
export const getJobApplications = async (req, res) => {
    try {
        const [applications] = await pool.query(
            "SELECT * FROM job_applications ORDER BY applied_at DESC"
        );

        res.json({
            success: true,
            data: applications.map(a => ({
                id: a.id,
                jobId: a.job_id,
                jobTitle: a.job_title,
                name: a.name,
                email: a.email,
                message: a.message,
                resumeUrl: a.resume_url,
                appliedAt: a.applied_at,
            })),
        });
    } catch (error) {
        console.error("Error fetching applications:", error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch applications",
        });
    }
};