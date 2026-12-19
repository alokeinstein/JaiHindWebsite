import { pool } from "../DB/DB.js";
import { uploadToImageKit, deleteFromImageKit } from "../Configs/imageKit.js";

// ==================== GET PUBLIC OUR STORY ====================
export const getPublicOurStory = async (req, res) => {
    try {
        const [header] = await pool.query("SELECT * FROM our_story_header WHERE id = 1");
        const [foundingMember] = await pool.query("SELECT * FROM founding_member WHERE id = 1");
        const [managementTeam] = await pool.query("SELECT * FROM management_team WHERE id = 1");
        const [visionMissionValues] = await pool.query("SELECT * FROM vision_mission_values ORDER BY display_order ASC");
        const [coreValues] = await pool.query("SELECT * FROM core_values ORDER BY display_order ASC");
        const [corePurpose] = await pool.query("SELECT * FROM core_purpose ORDER BY display_order ASC");
        const [futurePlans] = await pool.query("SELECT * FROM future_plans WHERE is_active = TRUE ORDER BY display_order ASC");
        const [timeline] = await pool.query("SELECT * FROM timeline_milestones WHERE is_active = TRUE ORDER BY display_order ASC");

        res.json({
            success: true,
            data: {
                header: header.length > 0 ? {
                    title: header[0].title,
                    description: header[0].description,
                } : null,
                foundingMember: foundingMember.length > 0 ? {
                    title: foundingMember[0].title,
                    description: foundingMember[0].description,
                    imageUrl: foundingMember[0].image_url || "",
                } : null,
                managementTeam: managementTeam.length > 0 ? {
                    title: managementTeam[0].title,
                    subtitle: managementTeam[0].subtitle || "",
                    description: managementTeam[0].description,
                    imageUrl: managementTeam[0].image_url || "",
                } : null,
                visionMissionValues: visionMissionValues.map(v => ({
                    id: v.id,
                    title: v.title,
                    description: v.description,
                })),
                coreValues: coreValues.map(c => ({ id: c.id, text: c.text })),
                corePurpose: corePurpose.map(c => ({ id: c.id, text: c.text })),
                futurePlans: futurePlans.map(f => ({
                    id: f.id,
                    label: f.label,
                    text: f.text,
                    gifUrl: f.gif_url || "",
                })),
                timeline: timeline.map(t => ({
                    id: t.id,
                    year: t.year,
                    text: t.text,
                })),
            },
        });
    } catch (error) {
        console.error("Error fetching public our story:", error);
        res.status(500).json({ success: false, message: "Failed to fetch our story data" });
    }
};

// ==================== GET ALL OUR STORY (Admin) ====================
export const getOurStory = async (req, res) => {
    try {
        const [header] = await pool.query("SELECT * FROM our_story_header WHERE id = 1");
        const [foundingMember] = await pool.query("SELECT * FROM founding_member WHERE id = 1");
        const [managementTeam] = await pool.query("SELECT * FROM management_team WHERE id = 1");
        const [visionMissionValues] = await pool.query("SELECT * FROM vision_mission_values ORDER BY display_order ASC");
        const [coreValues] = await pool.query("SELECT * FROM core_values ORDER BY display_order ASC");
        const [corePurpose] = await pool.query("SELECT * FROM core_purpose ORDER BY display_order ASC");
        const [futurePlans] = await pool.query("SELECT * FROM future_plans ORDER BY display_order ASC");
        const [timeline] = await pool.query("SELECT * FROM timeline_milestones ORDER BY display_order ASC");

        res.json({
            success: true,
            data: {
                header: header.length > 0 ? {
                    title: header[0].title,
                    description: header[0].description,
                } : { title: "Our Story", description: "" },
                foundingMember: foundingMember.length > 0 ? {
                    title: foundingMember[0].title,
                    description: foundingMember[0].description,
                    imageUrl: foundingMember[0].image_url || "",
                    imageFileId: foundingMember[0].image_file_id || "",
                } : { title: "Our Founding Member", description: "", imageUrl: "", imageFileId: "" },
                managementTeam: managementTeam.length > 0 ? {
                    title: managementTeam[0].title,
                    subtitle: managementTeam[0].subtitle || "",
                    description: managementTeam[0].description,
                    imageUrl: managementTeam[0].image_url || "",
                    imageFileId: managementTeam[0].image_file_id || "",
                } : { title: "Management Team", subtitle: "", description: "", imageUrl: "", imageFileId: "" },
                visionMissionValues: visionMissionValues.map(v => ({
                    id: v.id,
                    title: v.title,
                    description: v.description,
                })),
                coreValues: coreValues.map(c => ({ id: c.id, text: c.text })),
                corePurpose: corePurpose.map(c => ({ id: c.id, text: c.text })),
                futurePlans: futurePlans.map(f => ({
                    id: f.id,
                    label: f.label,
                    text: f.text,
                    gifUrl: f.gif_url || "",
                    gifFileId: f.gif_file_id || "",
                    isActive: f.is_active,
                })),
                timeline: timeline.map(t => ({
                    id: t.id,
                    year: t.year,
                    text: t.text,
                    isActive: t.is_active,
                })),
            },
        });
    } catch (error) {
        console.error("Error fetching our story:", error);
        res.status(500).json({ success: false, message: "Failed to fetch our story data" });
    }
};

