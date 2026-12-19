import { pool } from "../DB/DB.js";
import { uploadToImageKit, deleteFromImageKit } from "../Configs/imageKit.js";

// ==================== GET PUBLIC LEADERSHIP ====================
export const getPublicLeadership = async (req, res) => {
    try {
        const [header] = await pool.query("SELECT * FROM leadership_header WHERE id = 1");
        const [mainLeaders] = await pool.query(
            "SELECT * FROM main_leaders WHERE is_active = TRUE ORDER BY display_order ASC"
        );
        const [coreHeader] = await pool.query("SELECT * FROM core_management_header WHERE id = 1");
        const [coreTeam] = await pool.query(
            "SELECT * FROM core_management_team WHERE is_active = TRUE ORDER BY display_order ASC"
        );

        res.json({
            success: true,
            data: {
                header: header.length > 0 ? { title: header[0].title } : { title: "Management & Leadership" },
                mainLeaders: mainLeaders.map(l => ({
                    id: l.id,
                    name: l.name,
                    role: l.role,
                    description: l.description,
                    imageUrl: l.image_url || "",
                    layoutDirection: l.layout_direction,
                })),
                coreManagement: {
                    title: coreHeader.length > 0 ? coreHeader[0].title : "Core Management",
                    team: coreTeam.map(t => ({
                        id: t.id,
                        name: t.name,
                        role: t.role,
                        imageUrl: t.image_url || "",
                    })),
                },
            },
        });
    } catch (error) {
        console.error("Error fetching public leadership:", error);
        res.status(500).json({ success: false, message: "Failed to fetch leadership data" });
    }
};

// ==================== GET ALL LEADERSHIP (Admin) ====================
export const getLeadership = async (req, res) => {
    try {
        const [header] = await pool.query("SELECT * FROM leadership_header WHERE id = 1");
        const [mainLeaders] = await pool.query("SELECT * FROM main_leaders ORDER BY display_order ASC");
        const [coreHeader] = await pool.query("SELECT * FROM core_management_header WHERE id = 1");
        const [coreTeam] = await pool.query("SELECT * FROM core_management_team ORDER BY display_order ASC");

        res.json({
            success: true,
            data: {
                header: header.length > 0 ? { title: header[0].title } : { title: "Management & Leadership" },
                mainLeaders: mainLeaders.map(l => ({
                    id: l.id,
                    name: l.name,
                    role: l.role,
                    description: l.description,
                    imageUrl: l.image_url || "",
                    imageFileId: l.image_file_id || "",
                    layoutDirection: l.layout_direction,
                    isActive: l.is_active,
                })),
                coreManagement: {
                    title: coreHeader.length > 0 ? coreHeader[0].title : "Core Management",
                    team: coreTeam.map(t => ({
                        id: t.id,
                        name: t.name,
                        role: t.role,
                        imageUrl: t.image_url || "",
                        imageFileId: t.image_file_id || "",
                        isActive: t.is_active,
                    })),
                },
            },
        });
    } catch (error) {
        console.error("Error fetching leadership:", error);
        res.status(500).json({ success: false, message: "Failed to fetch leadership data" });
    }
};

// ==================== UPDATE LEADERSHIP HEADER ====================
export const updateLeadershipHeader = async (req, res) => {
    try {
        const { title } = req.body;
        if (!title) {
            return res.status(400).json({ success: false, message: "Title is required" });
        }

        const [existing] = await pool.query("SELECT * FROM leadership_header WHERE id = 1");
        if (existing.length > 0) {
            await pool.query("UPDATE leadership_header SET title = ?, updated_at = NOW() WHERE id = 1", [title]);
        } else {
            await pool.query("INSERT INTO leadership_header (id, title) VALUES (1, ?)", [title]);
        }

        res.json({ success: true, message: "Header updated successfully", data: { title } });
    } catch (error) {
        console.error("Error updating header:", error);
        res.status(500).json({ success: false, message: "Failed to update header" });
    }
};

