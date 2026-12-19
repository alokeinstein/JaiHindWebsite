import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiUpload, FiPlus, FiTrash2, FiEdit2, FiSave, FiX, FiCheck, FiImage, FiUser } from "react-icons/fi";
import { BsPeople, BsPersonBadge } from "react-icons/bs";
import { useToast } from "../../../Utility/ToastProvider";
import { fetchWrapper } from "../../../Utility/fetchWrapper";

export default function LeadershipPage() {
    const { showToast } = useToast();
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState("header");

    // ==================== STATE ====================
    const [header, setHeader] = useState({ title: "Management & Leadership" });
    const [mainLeaders, setMainLeaders] = useState([]);
    const [coreManagement, setCoreManagement] = useState({ title: "Core Management", team: [] });

    // Form states
    const [newLeader, setNewLeader] = useState({ name: "", role: "", description: "", layoutDirection: "right" });
    const [newLeaderImage, setNewLeaderImage] = useState(null);
    const [newLeaderImagePreview, setNewLeaderImagePreview] = useState("");

    const [newTeamMember, setNewTeamMember] = useState({ name: "", role: "" });
    const [newTeamMemberImage, setNewTeamMemberImage] = useState(null);
    const [newTeamMemberImagePreview, setNewTeamMemberImagePreview] = useState("");

    // Edit states
    const [editingLeader, setEditingLeader] = useState(null);
    const [editingLeaderImage, setEditingLeaderImage] = useState(null);
    const [editingLeaderImagePreview, setEditingLeaderImagePreview] = useState("");

    const [editingTeamMember, setEditingTeamMember] = useState(null);
    const [editingTeamMemberImage, setEditingTeamMemberImage] = useState(null);
    const [editingTeamMemberImagePreview, setEditingTeamMemberImagePreview] = useState("");

    // Saving states
    const [savingHeader, setSavingHeader] = useState(false);
    const [savingLeader, setSavingLeader] = useState(false);
    const [savingCoreHeader, setSavingCoreHeader] = useState(false);
    const [savingTeamMember, setSavingTeamMember] = useState(false);

    // Refs
    const newLeaderImageRef = useRef(null);
    const editLeaderImageRef = useRef(null);
    const newTeamMemberImageRef = useRef(null);
    const editTeamMemberImageRef = useRef(null);

    // ==================== FETCH DATA ====================
    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const data = await fetchWrapper("/api/v1/content/leadership", "GET");
            if (data.success) {
                setHeader(data.data.header);
                setMainLeaders(data.data.mainLeaders);
                setCoreManagement(data.data.coreManagement);
            }
        } catch (err) {
            console.log("Error fetching data:", err);
        } finally {
            setLoading(false);
        }
    };

    // ==================== HANDLERS ====================
    const handleImageSelect = (e, type) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (!file.type.startsWith("image/")) {
            showToast("Please select an image file", "error");
            return;
        }
        if (file.size > 10 * 1024 * 1024) {
            showToast("File size should be less than 10MB", "error");
            return;
        }

        const preview = URL.createObjectURL(file);

        if (type === "newLeader") {
            setNewLeaderImage(file);
            setNewLeaderImagePreview(preview);
        } else if (type === "editLeader") {
            setEditingLeaderImage(file);
            setEditingLeaderImagePreview(preview);
        } else if (type === "newTeamMember") {
            setNewTeamMemberImage(file);
            setNewTeamMemberImagePreview(preview);
        } else if (type === "editTeamMember") {
            setEditingTeamMemberImage(file);
            setEditingTeamMemberImagePreview(preview);
        }
    };

    // Header
    const handleSaveHeader = async () => {
        if (!header.title) {
            showToast("Title is required", "error");
            return;
        }
        setSavingHeader(true);
        try {
            const data = await fetchWrapper("/api/v1/content/leadership/header", "PUT", header);
            if (data.success) {
                showToast("Header updated successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to update header", "error");
        } finally {
            setSavingHeader(false);
        }
    };

    // Main Leaders
    const handleAddLeader = async () => {
        if (!newLeader.name || !newLeader.role || !newLeader.description) {
            showToast("Name, role, and description are required", "error");
            return;
        }
        if (mainLeaders.length >= 10) {
            showToast("Maximum 10 main leaders allowed", "error");
            return;
        }
        setSavingLeader(true);
        try {
            const formData = new FormData();
            formData.append("name", newLeader.name);
            formData.append("role", newLeader.role);
            formData.append("description", newLeader.description);
            formData.append("layoutDirection", newLeader.layoutDirection);
            if (newLeaderImage) formData.append("image", newLeaderImage);

            const data = await fetchWrapper("/api/v1/content/leadership/main-leaders", "POST", formData, true);
            if (data.success) {
                setMainLeaders([...mainLeaders, data.data]);
                setNewLeader({ name: "", role: "", description: "", layoutDirection: "right" });
                setNewLeaderImage(null);
                setNewLeaderImagePreview("");
                showToast("Leader added successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to add leader", "error");
        } finally {
            setSavingLeader(false);
        }
    };

    const handleUpdateLeader = async (id) => {
        if (!editingLeader.name || !editingLeader.role || !editingLeader.description) {
            showToast("Name, role, and description are required", "error");
            return;
        }
        setSavingLeader(true);
        try {
            const formData = new FormData();
            formData.append("name", editingLeader.name);
            formData.append("role", editingLeader.role);
            formData.append("description", editingLeader.description);
            formData.append("layoutDirection", editingLeader.layoutDirection);
            if (editingLeaderImage) formData.append("image", editingLeaderImage);

            const data = await fetchWrapper(`/api/v1/content/leadership/main-leaders/${id}`, "PUT", formData, true);
            if (data.success) {
                setMainLeaders(mainLeaders.map(l => l.id === id ? data.data : l));
                setEditingLeader(null);
                setEditingLeaderImage(null);
                setEditingLeaderImagePreview("");
                showToast("Leader updated successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to update leader", "error");
        } finally {
            setSavingLeader(false);
        }
    };

    const handleDeleteLeader = async (id) => {
        try {
            const data = await fetchWrapper(`/api/v1/content/leadership/main-leaders/${id}`, "DELETE");
            if (data.success) {
                setMainLeaders(mainLeaders.filter(l => l.id !== id));
                showToast("Leader deleted successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to delete leader", "error");
        }
    };

    // Core Management Header
    const handleSaveCoreHeader = async () => {
        if (!coreManagement.title) {
            showToast("Title is required", "error");
            return;
        }
        setSavingCoreHeader(true);
        try {
            const data = await fetchWrapper("/api/v1/content/leadership/core-management/header", "PUT", { title: coreManagement.title });
            if (data.success) {
                showToast("Header updated successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to update header", "error");
        } finally {
            setSavingCoreHeader(false);
        }
    };

    // Team Members
    const handleAddTeamMember = async () => {
        if (!newTeamMember.name || !newTeamMember.role) {
            showToast("Name and role are required", "error");
            return;
        }
        if (coreManagement.team.length >= 30) {
            showToast("Maximum 30 team members allowed", "error");
            return;
        }
        setSavingTeamMember(true);
        try {
            const formData = new FormData();
            formData.append("name", newTeamMember.name);
            formData.append("role", newTeamMember.role);
            if (newTeamMemberImage) formData.append("image", newTeamMemberImage);

            const data = await fetchWrapper("/api/v1/content/leadership/core-management/team", "POST", formData, true);
            if (data.success) {
                setCoreManagement({ ...coreManagement, team: [...coreManagement.team, data.data] });
                setNewTeamMember({ name: "", role: "" });
                setNewTeamMemberImage(null);
                setNewTeamMemberImagePreview("");
                showToast("Team member added successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to add team member", "error");
        } finally {
            setSavingTeamMember(false);
        }
    };

    const handleUpdateTeamMember = async (id) => {
        if (!editingTeamMember.name || !editingTeamMember.role) {
            showToast("Name and role are required", "error");
            return;
        }
        setSavingTeamMember(true);
        try {
            const formData = new FormData();
            formData.append("name", editingTeamMember.name);
            formData.append("role", editingTeamMember.role);
            if (editingTeamMemberImage) formData.append("image", editingTeamMemberImage);

            const data = await fetchWrapper(`/api/v1/content/leadership/core-management/team/${id}`, "PUT", formData, true);
            if (data.success) {
                setCoreManagement({
                    ...coreManagement,
                    team: coreManagement.team.map(t => t.id === id ? data.data : t),
                });
                setEditingTeamMember(null);
                setEditingTeamMemberImage(null);
                setEditingTeamMemberImagePreview("");
                showToast("Team member updated successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to update team member", "error");
        } finally {
            setSavingTeamMember(false);
        }
    };

    const handleDeleteTeamMember = async (id) => {
        try {
            const data = await fetchWrapper(`/api/v1/content/leadership/core-management/team/${id}`, "DELETE");
            if (data.success) {
                setCoreManagement({
                    ...coreManagement,
                    team: coreManagement.team.filter(t => t.id !== id),
                });
                showToast("Team member deleted successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to delete team member", "error");
        }
    };

    // ==================== RENDER ====================
    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-pink-600"></div>
            </div>
        );
    }

    const tabs = [
        { id: "header", label: "Page Header", icon: <BsPeople size={18} /> },
        { id: "mainLeaders", label: "Main Leaders", icon: <BsPersonBadge size={18} /> },
        { id: "coreTeam", label: "Core Team", icon: <FiUser size={18} /> },
    ];

    return (
        <div className="p-4 w-full mx-auto">
            {/* Header */}
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-800">Leadership Page</h1>
                <p className="text-gray-500 text-sm mt-1">Manage leadership and team members</p>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 mb-6 border-b border-gray-200 overflow-x-auto">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center gap-2 px-4 py-2.5 font-medium text-sm transition-all border-b-2 -mb-0.5 whitespace-nowrap ${activeTab === tab.id
                            ? "text-pink-600 border-pink-600"
                            : "text-gray-500 border-transparent hover:text-gray-700"
                            }`}
                    >
                        {tab.icon}
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* ==================== PAGE HEADER TAB ==================== */}
            {activeTab === "header" && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4">Page Header</h2>
                    <div className="space-y-4">
                        <div>
                            <label className="text-sm font-medium text-gray-600 mb-1 block">Title *</label>
                            <input
                                type="text"
                                value={header.title}
                                onChange={(e) => setHeader({ ...header, title: e.target.value })}
                                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none"
                                placeholder="Management & Leadership"
                            />
                        </div>
                        <button onClick={handleSaveHeader} disabled={savingHeader} className="flex items-center gap-2 bg-pink-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-pink-700 disabled:opacity-50">
                            {savingHeader ? <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div> : <FiSave size={18} />}
                            Save Header
                        </button>
                    </div>
                </div>
            )}

            {/* ==================== MAIN LEADERS TAB ==================== */}
            {activeTab === "mainLeaders" && (
                <div className="space-y-6">
                    {/* Add New Leader */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <FiPlus size={20} className="text-pink-600" /> Add Main Leader
                        </h2>
                        <div className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <label className="text-sm font-medium text-gray-600 mb-1 block">Name *</label>
                                    <input
                                        type="text"
                                        value={newLeader.name}
                                        onChange={(e) => setNewLeader({ ...newLeader, name: e.target.value })}
                                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl"
                                        placeholder="Mr. John Doe"
                                    />
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-600 mb-1 block">Role *</label>
                                    <input
                                        type="text"
                                        value={newLeader.role}
                                        onChange={(e) => setNewLeader({ ...newLeader, role: e.target.value })}
                                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl"
                                        placeholder="Chairman"
                                    />
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-600 mb-1 block">Layout Direction</label>
                                    <select
                                        value={newLeader.layoutDirection}
                                        onChange={(e) => setNewLeader({ ...newLeader, layoutDirection: e.target.value })}
                                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl"
                                    >
                                        <option value="right">Image Right</option>
                                        <option value="left">Image Left</option>
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="text-sm font-medium text-gray-600 mb-1 block">Description *</label>
                                <textarea
                                    value={newLeader.description}
                                    onChange={(e) => setNewLeader({ ...newLeader, description: e.target.value })}
                                    rows={4}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl resize-none"
                                    placeholder="Leader description..."
                                />
                            </div>
                            <div className="flex items-end gap-4">
                                <div>
                                    <label className="text-sm font-medium text-gray-600 mb-2 block">Photo</label>
                                    {newLeaderImagePreview ? (
                                        <div className="relative w-24 h-24 rounded-xl overflow-hidden bg-gray-200">
                                            <img src={newLeaderImagePreview} alt="Preview" className="w-full h-full object-cover" />
                                            <button onClick={() => { setNewLeaderImage(null); setNewLeaderImagePreview(""); }} className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5"><FiX size={12} /></button>
                                        </div>
                                    ) : (
                                        <button onClick={() => newLeaderImageRef.current?.click()} className="w-24 h-24 flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-xl text-gray-400 hover:border-pink-400">
                                            <FiUpload size={20} /><span className="text-xs mt-1">Upload</span>
                                        </button>
                                    )}
                                    <input type="file" ref={newLeaderImageRef} accept="image/*" onChange={(e) => handleImageSelect(e, "newLeader")} className="hidden" />
                                </div>
                                <button onClick={handleAddLeader} disabled={savingLeader || !newLeader.name || !newLeader.role || !newLeader.description} className="flex items-center gap-2 bg-pink-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-pink-700 disabled:opacity-50">
                                    {savingLeader ? <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div> : <FiPlus size={18} />}
                                    Add Leader
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Leaders List */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4">Main Leaders ({mainLeaders.length}/10)</h2>
                        <div className="space-y-4">
                            <AnimatePresence>
                                {mainLeaders.map((leader, index) => (
                                    <motion.div key={leader.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="bg-gray-50 rounded-xl p-4">
                                        {editingLeader?.id === leader.id ? (
                                            <div className="space-y-4">
                                                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                                    <input type="text" value={editingLeader.name} onChange={(e) => setEditingLeader({ ...editingLeader, name: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" placeholder="Name" />
                                                    <input type="text" value={editingLeader.role} onChange={(e) => setEditingLeader({ ...editingLeader, role: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" placeholder="Role" />
                                                    <select value={editingLeader.layoutDirection} onChange={(e) => setEditingLeader({ ...editingLeader, layoutDirection: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm">
                                                        <option value="right">Image Right</option>
                                                        <option value="left">Image Left</option>
                                                    </select>
                                                </div>
                                                <textarea value={editingLeader.description} onChange={(e) => setEditingLeader({ ...editingLeader, description: e.target.value })} rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm resize-none" placeholder="Description" />
                                                <div className="flex items-center gap-4">
                                                    <div>
                                                        {(editingLeaderImagePreview || editingLeader.imageUrl) ? (
                                                            <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-gray-200">
                                                                <img src={editingLeaderImagePreview || editingLeader.imageUrl} alt="Preview" className="w-full h-full object-cover" />
                                                                <button onClick={() => editLeaderImageRef.current?.click()} className="absolute bottom-0 right-0 bg-white/80 p-1 rounded-tl-lg"><FiUpload size={12} /></button>
                                                            </div>
                                                        ) : (
                                                            <button onClick={() => editLeaderImageRef.current?.click()} className="w-16 h-16 flex items-center justify-center border-2 border-dashed border-gray-300 rounded-lg text-gray-400">
                                                                <FiUpload size={16} />
                                                            </button>
                                                        )}
                                                        <input type="file" ref={editLeaderImageRef} accept="image/*" onChange={(e) => handleImageSelect(e, "editLeader")} className="hidden" />
                                                    </div>
                                                    <button onClick={() => handleUpdateLeader(leader.id)} disabled={savingLeader} className="flex items-center gap-1 px-4 py-2 bg-green-600 text-white rounded-lg text-sm disabled:opacity-50">
                                                        {savingLeader ? <div className="animate-spin rounded-full h-3 w-3 border-2 border-white border-t-transparent"></div> : <FiCheck size={14} />} Save
                                                    </button>
                                                    <button onClick={() => { setEditingLeader(null); setEditingLeaderImage(null); setEditingLeaderImagePreview(""); }} className="flex items-center gap-1 px-4 py-2 bg-gray-500 text-white rounded-lg text-sm">
                                                        <FiX size={14} /> Cancel
                                                    </button>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="flex gap-4">
                                                {leader.imageUrl && (
                                                    <img src={leader.imageUrl} alt={leader.name} className="w-20 h-20 rounded-xl object-cover shrink-0" />
                                                )}
                                                <div className="flex-1">
                                                    <div className="flex items-start justify-between">
                                                        <div>
                                                            <span className="text-xs text-gray-400 font-medium">#{index + 1}</span>
                                                            <h3 className="font-semibold text-gray-800">{leader.name}</h3>
                                                            <p className="text-pink-700 text-sm">{leader.role}</p>
                                                            <span className="text-xs text-gray-400">Image: {leader.layoutDirection === "left" ? "Left" : "Right"}</span>
                                                        </div>
                                                        <div className="flex gap-1">
                                                            <button onClick={() => { setEditingLeader({ ...leader }); setEditingLeaderImagePreview(""); }} className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg"><FiEdit2 size={16} /></button>
                                                            <button onClick={() => handleDeleteLeader(leader.id)} className="p-2 text-red-500 hover:bg-red-100 rounded-lg"><FiTrash2 size={16} /></button>
                                                        </div>
                                                    </div>
                                                    <p className="text-gray-600 text-sm mt-2 line-clamp-2">{leader.description}</p>
                                                </div>
                                            </div>
                                        )}
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                            {mainLeaders.length === 0 && (
                                <div className="text-center py-12 text-gray-400">
                                    <BsPersonBadge size={48} className="mx-auto mb-3 opacity-50" />
                                    <p>No main leaders added yet</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* ==================== CORE TEAM TAB ==================== */}
            {activeTab === "coreTeam" && (
                <div className="space-y-6">
                    {/* Core Header */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4">Section Header</h2>
                        <div className="flex gap-4">
                            <input
                                type="text"
                                value={coreManagement.title}
                                onChange={(e) => setCoreManagement({ ...coreManagement, title: e.target.value })}
                                className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl"
                                placeholder="Core Management"
                            />
                            <button onClick={handleSaveCoreHeader} disabled={savingCoreHeader} className="flex items-center gap-2 bg-pink-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-pink-700 disabled:opacity-50">
                                {savingCoreHeader ? <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div> : <FiSave size={18} />}
                                Save
                            </button>
                        </div>
                    </div>

                    {/* Add Team Member */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <FiPlus size={20} className="text-pink-600" /> Add Team Member
                        </h2>
                        <div className="flex flex-wrap gap-4 items-end">
                            <div className="flex-1 min-w-50">
                                <label className="text-sm font-medium text-gray-600 mb-1 block">Name *</label>
                                <input
                                    type="text"
                                    value={newTeamMember.name}
                                    onChange={(e) => setNewTeamMember({ ...newTeamMember, name: e.target.value })}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl"
                                    placeholder="Mr. John Doe"
                                />
                            </div>
                            <div className="flex-1 min-w-50">
                                <label className="text-sm font-medium text-gray-600 mb-1 block">Role *</label>
                                <input
                                    type="text"
                                    value={newTeamMember.role}
                                    onChange={(e) => setNewTeamMember({ ...newTeamMember, role: e.target.value })}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl"
                                    placeholder="Manager QA"
                                />
                            </div>
                            <div>
                                <label className="text-sm font-medium text-gray-600 mb-1 block">Photo</label>
                                {newTeamMemberImagePreview ? (
                                    <div className="relative w-12 h-12 rounded-full overflow-hidden bg-gray-200">
                                        <img src={newTeamMemberImagePreview} alt="Preview" className="w-full h-full object-cover" />
                                        <button onClick={() => { setNewTeamMemberImage(null); setNewTeamMemberImagePreview(""); }} className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5"><FiX size={10} /></button>
                                    </div>
                                ) : (
                                    <button onClick={() => newTeamMemberImageRef.current?.click()} className="w-12 h-12 flex items-center justify-center border-2 border-dashed border-gray-300 rounded-full text-gray-400 hover:border-pink-400">
                                        <FiUpload size={16} />
                                    </button>
                                )}
                                <input type="file" ref={newTeamMemberImageRef} accept="image/*" onChange={(e) => handleImageSelect(e, "newTeamMember")} className="hidden" />
                            </div>
                            <button onClick={handleAddTeamMember} disabled={savingTeamMember || !newTeamMember.name || !newTeamMember.role} className="flex items-center gap-2 bg-pink-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-pink-700 disabled:opacity-50">
                                {savingTeamMember ? <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div> : <FiPlus size={18} />}
                                Add
                            </button>
                        </div>
                    </div>

                    {/* Team Members Grid */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4">Team Members ({coreManagement.team.length}/30)</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                            <AnimatePresence>
                                {coreManagement.team.map((member) => (
                                    <motion.div key={member.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="bg-gray-50 rounded-xl p-4 text-center relative">
                                        {editingTeamMember?.id === member.id ? (
                                            <div className="space-y-3">
                                                <div className="mx-auto w-16 h-16 rounded-full overflow-hidden bg-gray-200 relative">
                                                    <img src={editingTeamMemberImagePreview || editingTeamMember.imageUrl || "https://via.placeholder.com/100"} alt="Preview" className="w-full h-full object-cover" />
                                                    <button onClick={() => editTeamMemberImageRef.current?.click()} className="absolute bottom-0 right-0 bg-white/80 p-1 rounded-tl-full"><FiUpload size={10} /></button>
                                                </div>
                                                <input type="file" ref={editTeamMemberImageRef} accept="image/*" onChange={(e) => handleImageSelect(e, "editTeamMember")} className="hidden" />
                                                <input type="text" value={editingTeamMember.name} onChange={(e) => setEditingTeamMember({ ...editingTeamMember, name: e.target.value })} className="w-full px-2 py-1 border border-gray-300 rounded-lg text-sm text-center" placeholder="Name" />
                                                <input type="text" value={editingTeamMember.role} onChange={(e) => setEditingTeamMember({ ...editingTeamMember, role: e.target.value })} className="w-full px-2 py-1 border border-gray-300 rounded-lg text-sm text-center" placeholder="Role" />
                                                <div className="flex justify-center gap-2">
                                                    <button onClick={() => handleUpdateTeamMember(member.id)} disabled={savingTeamMember} className="p-1.5 bg-green-600 text-white rounded-lg"><FiCheck size={14} /></button>
                                                    <button onClick={() => { setEditingTeamMember(null); setEditingTeamMemberImage(null); setEditingTeamMemberImagePreview(""); }} className="p-1.5 bg-gray-500 text-white rounded-lg"><FiX size={14} /></button>
                                                </div>
                                            </div>
                                        ) : (
                                            <>
                                                <div className="absolute top-2 right-2 flex gap-1">
                                                    <button onClick={() => { setEditingTeamMember({ ...member }); setEditingTeamMemberImagePreview(""); }} className="p-1 text-blue-600 hover:bg-blue-100 rounded"><FiEdit2 size={12} /></button>
                                                    <button onClick={() => handleDeleteTeamMember(member.id)} className="p-1 text-red-500 hover:bg-red-100 rounded"><FiTrash2 size={12} /></button>
                                                </div>
                                                <div className="w-16 h-16 mx-auto rounded-full overflow-hidden bg-gray-200 mb-2">
                                                    <img src={member.imageUrl || "https://via.placeholder.com/100"} alt={member.name} className="w-full h-full object-cover" />
                                                </div>
                                                <h4 className="font-semibold text-gray-800 text-sm">{member.name}</h4>
                                                <p className="text-pink-700 text-xs">{member.role}</p>
                                            </>
                                        )}
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        </div>
                        {coreManagement.team.length === 0 && (
                            <div className="text-center py-12 text-gray-400">
                                <FiUser size={48} className="mx-auto mb-3 opacity-50" />
                                <p>No team members added yet</p>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}