// ==================== UPDATE HEADER ====================
export const updateOurStoryHeader = async (req, res) => {
    try {
        const { title, description } = req.body;
        if (!title || !description) {
            return res.status(400).json({ success: false, message: "Title and description are required" });
        }

        const [existing] = await pool.query("SELECT * FROM our_story_header WHERE id = 1");
        if (existing.length > 0) {
            await pool.query("UPDATE our_story_header SET title = ?, description = ?, updated_at = NOW() WHERE id = 1", [title, description]);
        } else {
            await pool.query("INSERT INTO our_story_header (id, title, description) VALUES (1, ?, ?)", [title, description]);
        }

        res.json({ success: true, message: "Header updated successfully", data: { title, description } });
    } catch (error) {
        console.error("Error updating header:", error);
        res.status(500).json({ success: false, message: "Failed to update header" });
    }
};

// ==================== UPDATE FOUNDING MEMBER ====================
export const updateFoundingMember = async (req, res) => {
    try {
        const { title, description } = req.body;
        if (!title || !description) {
            return res.status(400).json({ success: false, message: "Title and description are required" });
        }

        const [existing] = await pool.query("SELECT * FROM founding_member WHERE id = 1");
        let imageUrl = existing.length > 0 ? existing[0].image_url : "";
        let imageFileId = existing.length > 0 ? existing[0].image_file_id : "";

        if (req.file) {
            if (imageFileId) {
                try { await deleteFromImageKit(imageFileId); } catch (err) { console.log("Delete error:", err); }
            }
            const uploadResult = await uploadToImageKit(req.file, "OurStory");
            imageUrl = uploadResult.url;
            imageFileId = uploadResult.fileId;
        }

        if (existing.length > 0) {
            await pool.query("UPDATE founding_member SET title = ?, description = ?, image_url = ?, image_file_id = ?, updated_at = NOW() WHERE id = 1", [title, description, imageUrl, imageFileId]);
        } else {
            await pool.query("INSERT INTO founding_member (id, title, description, image_url, image_file_id) VALUES (1, ?, ?, ?, ?)", [title, description, imageUrl, imageFileId]);
        }

        res.json({ success: true, message: "Founding member updated successfully", data: { title, description, imageUrl, imageFileId } });
    } catch (error) {
        console.error("Error updating founding member:", error);
        res.status(500).json({ success: false, message: "Failed to update founding member" });
    }
};