// ==================== ADD MAIN LEADER ====================
export const addMainLeader = async (req, res) => {
    try {
        const { name, role, description, layoutDirection } = req.body;
        if (!name || !role || !description) {
            return res.status(400).json({ success: false, message: "Name, role, and description are required" });
        }

        const [count] = await pool.query("SELECT COUNT(*) as count FROM main_leaders");
        if (count[0].count >= 10) {
            return res.status(400).json({ success: false, message: "Maximum 10 main leaders allowed" });
        }

        let imageUrl = "", imageFileId = "";
        if (req.file) {
            const uploadResult = await uploadToImageKit(req.file, "Leadership");
            imageUrl = uploadResult.url;
            imageFileId = uploadResult.fileId;
        }

        const [maxOrder] = await pool.query("SELECT MAX(display_order) as maxOrder FROM main_leaders");
        const displayOrder = (maxOrder[0].maxOrder || 0) + 1;

        const [result] = await pool.query(
            `INSERT INTO main_leaders (name, role, description, image_url, image_file_id, layout_direction, display_order) 
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [name.trim(), role.trim(), description.trim(), imageUrl, imageFileId, layoutDirection || "right", displayOrder]
        );

        res.status(201).json({
            success: true,
            message: "Leader added successfully",
            data: {
                id: result.insertId,
                name: name.trim(),
                role: role.trim(),
                description: description.trim(),
                imageUrl,
                imageFileId,
                layoutDirection: layoutDirection || "right",
                isActive: true,
            },
        });
    } catch (error) {
        console.error("Error adding leader:", error);
        res.status(500).json({ success: false, message: "Failed to add leader" });
    }
};

// ==================== UPDATE MAIN LEADER ====================
export const updateMainLeader = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, role, description, layoutDirection } = req.body;

        if (!name || !role || !description) {
            return res.status(400).json({ success: false, message: "Name, role, and description are required" });
        }

        const [existing] = await pool.query("SELECT * FROM main_leaders WHERE id = ?", [id]);
        if (existing.length === 0) {
            return res.status(404).json({ success: false, message: "Leader not found" });
        }

        let imageUrl = existing[0].image_url;
        let imageFileId = existing[0].image_file_id;

        if (req.file) {
            if (imageFileId) {
                try { await deleteFromImageKit(imageFileId); } catch (err) { console.log("Delete error:", err); }
            }
            const uploadResult = await uploadToImageKit(req.file, "Leadership");
            imageUrl = uploadResult.url;
            imageFileId = uploadResult.fileId;
        }

        await pool.query(
            `UPDATE main_leaders 
             SET name = ?, role = ?, description = ?, image_url = ?, image_file_id = ?, layout_direction = ?, updated_at = NOW() 
             WHERE id = ?`,
            [name.trim(), role.trim(), description.trim(), imageUrl, imageFileId, layoutDirection || existing[0].layout_direction, id]
        );

        res.json({
            success: true,
            message: "Leader updated successfully",
            data: {
                id: parseInt(id),
                name: name.trim(),
                role: role.trim(),
                description: description.trim(),
                imageUrl,
                imageFileId,
                layoutDirection: layoutDirection || existing[0].layout_direction,
                isActive: existing[0].is_active,
            },
        });
    } catch (error) {
        console.error("Error updating leader:", error);
        res.status(500).json({ success: false, message: "Failed to update leader" });
    }
};

// ==================== DELETE MAIN LEADER ====================
export const deleteMainLeader = async (req, res) => {
    try {
        const { id } = req.params;

        const [existing] = await pool.query("SELECT * FROM main_leaders WHERE id = ?", [id]);
        if (existing.length === 0) {
            return res.status(404).json({ success: false, message: "Leader not found" });
        }

        if (existing[0].image_file_id) {
            try { await deleteFromImageKit(existing[0].image_file_id); } catch (err) { console.log("Delete error:", err); }
        }

        await pool.query("DELETE FROM main_leaders WHERE id = ?", [id]);
        res.json({ success: true, message: "Leader deleted successfully" });
    } catch (error) {
        console.error("Error deleting leader:", error);
        res.status(500).json({ success: false, message: "Failed to delete leader" });
    }
};

// ==================== UPDATE CORE MANAGEMENT HEADER ====================
export const updateCoreManagementHeader = async (req, res) => {
    try {
        const { title } = req.body;
        if (!title) {
            return res.status(400).json({ success: false, message: "Title is required" });
        }

        const [existing] = await pool.query("SELECT * FROM core_management_header WHERE id = 1");
        if (existing.length > 0) {
            await pool.query("UPDATE core_management_header SET title = ?, updated_at = NOW() WHERE id = 1", [title]);
        } else {
            await pool.query("INSERT INTO core_management_header (id, title) VALUES (1, ?)", [title]);
        }

        res.json({ success: true, message: "Header updated successfully", data: { title } });
    } catch (error) {
        console.error("Error updating header:", error);
        res.status(500).json({ success: false, message: "Failed to update header" });
    }
};

// ==================== ADD TEAM MEMBER ====================
export const addTeamMember = async (req, res) => {
    try {
        const { name, role } = req.body;
        if (!name || !role) {
            return res.status(400).json({ success: false, message: "Name and role are required" });
        }

        const [count] = await pool.query("SELECT COUNT(*) as count FROM core_management_team");
        if (count[0].count >= 30) {
            return res.status(400).json({ success: false, message: "Maximum 30 team members allowed" });
        }

        let imageUrl = "", imageFileId = "";
        if (req.file) {
            const uploadResult = await uploadToImageKit(req.file, "Leadership/Team");
            imageUrl = uploadResult.url;
            imageFileId = uploadResult.fileId;
        }

        const [maxOrder] = await pool.query("SELECT MAX(display_order) as maxOrder FROM core_management_team");
        const displayOrder = (maxOrder[0].maxOrder || 0) + 1;

        const [result] = await pool.query(
            `INSERT INTO core_management_team (name, role, image_url, image_file_id, display_order) 
             VALUES (?, ?, ?, ?, ?)`,
            [name.trim(), role.trim(), imageUrl, imageFileId, displayOrder]
        );

        res.status(201).json({
            success: true,
            message: "Team member added successfully",
            data: {
                id: result.insertId,
                name: name.trim(),
                role: role.trim(),
                imageUrl,
                imageFileId,
                isActive: true,
            },
        });
    } catch (error) {
        console.error("Error adding team member:", error);
        res.status(500).json({ success: false, message: "Failed to add team member" });
    }
};

// ==================== UPDATE TEAM MEMBER ====================
export const updateTeamMember = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, role } = req.body;

        if (!name || !role) {
            return res.status(400).json({ success: false, message: "Name and role are required" });
        }

        const [existing] = await pool.query("SELECT * FROM core_management_team WHERE id = ?", [id]);
        if (existing.length === 0) {
            return res.status(404).json({ success: false, message: "Team member not found" });
        }

        let imageUrl = existing[0].image_url;
        let imageFileId = existing[0].image_file_id;

        if (req.file) {
            if (imageFileId) {
                try { await deleteFromImageKit(imageFileId); } catch (err) { console.log("Delete error:", err); }
            }
            const uploadResult = await uploadToImageKit(req.file, "Leadership/Team");
            imageUrl = uploadResult.url;
            imageFileId = uploadResult.fileId;
        }

        await pool.query(
            `UPDATE core_management_team 
             SET name = ?, role = ?, image_url = ?, image_file_id = ?, updated_at = NOW() 
             WHERE id = ?`,
            [name.trim(), role.trim(), imageUrl, imageFileId, id]
        );

        res.json({
            success: true,
            message: "Team member updated successfully",
            data: {
                id: parseInt(id),
                name: name.trim(),
                role: role.trim(),
                imageUrl,
                imageFileId,
                isActive: existing[0].is_active,
            },
        });
    } catch (error) {
        console.error("Error updating team member:", error);
        res.status(500).json({ success: false, message: "Failed to update team member" });
    }
};

// ==================== DELETE TEAM MEMBER ====================
export const deleteTeamMember = async (req, res) => {
    try {
        const { id } = req.params;

        const [existing] = await pool.query("SELECT * FROM core_management_team WHERE id = ?", [id]);
        if (existing.length === 0) {
            return res.status(404).json({ success: false, message: "Team member not found" });
        }

        if (existing[0].image_file_id) {
            try { await deleteFromImageKit(existing[0].image_file_id); } catch (err) { console.log("Delete error:", err); }
        }

        await pool.query("DELETE FROM core_management_team WHERE id = ?", [id]);
        res.json({ success: true, message: "Team member deleted successfully" });
    } catch (error) {
        console.error("Error deleting team member:", error);
        res.status(500).json({ success: false, message: "Failed to delete team member" });
    }
};