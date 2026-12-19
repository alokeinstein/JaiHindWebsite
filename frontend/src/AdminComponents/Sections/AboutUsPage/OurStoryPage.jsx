import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiUpload, FiPlus, FiTrash2, FiEdit2, FiSave, FiX, FiCheck, FiImage } from "react-icons/fi";
import { MdOutlineTextFields } from "react-icons/md";
import { BsBookHalf, BsPeople, BsLightbulb, BsCalendar3, BsRocket } from "react-icons/bs";
import { useToast } from "../../../Utility/ToastProvider";
import { fetchWrapper } from "../../../Utility/fetchWrapper";

export default function OurStoryPage() {
    const { showToast } = useToast();
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState("header");

    // ==================== STATE ====================
    const [header, setHeader] = useState({ title: "Our Story", description: "" });
    const [foundingMember, setFoundingMember] = useState({ title: "", description: "", imageUrl: "", imageFileId: "" });
    const [managementTeam, setManagementTeam] = useState({ title: "", subtitle: "", description: "", imageUrl: "", imageFileId: "" });
    const [visionMissionValues, setVisionMissionValues] = useState([]);
    const [coreValues, setCoreValues] = useState([]);
    const [corePurpose, setCorePurpose] = useState([]);
    const [futurePlans, setFuturePlans] = useState([]);
    const [timeline, setTimeline] = useState([]);

    // Form states
    const [newCoreValue, setNewCoreValue] = useState("");
    const [newCorePurpose, setNewCorePurpose] = useState("");
    const [newFuturePlan, setNewFuturePlan] = useState({ label: "", text: "" });
    const [newMilestone, setNewMilestone] = useState({ year: "", text: "" });
    const [newFuturePlanGif, setNewFuturePlanGif] = useState(null);
    const [newFuturePlanGifPreview, setNewFuturePlanGifPreview] = useState("");

    // Edit states
    const [editingVMV, setEditingVMV] = useState(null);
    const [editingCoreValue, setEditingCoreValue] = useState(null);
    const [editingCorePurpose, setEditingCorePurpose] = useState(null);
    const [editingFuturePlan, setEditingFuturePlan] = useState(null);
    const [editingMilestone, setEditingMilestone] = useState(null);

    // Image states
    const [newFoundingImage, setNewFoundingImage] = useState(null);
    const [newFoundingImagePreview, setNewFoundingImagePreview] = useState("");
    const [newManagementImage, setNewManagementImage] = useState(null);
    const [newManagementImagePreview, setNewManagementImagePreview] = useState("");

    // Saving states
    const [savingHeader, setSavingHeader] = useState(false);
    const [savingFounding, setSavingFounding] = useState(false);
    const [savingManagement, setSavingManagement] = useState(false);
    const [savingVMV, setSavingVMV] = useState(false);
    const [savingCoreValue, setSavingCoreValue] = useState(false);
    const [savingCorePurpose, setSavingCorePurpose] = useState(false);
    const [savingFuturePlan, setSavingFuturePlan] = useState(false);
    const [savingMilestone, setSavingMilestone] = useState(false);

    // Refs
    const foundingImageRef = useRef(null);
    const managementImageRef = useRef(null);
    const futurePlanGifRef = useRef(null);

    // ==================== FETCH DATA ====================
    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const data = await fetchWrapper("/api/v1/content/our-story", "GET");
            if (data.success) {
                setHeader(data.data.header);
                setFoundingMember(data.data.foundingMember);
                setManagementTeam(data.data.managementTeam);
                setVisionMissionValues(data.data.visionMissionValues);
                setCoreValues(data.data.coreValues);
                setCorePurpose(data.data.corePurpose);
                setFuturePlans(data.data.futurePlans);
                setTimeline(data.data.timeline);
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
        if (!file.type.startsWith("image/") && !file.type.includes("gif")) {
            showToast("Please select an image file", "error");
            return;
        }
        if (file.size > 10 * 1024 * 1024) {
            showToast("File size should be less than 10MB", "error");
            return;
        }

        if (type === "founding") {
            setNewFoundingImage(file);
            setNewFoundingImagePreview(URL.createObjectURL(file));
        } else if (type === "management") {
            setNewManagementImage(file);
            setNewManagementImagePreview(URL.createObjectURL(file));
        } else if (type === "futurePlan") {
            setNewFuturePlanGif(file);
            setNewFuturePlanGifPreview(URL.createObjectURL(file));
        }
    };

    // Header
    const handleSaveHeader = async () => {
        if (!header.title || !header.description) {
            showToast("Title and description are required", "error");
            return;
        }
        setSavingHeader(true);
        try {
            const data = await fetchWrapper("/api/v1/content/our-story/header", "PUT", header);
            if (data.success) {
                showToast("Header updated successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to update header", "error");
        } finally {
            setSavingHeader(false);
        }
    };

    // Founding Member
    const handleSaveFounding = async () => {
        if (!foundingMember.title || !foundingMember.description) {
            showToast("Title and description are required", "error");
            return;
        }
        setSavingFounding(true);
        try {
            const formData = new FormData();
            formData.append("title", foundingMember.title);
            formData.append("description", foundingMember.description);
            if (newFoundingImage) formData.append("image", newFoundingImage);

            const data = await fetchWrapper("/api/v1/content/our-story/founding-member", "PUT", formData, true);
            if (data.success) {
                setFoundingMember(data.data);
                setNewFoundingImage(null);
                setNewFoundingImagePreview("");
                showToast("Founding member updated successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to update", "error");
        } finally {
            setSavingFounding(false);
        }
    };

    // Management Team
    const handleSaveManagement = async () => {
        if (!managementTeam.title || !managementTeam.description) {
            showToast("Title and description are required", "error");
            return;
        }
        setSavingManagement(true);
        try {
            const formData = new FormData();
            formData.append("title", managementTeam.title);
            formData.append("subtitle", managementTeam.subtitle || "");
            formData.append("description", managementTeam.description);
            if (newManagementImage) formData.append("image", newManagementImage);

            const data = await fetchWrapper("/api/v1/content/our-story/management-team", "PUT", formData, true);
            if (data.success) {
                setManagementTeam(data.data);
                setNewManagementImage(null);
                setNewManagementImagePreview("");
                showToast("Management team updated successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to update", "error");
        } finally {
            setSavingManagement(false);
        }
    };

    // Vision/Mission/Values
    const handleUpdateVMV = async (id) => {
        if (!editingVMV.title || !editingVMV.description) {
            showToast("Title and description are required", "error");
            return;
        }
        setSavingVMV(true);
        try {
            const data = await fetchWrapper(`/api/v1/content/our-story/vision-mission/${id}`, "PUT", editingVMV);
            if (data.success) {
                setVisionMissionValues(visionMissionValues.map(v => v.id === id ? data.data : v));
                setEditingVMV(null);
                showToast("Updated successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to update", "error");
        } finally {
            setSavingVMV(false);
        }
    };

    // Core Values
    const handleAddCoreValue = async () => {
        if (!newCoreValue.trim()) return;
        setSavingCoreValue(true);
        try {
            const data = await fetchWrapper("/api/v1/content/our-story/core-values", "POST", { text: newCoreValue });
            if (data.success) {
                setCoreValues([...coreValues, data.data]);
                setNewCoreValue("");
                showToast("Core value added", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to add", "error");
        } finally {
            setSavingCoreValue(false);
        }
    };

    const handleUpdateCoreValue = async (id) => {
        if (!editingCoreValue.text.trim()) return;
        setSavingCoreValue(true);
        try {
            const data = await fetchWrapper(`/api/v1/content/our-story/core-values/${id}`, "PUT", { text: editingCoreValue.text });
            if (data.success) {
                setCoreValues(coreValues.map(c => c.id === id ? data.data : c));
                setEditingCoreValue(null);
                showToast("Updated successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to update", "error");
        } finally {
            setSavingCoreValue(false);
        }
    };

    const handleDeleteCoreValue = async (id) => {
        try {
            const data = await fetchWrapper(`/api/v1/content/our-story/core-values/${id}`, "DELETE");
            if (data.success) {
                setCoreValues(coreValues.filter(c => c.id !== id));
                showToast("Deleted successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to delete", "error");
        }
    };

    // Core Purpose
    const handleAddCorePurpose = async () => {
        if (!newCorePurpose.trim()) return;
        setSavingCorePurpose(true);
        try {
            const data = await fetchWrapper("/api/v1/content/our-story/core-purpose", "POST", { text: newCorePurpose });
            if (data.success) {
                setCorePurpose([...corePurpose, data.data]);
                setNewCorePurpose("");
                showToast("Core purpose added", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to add", "error");
        } finally {
            setSavingCorePurpose(false);
        }
    };

    const handleUpdateCorePurpose = async (id) => {
        if (!editingCorePurpose.text.trim()) return;
        setSavingCorePurpose(true);
        try {
            const data = await fetchWrapper(`/api/v1/content/our-story/core-purpose/${id}`, "PUT", { text: editingCorePurpose.text });
            if (data.success) {
                setCorePurpose(corePurpose.map(c => c.id === id ? data.data : c));
                setEditingCorePurpose(null);
                showToast("Updated successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to update", "error");
        } finally {
            setSavingCorePurpose(false);
        }
    };

    const handleDeleteCorePurpose = async (id) => {
        try {
            const data = await fetchWrapper(`/api/v1/content/our-story/core-purpose/${id}`, "DELETE");
            if (data.success) {
                setCorePurpose(corePurpose.filter(c => c.id !== id));
                showToast("Deleted successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to delete", "error");
        }
    };

    // Future Plans
    const handleAddFuturePlan = async () => {
        if (!newFuturePlan.label.trim() || !newFuturePlan.text.trim()) {
            showToast("Label and text are required", "error");
            return;
        }
        if (futurePlans.length >= 12) {
            showToast("Maximum 12 future plans allowed", "error");
            return;
        }
        setSavingFuturePlan(true);
        try {
            const formData = new FormData();
            formData.append("label", newFuturePlan.label);
            formData.append("text", newFuturePlan.text);
            if (newFuturePlanGif) formData.append("gif", newFuturePlanGif);

            const data = await fetchWrapper("/api/v1/content/our-story/future-plans", "POST", formData, true);
            if (data.success) {
                setFuturePlans([...futurePlans, data.data]);
                setNewFuturePlan({ label: "", text: "" });
                setNewFuturePlanGif(null);
                setNewFuturePlanGifPreview("");
                showToast("Future plan added", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to add", "error");
        } finally {
            setSavingFuturePlan(false);
        }
    };

    const handleUpdateFuturePlan = async (id) => {
        if (!editingFuturePlan.label.trim() || !editingFuturePlan.text.trim()) {
            showToast("Label and text are required", "error");
            return;
        }
        setSavingFuturePlan(true);
        try {
            const formData = new FormData();
            formData.append("label", editingFuturePlan.label);
            formData.append("text", editingFuturePlan.text);
            if (editingFuturePlan.gifFile) formData.append("gif", editingFuturePlan.gifFile);

            const data = await fetchWrapper(`/api/v1/content/our-story/future-plans/${id}`, "PUT", formData, true);
            if (data.success) {
                setFuturePlans(futurePlans.map(f => f.id === id ? data.data : f));
                setEditingFuturePlan(null);
                showToast("Future plan updated successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to update", "error");
        } finally {
            setSavingFuturePlan(false);
        }
    };

    const handleDeleteFuturePlan = async (id) => {
        try {
            const data = await fetchWrapper(`/api/v1/content/our-story/future-plans/${id}`, "DELETE");
            if (data.success) {
                setFuturePlans(futurePlans.filter(f => f.id !== id));
                showToast("Deleted successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to delete", "error");
        }
    };

    // Timeline
    const handleAddMilestone = async () => {
        if (!newMilestone.year.trim() || !newMilestone.text.trim()) {
            showToast("Year and text are required", "error");
            return;
        }
        if (timeline.length >= 30) {
            showToast("Maximum 30 milestones allowed", "error");
            return;
        }
        setSavingMilestone(true);
        try {
            const data = await fetchWrapper("/api/v1/content/our-story/timeline", "POST", newMilestone);
            if (data.success) {
                setTimeline([...timeline, data.data]);
                setNewMilestone({ year: "", text: "" });
                showToast("Milestone added", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to add", "error");
        } finally {
            setSavingMilestone(false);
        }
    };

    const handleUpdateMilestone = async (id) => {
        if (!editingMilestone.year.trim() || !editingMilestone.text.trim()) return;
        setSavingMilestone(true);
        try {
            const data = await fetchWrapper(`/api/v1/content/our-story/timeline/${id}`, "PUT", editingMilestone);
            if (data.success) {
                setTimeline(timeline.map(t => t.id === id ? data.data : t));
                setEditingMilestone(null);
                showToast("Updated successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to update", "error");
        } finally {
            setSavingMilestone(false);
        }
    };

    const handleDeleteMilestone = async (id) => {
        try {
            const data = await fetchWrapper(`/api/v1/content/our-story/timeline/${id}`, "DELETE");
            if (data.success) {
                setTimeline(timeline.filter(t => t.id !== id));
                showToast("Deleted successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to delete", "error");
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
        { id: "header", label: "Header", icon: <BsBookHalf size={18} /> },
        { id: "founding", label: "Founding Member", icon: <BsPeople size={18} /> },
        { id: "management", label: "Management", icon: <BsPeople size={18} /> },
        { id: "vmv", label: "Vision/Mission", icon: <BsLightbulb size={18} /> },
        // { id: "coreValues", label: "Core Values", icon: <MdOutlineTextFields size={18} /> },
        { id: "futurePlans", label: "Future Plans", icon: <BsRocket size={18} /> },
        { id: "timeline", label: "Timeline", icon: <BsCalendar3 size={18} /> },
    ];

    return (
        <div className="p-4 w-full mx-auto">
            {/* Header */}
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-800">Our Story Page</h1>
                <p className="text-gray-500 text-sm mt-1">Manage all sections of the Our Story page</p>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 mb-6 border-b border-gray-200 overflow-x-auto pb-1">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center gap-2 px-3 py-2 font-medium text-sm transition-all border-b-2 -mb-0.5 whitespace-nowrap ${activeTab === tab.id
                            ? "text-pink-600 border-pink-600"
                            : "text-gray-500 border-transparent hover:text-gray-700"
                            }`}
                    >
                        {tab.icon}
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* ==================== HEADER TAB ==================== */}
            {activeTab === "header" && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4">Our Story Header</h2>
                    <div className="space-y-4">
                        <div>
                            <label className="text-sm font-medium text-gray-600 mb-1 block">Title *</label>
                            <input
                                type="text"
                                value={header.title}
                                onChange={(e) => setHeader({ ...header, title: e.target.value })}
                                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none"
                                placeholder="Our Story"
                            />
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-600 mb-1 block">Description *</label>
                            <textarea
                                value={header.description}
                                onChange={(e) => setHeader({ ...header, description: e.target.value })}
                                rows={5}
                                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none resize-none"
                                placeholder="Main description..."
                            />
                        </div>
                        <button onClick={handleSaveHeader} disabled={savingHeader} className="flex items-center gap-2 bg-pink-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-pink-700 disabled:opacity-50">
                            {savingHeader ? <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div> : <FiSave size={18} />}
                            Save Header
                        </button>
                    </div>
                </div>
            )}

            {/* ==================== FOUNDING MEMBER TAB ==================== */}
            {activeTab === "founding" && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4">Founding Member Section</h2>
                    <div className="space-y-4">
                        <div>
                            <label className="text-sm font-medium text-gray-600 mb-1 block">Title *</label>
                            <input
                                type="text"
                                value={foundingMember.title}
                                onChange={(e) => setFoundingMember({ ...foundingMember, title: e.target.value })}
                                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none"
                            />
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-600 mb-1 block">Description *</label>
                            <textarea
                                value={foundingMember.description}
                                onChange={(e) => setFoundingMember({ ...foundingMember, description: e.target.value })}
                                rows={6}
                                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none resize-none"
                            />
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-600 mb-2 block">Image</label>
                            {(newFoundingImagePreview || foundingMember.imageUrl) ? (
                                <div className="relative w-full max-w-md h-48 rounded-xl overflow-hidden bg-gray-200">
                                    <img src={newFoundingImagePreview || foundingMember.imageUrl} alt="Founding" className="w-full h-full object-cover" />
                                    <button onClick={() => foundingImageRef.current?.click()} className="absolute bottom-3 right-3 bg-white/90 text-gray-700 px-3 py-2 rounded-lg hover:bg-white flex items-center gap-2">
                                        <FiUpload size={16} /> Change
                                    </button>
                                </div>
                            ) : (
                                <button onClick={() => foundingImageRef.current?.click()} className="w-full max-w-md h-48 flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-xl text-gray-400 hover:border-pink-400 hover:text-pink-600">
                                    <FiImage size={32} /><span className="mt-2">Upload Image</span>
                                </button>
                            )}
                            <input type="file" ref={foundingImageRef} accept="image/*" onChange={(e) => handleImageSelect(e, "founding")} className="hidden" />
                        </div>
                        <button onClick={handleSaveFounding} disabled={savingFounding} className="flex items-center gap-2 bg-pink-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-pink-700 disabled:opacity-50">
                            {savingFounding ? <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div> : <FiSave size={18} />}
                            Save Founding Member
                        </button>
                    </div>
                </div>
            )}

            {/* ==================== MANAGEMENT TEAM TAB ==================== */}
            {activeTab === "management" && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4">Management Team Section</h2>
                    <div className="space-y-4">
                        <div>
                            <label className="text-sm font-medium text-gray-600 mb-1 block">Title *</label>
                            <input
                                type="text"
                                value={managementTeam.title}
                                onChange={(e) => setManagementTeam({ ...managementTeam, title: e.target.value })}
                                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none"
                            />
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-600 mb-1 block">Subtitle</label>
                            <input
                                type="text"
                                value={managementTeam.subtitle}
                                onChange={(e) => setManagementTeam({ ...managementTeam, subtitle: e.target.value })}
                                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none"
                            />
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-600 mb-1 block">Description *</label>
                            <textarea
                                value={managementTeam.description}
                                onChange={(e) => setManagementTeam({ ...managementTeam, description: e.target.value })}
                                rows={5}
                                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none resize-none"
                            />
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-600 mb-2 block">Image</label>
                            {(newManagementImagePreview || managementTeam.imageUrl) ? (
                                <div className="relative w-full max-w-md h-48 rounded-xl overflow-hidden bg-gray-200">
                                    <img src={newManagementImagePreview || managementTeam.imageUrl} alt="Management" className="w-full h-full object-cover" />
                                    <button onClick={() => managementImageRef.current?.click()} className="absolute bottom-3 right-3 bg-white/90 text-gray-700 px-3 py-2 rounded-lg hover:bg-white flex items-center gap-2">
                                        <FiUpload size={16} /> Change
                                    </button>
                                </div>
                            ) : (
                                <button onClick={() => managementImageRef.current?.click()} className="w-full max-w-md h-48 flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-xl text-gray-400 hover:border-pink-400 hover:text-pink-600">
                                    <FiImage size={32} /><span className="mt-2">Upload Image</span>
                                </button>
                            )}
                            <input type="file" ref={managementImageRef} accept="image/*" onChange={(e) => handleImageSelect(e, "management")} className="hidden" />
                        </div>
                        <button onClick={handleSaveManagement} disabled={savingManagement} className="flex items-center gap-2 bg-pink-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-pink-700 disabled:opacity-50">
                            {savingManagement ? <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div> : <FiSave size={18} />}
                            Save Management Team
                        </button>
                    </div>
                </div>
            )}

            {/* ==================== VISION/MISSION/VALUES TAB ==================== */}
            {activeTab === "vmv" && (
                <div className="space-y-4">
                    {visionMissionValues.map((item) => (
                        <div key={item.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                            {editingVMV?.id === item.id ? (
                                <div className="space-y-3">
                                    <input
                                        type="text"
                                        value={editingVMV.title}
                                        onChange={(e) => setEditingVMV({ ...editingVMV, title: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                                        placeholder="Title"
                                    />
                                    <textarea
                                        value={editingVMV.description}
                                        onChange={(e) => setEditingVMV({ ...editingVMV, description: e.target.value })}
                                        rows={4}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg resize-none"
                                        placeholder="Description"
                                    />
                                    <div className="flex gap-2">
                                        <button onClick={() => handleUpdateVMV(item.id)} disabled={savingVMV} className="flex items-center gap-1 px-4 py-2 bg-green-600 text-white rounded-lg text-sm disabled:opacity-50">
                                            {savingVMV ? <div className="animate-spin rounded-full h-3 w-3 border-2 border-white border-t-transparent"></div> : <FiCheck size={14} />} Save
                                        </button>
                                        <button onClick={() => setEditingVMV(null)} className="flex items-center gap-1 px-4 py-2 bg-gray-500 text-white rounded-lg text-sm">
                                            <FiX size={14} /> Cancel
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex items-start justify-between">
                                    <div>
                                        <h3 className="text-lg font-semibold text-pink-700">{item.title}</h3>
                                        <p className="text-gray-600 mt-2">{item.description}</p>
                                    </div>
                                    <button onClick={() => setEditingVMV({ ...item })} className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg">
                                        <FiEdit2 size={18} />
                                    </button>
                                </div>
                            )}
                        </div>
                    ))}

                    {/* Core Values & Core Purpose */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                        {/* Core Values */}
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">Core Values</h3>
                            <div className="space-y-2 mb-4">
                                {coreValues.map((item, index) => (
                                    <div key={item.id} className="flex items-center gap-2 bg-gray-50 rounded-lg p-2">
                                        {editingCoreValue?.id === item.id ? (
                                            <>
                                                <input
                                                    type="text"
                                                    value={editingCoreValue.text}
                                                    onChange={(e) => setEditingCoreValue({ ...editingCoreValue, text: e.target.value })}
                                                    className="flex-1 px-3 py-1 border border-gray-300 rounded-lg text-sm"
                                                />
                                                <button onClick={() => handleUpdateCoreValue(item.id)} className="p-1.5 text-green-600 hover:bg-green-100 rounded-lg"><FiCheck size={16} /></button>
                                                <button onClick={() => setEditingCoreValue(null)} className="p-1.5 text-gray-500 hover:bg-gray-200 rounded-lg"><FiX size={16} /></button>
                                            </>
                                        ) : (
                                            <>
                                                <span className="flex-1 text-gray-700">{item.text}</span>
                                                <button onClick={() => setEditingCoreValue({ ...item })} className="p-1.5 text-blue-600 hover:bg-blue-100 rounded-lg"><FiEdit2 size={14} /></button>
                                                <button onClick={() => handleDeleteCoreValue(item.id)} className="p-1.5 text-red-500 hover:bg-red-100 rounded-lg"><FiTrash2 size={14} /></button>
                                            </>
                                        )}
                                    </div>
                                ))}
                            </div>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={newCoreValue}
                                    onChange={(e) => setNewCoreValue(e.target.value)}
                                    className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm"
                                    placeholder="Add new core value..."
                                />
                                <button onClick={handleAddCoreValue} disabled={savingCoreValue || !newCoreValue.trim()} className="px-4 py-2 bg-pink-600 text-white rounded-lg text-sm disabled:opacity-50">
                                    <FiPlus size={16} />
                                </button>
                            </div>
                        </div>

                        {/* Core Purpose */}
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">Core Purpose</h3>
                            <div className="space-y-2 mb-4">
                                {corePurpose.map((item) => (
                                    <div key={item.id} className="flex items-center gap-2 bg-gray-50 rounded-lg p-2">
                                        {editingCorePurpose?.id === item.id ? (
                                            <>
                                                <input
                                                    type="text"
                                                    value={editingCorePurpose.text}
                                                    onChange={(e) => setEditingCorePurpose({ ...editingCorePurpose, text: e.target.value })}
                                                    className="flex-1 px-3 py-1 border border-gray-300 rounded-lg text-sm"
                                                />
                                                <button onClick={() => handleUpdateCorePurpose(item.id)} className="p-1.5 text-green-600 hover:bg-green-100 rounded-lg"><FiCheck size={16} /></button>
                                                <button onClick={() => setEditingCorePurpose(null)} className="p-1.5 text-gray-500 hover:bg-gray-200 rounded-lg"><FiX size={16} /></button>
                                            </>
                                        ) : (
                                            <>
                                                <span className="flex-1 text-gray-700 text-sm">{item.text}</span>
                                                <button onClick={() => setEditingCorePurpose({ ...item })} className="p-1.5 text-blue-600 hover:bg-blue-100 rounded-lg"><FiEdit2 size={14} /></button>
                                                <button onClick={() => handleDeleteCorePurpose(item.id)} className="p-1.5 text-red-500 hover:bg-red-100 rounded-lg"><FiTrash2 size={14} /></button>
                                            </>
                                        )}
                                    </div>
                                ))}
                            </div>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={newCorePurpose}
                                    onChange={(e) => setNewCorePurpose(e.target.value)}
                                    className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm"
                                    placeholder="Add new core purpose..."
                                />
                                <button onClick={handleAddCorePurpose} disabled={savingCorePurpose || !newCorePurpose.trim()} className="px-4 py-2 bg-pink-600 text-white rounded-lg text-sm disabled:opacity-50">
                                    <FiPlus size={16} />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* ==================== FUTURE PLANS TAB ==================== */}
            {/* ==================== FUTURE PLANS TAB ==================== */}
            {activeTab === "futurePlans" && (
                <div className="space-y-6">
                    {/* Add New */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <FiPlus size={20} className="text-pink-600" /> Add Future Plan
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <label className="text-sm font-medium text-gray-600 mb-1 block">Label *</label>
                                <input
                                    type="text"
                                    value={newFuturePlan.label}
                                    onChange={(e) => setNewFuturePlan({ ...newFuturePlan, label: e.target.value })}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl"
                                    placeholder="e.g., Infrastructure"
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label className="text-sm font-medium text-gray-600 mb-1 block">Text *</label>
                                <input
                                    type="text"
                                    value={newFuturePlan.text}
                                    onChange={(e) => setNewFuturePlan({ ...newFuturePlan, text: e.target.value })}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl"
                                    placeholder="Description of the plan..."
                                />
                            </div>
                        </div>
                        <div className="mt-4 flex items-center gap-4">
                            <div>
                                <label className="text-sm font-medium text-gray-600 mb-1 block">GIF/Image</label>
                                {newFuturePlanGifPreview ? (
                                    <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-gray-200">
                                        <img src={newFuturePlanGifPreview} alt="Preview" className="w-full h-full object-cover" />
                                        <button onClick={() => { setNewFuturePlanGif(null); setNewFuturePlanGifPreview(""); }} className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5"><FiX size={12} /></button>
                                    </div>
                                ) : (
                                    <button onClick={() => futurePlanGifRef.current?.click()} className="w-16 h-16 flex items-center justify-center border-2 border-dashed border-gray-300 rounded-lg text-gray-400 hover:border-pink-400">
                                        <FiUpload size={20} />
                                    </button>
                                )}
                                <input type="file" ref={futurePlanGifRef} accept="image/*,.gif" onChange={(e) => handleImageSelect(e, "futurePlan")} className="hidden" />
                            </div>
                            <button onClick={handleAddFuturePlan} disabled={savingFuturePlan || !newFuturePlan.label || !newFuturePlan.text} className="flex items-center gap-2 bg-pink-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-pink-700 disabled:opacity-50 mt-5">
                                {savingFuturePlan ? <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div> : <FiPlus size={18} />}
                                Add Plan
                            </button>
                        </div>
                    </div>

                    {/* List */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4">Future Plans ({futurePlans.length}/12)</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            <AnimatePresence>
                                {futurePlans.map((plan) => (
                                    <motion.div
                                        key={plan.id}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        className="bg-gray-50 rounded-xl p-4 relative"
                                    >
                                        {editingFuturePlan?.id === plan.id ? (
                                            /* ── Edit Mode ── */
                                            <div className="space-y-3">
                                                <div>
                                                    <label className="text-xs font-medium text-gray-500 mb-1 block">Label *</label>
                                                    <input
                                                        type="text"
                                                        value={editingFuturePlan.label}
                                                        onChange={(e) => setEditingFuturePlan({ ...editingFuturePlan, label: e.target.value })}
                                                        className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-sm"
                                                        placeholder="Label"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="text-xs font-medium text-gray-500 mb-1 block">Text *</label>
                                                    <textarea
                                                        value={editingFuturePlan.text}
                                                        onChange={(e) => setEditingFuturePlan({ ...editingFuturePlan, text: e.target.value })}
                                                        rows={3}
                                                        className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-sm resize-none"
                                                        placeholder="Description"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="text-xs font-medium text-gray-500 mb-1 block">GIF/Image</label>
                                                    <div className="flex items-center gap-3">
                                                        {(editingFuturePlan.gifPreview || editingFuturePlan.gifUrl) && (
                                                            <img
                                                                src={editingFuturePlan.gifPreview || editingFuturePlan.gifUrl}
                                                                alt="gif"
                                                                className="w-12 h-12 rounded-lg object-cover"
                                                            />
                                                        )}
                                                        <button
                                                            onClick={() => {
                                                                const input = document.createElement("input");
                                                                input.type = "file";
                                                                input.accept = "image/*,.gif";
                                                                input.onchange = (e) => {
                                                                    const file = e.target.files?.[0];
                                                                    if (file) {
                                                                        setEditingFuturePlan({
                                                                            ...editingFuturePlan,
                                                                            gifFile: file,
                                                                            gifPreview: URL.createObjectURL(file),
                                                                        });
                                                                    }
                                                                };
                                                                input.click();
                                                            }}
                                                            className="flex items-center gap-1 text-xs px-3 py-1.5 border border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-pink-400 hover:text-pink-600"
                                                        >
                                                            <FiUpload size={12} /> Change Image
                                                        </button>
                                                    </div>
                                                </div>
                                                <div className="flex gap-2 pt-1">
                                                    <button
                                                        onClick={() => handleUpdateFuturePlan(plan.id)}
                                                        disabled={savingFuturePlan}
                                                        className="flex items-center gap-1 px-4 py-1.5 bg-green-600 text-white rounded-lg text-sm disabled:opacity-50"
                                                    >
                                                        {savingFuturePlan ? <div className="animate-spin rounded-full h-3 w-3 border-2 border-white border-t-transparent"></div> : <FiCheck size={14} />}
                                                        Save
                                                    </button>
                                                    <button
                                                        onClick={() => setEditingFuturePlan(null)}
                                                        className="flex items-center gap-1 px-4 py-1.5 bg-gray-500 text-white rounded-lg text-sm"
                                                    >
                                                        <FiX size={14} /> Cancel
                                                    </button>
                                                </div>
                                            </div>
                                        ) : (
                                            /* ── View Mode ── */
                                            <>
                                                <div className="flex items-start justify-between mb-3">
                                                    <div className="flex items-center gap-3">
                                                        {plan.gifUrl && (
                                                            <img src={plan.gifUrl} alt={plan.label} className="w-10 h-10 rounded-lg object-cover" />
                                                        )}
                                                        <span className="text-xs font-semibold uppercase text-pink-600 bg-pink-50 px-2 py-1 rounded-full">
                                                            {plan.label}
                                                        </span>
                                                    </div>
                                                    <div className="flex gap-1 ml-2 flex-shrink-0">
                                                        <button
                                                            onClick={() => setEditingFuturePlan({ ...plan, gifFile: null, gifPreview: "" })}
                                                            className="p-1.5 text-blue-600 hover:bg-blue-100 rounded-lg"
                                                        >
                                                            <FiEdit2 size={14} />
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeleteFuturePlan(plan.id)}
                                                            className="p-1.5 text-red-500 hover:bg-red-100 rounded-lg"
                                                        >
                                                            <FiTrash2 size={14} />
                                                        </button>
                                                    </div>
                                                </div>
                                                <p className="text-gray-600 text-sm">{plan.text}</p>
                                            </>
                                        )}
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        </div>
                        {futurePlans.length === 0 && (
                            <div className="text-center py-12 text-gray-400">
                                <BsRocket size={48} className="mx-auto mb-3 opacity-50" />
                                <p>No future plans added yet</p>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* ==================== TIMELINE TAB ==================== */}
            {activeTab === "timeline" && (
                <div className="space-y-6">
                    {/* Add New */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <FiPlus size={20} className="text-pink-600" /> Add Milestone
                        </h2>
                        <div className="flex gap-4">
                            <div className="w-24">
                                <label className="text-sm font-medium text-gray-600 mb-1 block">Year *</label>
                                <input
                                    type="text"
                                    value={newMilestone.year}
                                    onChange={(e) => setNewMilestone({ ...newMilestone, year: e.target.value })}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl"
                                    placeholder="2024"
                                />
                            </div>
                            <div className="flex-1">
                                <label className="text-sm font-medium text-gray-600 mb-1 block">Milestone Text *</label>
                                <input
                                    type="text"
                                    value={newMilestone.text}
                                    onChange={(e) => setNewMilestone({ ...newMilestone, text: e.target.value })}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl"
                                    placeholder="What happened this year..."
                                />
                            </div>
                            <button onClick={handleAddMilestone} disabled={savingMilestone || !newMilestone.year || !newMilestone.text} className="flex items-center gap-2 bg-pink-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-pink-700 disabled:opacity-50 self-end">
                                {savingMilestone ? <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div> : <FiPlus size={18} />}
                                Add
                            </button>
                        </div>
                    </div>

                    {/* List */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4">Timeline ({timeline.length}/30)</h2>
                        <div className="space-y-2">
                            <AnimatePresence>
                                {timeline.map((item, index) => (
                                    <motion.div key={item.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-4 bg-gray-50 rounded-xl p-3">
                                        {editingMilestone?.id === item.id ? (
                                            <>
                                                <input type="text" value={editingMilestone.year} onChange={(e) => setEditingMilestone({ ...editingMilestone, year: e.target.value })} className="w-20 px-3 py-1.5 border border-gray-300 rounded-lg text-sm" />
                                                <input type="text" value={editingMilestone.text} onChange={(e) => setEditingMilestone({ ...editingMilestone, text: e.target.value })} className="flex-1 px-3 py-1.5 border border-gray-300 rounded-lg text-sm" />
                                                <button onClick={() => handleUpdateMilestone(item.id)} disabled={savingMilestone} className="p-1.5 text-green-600 hover:bg-green-100 rounded-lg"><FiCheck size={16} /></button>
                                                <button onClick={() => setEditingMilestone(null)} className="p-1.5 text-gray-500 hover:bg-gray-200 rounded-lg"><FiX size={16} /></button>
                                            </>
                                        ) : (
                                            <>
                                                <span className="w-16 h-8 bg-pink-700 text-white rounded-lg flex items-center justify-center text-sm font-bold">{item.year}</span>
                                                <span className="flex-1 text-gray-700">{item.text}</span>
                                                <button onClick={() => setEditingMilestone({ ...item })} className="p-1.5 text-blue-600 hover:bg-blue-100 rounded-lg"><FiEdit2 size={14} /></button>
                                                <button onClick={() => handleDeleteMilestone(item.id)} className="p-1.5 text-red-500 hover:bg-red-100 rounded-lg"><FiTrash2 size={14} /></button>
                                            </>
                                        )}
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        </div>
                        {timeline.length === 0 && (
                            <div className="text-center py-12 text-gray-400">
                                <BsCalendar3 size={48} className="mx-auto mb-3 opacity-50" />
                                <p>No milestones added yet</p>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}