// ==================== UPDATE MANAGEMENT TEAM ====================
export const updateManagementTeam = async (req, res) => {
    try {
        const { title, subtitle, description } = req.body;
        if (!title || !description) {
            return res.status(400).json({ success: false, message: "Title and description are required" });
        }

        const [existing] = await pool.query("SELECT * FROM management_team WHERE id = 1");
        let imageUrl = existing.length > 0 ? existing[0].image_url : "";
        let imageFileId = existing.length > 0 ? existing[0].image_file_id : "";

        if (req.file) {
            if (imageFileId) {
                try { await deleteFromImageKit(imageFileId); } catch (err) { console.log("Delete error:", err); }
            }
            const uploadResult = await uploadToImageKit(req.file, "OurStory");
            imageUrl = uploadResult.url;
            imageFileId = uploadResult.fileId;
        }

        if (existing.length > 0) {
            await pool.query("UPDATE management_team SET title = ?, subtitle = ?, description = ?, image_url = ?, image_file_id = ?, updated_at = NOW() WHERE id = 1", [title, subtitle || "", description, imageUrl, imageFileId]);
        } else {
            await pool.query("INSERT INTO management_team (id, title, subtitle, description, image_url, image_file_id) VALUES (1, ?, ?, ?, ?, ?)", [title, subtitle || "", description, imageUrl, imageFileId]);
        }

        res.json({ success: true, message: "Management team updated successfully", data: { title, subtitle: subtitle || "", description, imageUrl, imageFileId } });
    } catch (error) {
        console.error("Error updating management team:", error);
        res.status(500).json({ success: false, message: "Failed to update management team" });
    }
};

// ==================== UPDATE VISION/MISSION/VALUES ====================
export const updateVisionMissionValue = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description } = req.body;
        if (!title || !description) {
            return res.status(400).json({ success: false, message: "Title and description are required" });
        }

        const [existing] = await pool.query("SELECT * FROM vision_mission_values WHERE id = ?", [id]);
        if (existing.length === 0) {
            return res.status(404).json({ success: false, message: "Item not found" });
        }

        await pool.query("UPDATE vision_mission_values SET title = ?, description = ?, updated_at = NOW() WHERE id = ?", [title, description, id]);
        res.json({ success: true, message: "Updated successfully", data: { id: parseInt(id), title, description } });
    } catch (error) {
        console.error("Error updating vision/mission/values:", error);
        res.status(500).json({ success: false, message: "Failed to update" });
    }
};

// ==================== CORE VALUES CRUD ====================
export const addCoreValue = async (req, res) => {
    try {
        const { text } = req.body;
        if (!text) return res.status(400).json({ success: false, message: "Text is required" });

        const [maxOrder] = await pool.query("SELECT MAX(display_order) as maxOrder FROM core_values");
        const displayOrder = (maxOrder[0].maxOrder || 0) + 1;

        const [result] = await pool.query("INSERT INTO core_values (text, display_order) VALUES (?, ?)", [text.trim(), displayOrder]);
        res.status(201).json({ success: true, message: "Core value added", data: { id: result.insertId, text: text.trim() } });
    } catch (error) {
        console.error("Error adding core value:", error);
        res.status(500).json({ success: false, message: "Failed to add core value" });
    }
};

export const updateCoreValue = async (req, res) => {
    try {
        const { id } = req.params;
        const { text } = req.body;
        if (!text) return res.status(400).json({ success: false, message: "Text is required" });

        const [existing] = await pool.query("SELECT * FROM core_values WHERE id = ?", [id]);
        if (existing.length === 0) return res.status(404).json({ success: false, message: "Not found" });

        await pool.query("UPDATE core_values SET text = ?, updated_at = NOW() WHERE id = ?", [text.trim(), id]);
        res.json({ success: true, message: "Core value updated", data: { id: parseInt(id), text: text.trim() } });
    } catch (error) {
        console.error("Error updating core value:", error);
        res.status(500).json({ success: false, message: "Failed to update core value" });
    }
};

export const deleteCoreValue = async (req, res) => {
    try {
        const { id } = req.params;
        const [existing] = await pool.query("SELECT * FROM core_values WHERE id = ?", [id]);
        if (existing.length === 0) return res.status(404).json({ success: false, message: "Not found" });

        await pool.query("DELETE FROM core_values WHERE id = ?", [id]);
        res.json({ success: true, message: "Core value deleted" });
    } catch (error) {
        console.error("Error deleting core value:", error);
        res.status(500).json({ success: false, message: "Failed to delete core value" });
    }
};

// ==================== CORE PURPOSE CRUD ====================
export const addCorePurpose = async (req, res) => {
    try {
        const { text } = req.body;
        if (!text) return res.status(400).json({ success: false, message: "Text is required" });

        const [maxOrder] = await pool.query("SELECT MAX(display_order) as maxOrder FROM core_purpose");
        const displayOrder = (maxOrder[0].maxOrder || 0) + 1;

        const [result] = await pool.query("INSERT INTO core_purpose (text, display_order) VALUES (?, ?)", [text.trim(), displayOrder]);
        res.status(201).json({ success: true, message: "Core purpose added", data: { id: result.insertId, text: text.trim() } });
    } catch (error) {
        console.error("Error adding core purpose:", error);
        res.status(500).json({ success: false, message: "Failed to add core purpose" });
    }
};

export const updateCorePurpose = async (req, res) => {
    try {
        const { id } = req.params;
        const { text } = req.body;
        if (!text) return res.status(400).json({ success: false, message: "Text is required" });

        const [existing] = await pool.query("SELECT * FROM core_purpose WHERE id = ?", [id]);
        if (existing.length === 0) return res.status(404).json({ success: false, message: "Not found" });

        await pool.query("UPDATE core_purpose SET text = ?, updated_at = NOW() WHERE id = ?", [text.trim(), id]);
        res.json({ success: true, message: "Core purpose updated", data: { id: parseInt(id), text: text.trim() } });
    } catch (error) {
        console.error("Error updating core purpose:", error);
        res.status(500).json({ success: false, message: "Failed to update core purpose" });
    }
};

export const deleteCorePurpose = async (req, res) => {
    try {
        const { id } = req.params;
        const [existing] = await pool.query("SELECT * FROM core_purpose WHERE id = ?", [id]);
        if (existing.length === 0) return res.status(404).json({ success: false, message: "Not found" });

        await pool.query("DELETE FROM core_purpose WHERE id = ?", [id]);
        res.json({ success: true, message: "Core purpose deleted" });
    } catch (error) {
        console.error("Error deleting core purpose:", error);
        res.status(500).json({ success: false, message: "Failed to delete core purpose" });
    }
};

// ==================== FUTURE PLANS CRUD ====================
export const addFuturePlan = async (req, res) => {
    try {
        const { label, text } = req.body;
        if (!label || !text) return res.status(400).json({ success: false, message: "Label and text are required" });

        const [count] = await pool.query("SELECT COUNT(*) as count FROM future_plans");
        if (count[0].count >= 12) return res.status(400).json({ success: false, message: "Maximum 12 future plans allowed" });

        let gifUrl = "", gifFileId = "";
        if (req.file) {
            const uploadResult = await uploadToImageKit(req.file, "OurStory/GIFS");
            gifUrl = uploadResult.url;
            gifFileId = uploadResult.fileId;
        }

        const [maxOrder] = await pool.query("SELECT MAX(display_order) as maxOrder FROM future_plans");
        const displayOrder = (maxOrder[0].maxOrder || 0) + 1;

        const [result] = await pool.query("INSERT INTO future_plans (label, text, gif_url, gif_file_id, display_order) VALUES (?, ?, ?, ?, ?)", [label.trim(), text.trim(), gifUrl, gifFileId, displayOrder]);
        res.status(201).json({ success: true, message: "Future plan added", data: { id: result.insertId, label: label.trim(), text: text.trim(), gifUrl, gifFileId, isActive: true } });
    } catch (error) {
        console.error("Error adding future plan:", error);
        res.status(500).json({ success: false, message: "Failed to add future plan" });
    }
};

export const updateFuturePlan = async (req, res) => {
    try {
        const { id } = req.params;
        const { label, text } = req.body;
        if (!label || !text) return res.status(400).json({ success: false, message: "Label and text are required" });

        const [existing] = await pool.query("SELECT * FROM future_plans WHERE id = ?", [id]);
        if (existing.length === 0) return res.status(404).json({ success: false, message: "Not found" });

        let gifUrl = existing[0].gif_url;
        let gifFileId = existing[0].gif_file_id;

        if (req.file) {
            if (gifFileId) {
                try { await deleteFromImageKit(gifFileId); } catch (err) { console.log("Delete error:", err); }
            }
            const uploadResult = await uploadToImageKit(req.file, "OurStory/GIFS");
            gifUrl = uploadResult.url;
            gifFileId = uploadResult.fileId;
        }

        await pool.query("UPDATE future_plans SET label = ?, text = ?, gif_url = ?, gif_file_id = ?, updated_at = NOW() WHERE id = ?", [label.trim(), text.trim(), gifUrl, gifFileId, id]);
        res.json({ success: true, message: "Future plan updated", data: { id: parseInt(id), label: label.trim(), text: text.trim(), gifUrl, gifFileId, isActive: existing[0].is_active } });
    } catch (error) {
        console.error("Error updating future plan:", error);
        res.status(500).json({ success: false, message: "Failed to update future plan" });
    }
};

export const deleteFuturePlan = async (req, res) => {
    try {
        const { id } = req.params;
        const [existing] = await pool.query("SELECT * FROM future_plans WHERE id = ?", [id]);
        if (existing.length === 0) return res.status(404).json({ success: false, message: "Not found" });

        if (existing[0].gif_file_id) {
            try { await deleteFromImageKit(existing[0].gif_file_id); } catch (err) { console.log("Delete error:", err); }
        }

        await pool.query("DELETE FROM future_plans WHERE id = ?", [id]);
        res.json({ success: true, message: "Future plan deleted" });
    } catch (error) {
        console.error("Error deleting future plan:", error);
        res.status(500).json({ success: false, message: "Failed to delete future plan" });
    }
};

// ==================== TIMELINE MILESTONES CRUD ====================
export const addTimelineMilestone = async (req, res) => {
    try {
        const { year, text } = req.body;
        if (!year || !text) return res.status(400).json({ success: false, message: "Year and text are required" });

        const [count] = await pool.query("SELECT COUNT(*) as count FROM timeline_milestones");
        if (count[0].count >= 30) return res.status(400).json({ success: false, message: "Maximum 30 milestones allowed" });

        const [maxOrder] = await pool.query("SELECT MAX(display_order) as maxOrder FROM timeline_milestones");
        const displayOrder = (maxOrder[0].maxOrder || 0) + 1;

        const [result] = await pool.query("INSERT INTO timeline_milestones (year, text, display_order) VALUES (?, ?, ?)", [year.trim(), text.trim(), displayOrder]);
        res.status(201).json({ success: true, message: "Milestone added", data: { id: result.insertId, year: year.trim(), text: text.trim(), isActive: true } });
    } catch (error) {
        console.error("Error adding milestone:", error);
        res.status(500).json({ success: false, message: "Failed to add milestone" });
    }
};

export const updateTimelineMilestone = async (req, res) => {
    try {
        const { id } = req.params;
        const { year, text } = req.body;
        if (!year || !text) return res.status(400).json({ success: false, message: "Year and text are required" });

        const [existing] = await pool.query("SELECT * FROM timeline_milestones WHERE id = ?", [id]);
        if (existing.length === 0) return res.status(404).json({ success: false, message: "Not found" });

        await pool.query("UPDATE timeline_milestones SET year = ?, text = ?, updated_at = NOW() WHERE id = ?", [year.trim(), text.trim(), id]);
        res.json({ success: true, message: "Milestone updated", data: { id: parseInt(id), year: year.trim(), text: text.trim(), isActive: existing[0].is_active } });
    } catch (error) {
        console.error("Error updating milestone:", error);
        res.status(500).json({ success: false, message: "Failed to update milestone" });
    }
};

export const deleteTimelineMilestone = async (req, res) => {
    try {
        const { id } = req.params;
        const [existing] = await pool.query("SELECT * FROM timeline_milestones WHERE id = ?", [id]);
        if (existing.length === 0) return res.status(404).json({ success: false, message: "Not found" });

        await pool.query("DELETE FROM timeline_milestones WHERE id = ?", [id]);
        res.json({ success: true, message: "Milestone deleted" });
    } catch (error) {
        console.error("Error deleting milestone:", error);
        res.status(500).json({ success: false, message: "Failed to delete milestone" });
    }
};