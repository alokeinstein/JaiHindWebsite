import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiUpload, FiPlus, FiTrash2, FiEdit2, FiSave, FiX, FiCheck, FiLink, FiImage } from "react-icons/fi";
import { MdOutlineTextFields } from "react-icons/md";
import { BsPeople } from "react-icons/bs";
import { BiImages } from "react-icons/bi";
import { useToast } from "../../../Utility/ToastProvider";
import { fetchWrapper } from "../../../Utility/fetchWrapper";

export default function OurCSRSection() {
    const { showToast } = useToast();

    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState("content"); // "content" | "workAreas" | "images"

    // ==================== CONTENT STATE ====================
    const [contentData, setContentData] = useState({
        title: "Corporate Social Responsibility",
        companyName: "Jai Hind Auto Tech",
        description: "At Jai Hind Auto Tech, we believe that true progress goes beyond business success — it lies in creating a meaningful impact on communities, promoting sustainable development, and empowering lives through education, health, and environmental care.",
        buttonText: "Explore More",
        buttonLink: "/about-us/csr",
        workAreasTitle: "Core Work Areas",
    });
    const [savingContent, setSavingContent] = useState(false);

    // ==================== WORK AREAS STATE ====================
    const [workAreas, setWorkAreas] = useState([]);
    const [newWorkArea, setNewWorkArea] = useState("");
    const [editingArea, setEditingArea] = useState(null);
    const [editText, setEditText] = useState("");
    const [savingArea, setSavingArea] = useState(false);

    // ==================== IMAGES STATE ====================
    const [csrImages, setCsrImages] = useState([]);
    const [newImageFiles, setNewImageFiles] = useState([]);
    const [newImagePreviews, setNewImagePreviews] = useState([]);
    const [savingImages, setSavingImages] = useState(false);
    const imageInputRef = useRef(null);

    // ==================== FETCH DATA ====================
    useEffect(() => {
        fetchCSRData();
    }, []);

    const fetchCSRData = async () => {
        setLoading(true);
        try {
            const data = await fetchWrapper("/api/v1/content/csr", "GET");

            if (data.success) {
                if (data.data.content) {
                    setContentData(data.data.content);
                }
                if (data.data.workAreas) {
                    setWorkAreas(data.data.workAreas);
                }
                if (data.data.images) {
                    setCsrImages(data.data.images);
                }
            }
        } catch (err) {
            console.log("Using default data:", err);
        } finally {
            setLoading(false);
        }
    };

    // ==================== CONTENT HANDLERS ====================
    const handleSaveContent = async () => {
        if (!contentData.title || !contentData.description) {
            showToast("Please fill required fields", "error");
            return;
        }

        setSavingContent(true);
        try {
            const data = await fetchWrapper("/api/v1/content/csr/content", "PUT", contentData);

            if (data.success) {
                showToast("Content updated successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to update content", "error");
        } finally {
            setSavingContent(false);
        }
    };

    // ==================== WORK AREAS HANDLERS ====================
    const handleAddWorkArea = async () => {
        if (!newWorkArea.trim()) {
            showToast("Please enter work area", "error");
            return;
        }

        if (workAreas.length >= 10) {
            showToast("Maximum 10 work areas allowed", "error");
            return;
        }

        setSavingArea(true);
        try {
            const data = await fetchWrapper("/api/v1/content/csr/work-areas", "POST", {
                text: newWorkArea.trim(),
            });

            if (data.success) {
                setWorkAreas([...workAreas, data.data]);
                setNewWorkArea("");
                showToast("Work area added successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to add work area", "error");
        } finally {
            setSavingArea(false);
        }
    };

    const handleUpdateWorkArea = async (id) => {
        if (!editText.trim()) {
            showToast("Text cannot be empty", "error");
            return;
        }

        try {
            const data = await fetchWrapper(`/api/v1/content/csr/work-areas/${id}`, "PUT", {
                text: editText.trim(),
            });

            if (data.success) {
                setWorkAreas(workAreas.map(area =>
                    area.id === id ? { ...area, text: editText.trim() } : area
                ));
                setEditingArea(null);
                setEditText("");
                showToast("Work area updated successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to update work area", "error");
        }
    };

    const handleDeleteWorkArea = async (id) => {
        if (workAreas.length <= 1) {
            showToast("At least one work area is required", "error");
            return;
        }

        try {
            const data = await fetchWrapper(`/api/v1/content/csr/work-areas/${id}`, "DELETE");

            if (data.success) {
                setWorkAreas(workAreas.filter(area => area.id !== id));
                showToast("Work area deleted successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to delete work area", "error");
        }
    };

    const handleEditStart = (area) => {
        setEditingArea(area.id);
        setEditText(area.text);
    };

    const handleEditCancel = () => {
        setEditingArea(null);
        setEditText("");
    };

    // ==================== IMAGE HANDLERS ====================
    const handleImageSelect = (e) => {
        const files = Array.from(e.target.files || []);
        if (files.length === 0) return;

        const validFiles = files.filter(file => {
            if (!file.type.startsWith("image/")) {
                showToast(`${file.name} is not an image`, "error");
                return false;
            }
            if (file.size > 5 * 1024 * 1024) {
                showToast(`${file.name} exceeds 5MB limit`, "error");
                return false;
            }
            return true;
        });

        const totalCount = csrImages.length + newImageFiles.length + validFiles.length;
        if (totalCount > 6) {
            showToast("Maximum 6 images allowed", "error");
            return;
        }

        setNewImageFiles([...newImageFiles, ...validFiles]);
        setNewImagePreviews([...newImagePreviews, ...validFiles.map(f => URL.createObjectURL(f))]);
    };

    const handleRemoveNewImage = (index) => {
        setNewImageFiles(newImageFiles.filter((_, i) => i !== index));
        setNewImagePreviews(newImagePreviews.filter((_, i) => i !== index));
    };

    const handleUploadImages = async () => {
        if (newImageFiles.length === 0) {
            showToast("Please select images to upload", "error");
            return;
        }

        setSavingImages(true);
        try {
            const formData = new FormData();
            newImageFiles.forEach(file => {
                formData.append("images", file);
            });

            const data = await fetchWrapper("/api/v1/content/csr/images", "POST", formData, true);

            if (data.success) {
                setCsrImages([...csrImages, ...data.data]);
                setNewImageFiles([]);
                setNewImagePreviews([]);
                showToast("Images uploaded successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to upload images", "error");
        } finally {
            setSavingImages(false);
        }
    };

    const handleDeleteImage = async (id) => {
        if (csrImages.length <= 1) {
            showToast("At least one image is required", "error");
            return;
        }

        try {
            const data = await fetchWrapper(`/api/v1/content/csr/images/${id}`, "DELETE");

            if (data.success) {
                setCsrImages(csrImages.filter(img => img.id !== id));
                showToast("Image deleted successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to delete image", "error");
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

    return (
        <div className="p-4 w-full mx-auto">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">CSR Section</h1>
                    <p className="text-gray-500 text-sm mt-1">
                        Manage Corporate Social Responsibility content
                    </p>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 mb-6 border-b border-gray-200">
                {[
                    { id: "content", label: "Content", icon: <MdOutlineTextFields size={18} /> },
                    { id: "workAreas", label: "Work Areas", icon: <BsPeople size={18} /> },
                    { id: "images", label: "Images", icon: <BiImages size={18} /> },
                ].map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center gap-2 px-4 py-2.5 font-medium text-sm transition-all border-b-2 -mb-0.5 ${activeTab === tab.id
                            ? "text-pink-600 border-pink-600"
                            : "text-gray-500 border-transparent hover:text-gray-700"
                            }`}
                    >
                        {tab.icon}
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* ==================== CONTENT TAB ==================== */}
            {activeTab === "content" && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                        <MdOutlineTextFields size={22} className="text-pink-600" />
                        Section Content
                    </h2>

                    <div className="space-y-4">
                        {/* Main Title */}
                        <div>
                            <label className="text-sm font-medium text-gray-600 mb-1 block">
                                Main Title *
                            </label>
                            <input
                                type="text"
                                value={contentData.title}
                                onChange={(e) => setContentData({ ...contentData, title: e.target.value })}
                                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition"
                                placeholder="Corporate Social Responsibility"
                            />
                        </div>

                        {/* Company Name */}
                        <div>
                            <label className="text-sm font-medium text-gray-600 mb-1 block">
                                Company Name <span className="text-pink-600">(Highlighted in pink)</span>
                            </label>
                            <input
                                type="text"
                                value={contentData.companyName}
                                onChange={(e) => setContentData({ ...contentData, companyName: e.target.value })}
                                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition"
                                placeholder="Jai Hind Auto Tech"
                            />
                        </div>

                        {/* Description */}
                        <div>
                            <label className="text-sm font-medium text-gray-600 mb-1 block">
                                Description *
                            </label>
                            <textarea
                                value={contentData.description}
                                onChange={(e) => setContentData({ ...contentData, description: e.target.value })}
                                rows={4}
                                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition resize-none"
                                placeholder="Description about CSR initiatives..."
                            />
                        </div>

                        {/* Work Areas Title */}
                        <div>
                            <label className="text-sm font-medium text-gray-600 mb-1 block">
                                Work Areas Section Title
                            </label>
                            <input
                                type="text"
                                value={contentData.workAreasTitle}
                                onChange={(e) => setContentData({ ...contentData, workAreasTitle: e.target.value })}
                                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition"
                                placeholder="Core Work Areas"
                            />
                        </div>

                        {/* Button Settings */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="text-sm font-medium text-gray-600 mb-1 block">
                                    Button Text
                                </label>
                                <input
                                    type="text"
                                    value={contentData.buttonText}
                                    onChange={(e) => setContentData({ ...contentData, buttonText: e.target.value })}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition"
                                    placeholder="Explore More"
                                />
                            </div>
                            <div>
                                <label className="text-sm font-medium text-gray-600 mb-1 block">
                                    Button Link
                                </label>
                                <div className="relative">
                                    <FiLink className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                                    <input
                                        type="text"
                                        value={contentData.buttonLink}
                                        onChange={(e) => setContentData({ ...contentData, buttonLink: e.target.value })}
                                        className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition"
                                        placeholder="/about-us/csr"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Preview */}
                        <div className="mt-6 p-4 bg-gray-50 rounded-xl">
                            <p className="text-xs text-gray-400 mb-3">Preview:</p>
                            <h3 className="text-xl font-bold text-blue-950 mb-2">{contentData.title}</h3>
                            <p className="text-gray-700 text-sm">
                                At <span className="font-semibold text-pink-700">{contentData.companyName}</span>,
                                {contentData.description.replace(`At ${contentData.companyName},`, "")}
                            </p>
                        </div>

                        {/* Save Button */}
                        <button
                            onClick={handleSaveContent}
                            disabled={savingContent}
                            className="flex items-center justify-center gap-2 bg-pink-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                        >
                            {savingContent ? (
                                <>
                                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                                    <span>Saving...</span>
                                </>
                            ) : (
                                <>
                                    <FiSave size={18} />
                                    <span>Save Content</span>
                                </>
                            )}
                        </button>
                    </div>
                </div>
            )}

            {/* ==================== WORK AREAS TAB ==================== */}
            {activeTab === "workAreas" && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                        <BsPeople size={20} className="text-pink-600" />
                        Core Work Areas ({workAreas.length}/10)
                    </h2>

                    {/* Add New Work Area */}
                    <div className="flex gap-2 mb-6">
                        <input
                            type="text"
                            value={newWorkArea}
                            onChange={(e) => setNewWorkArea(e.target.value)}
                            placeholder="Enter new work area..."
                            className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition"
                            onKeyDown={(e) => e.key === "Enter" && !savingArea && handleAddWorkArea()}
                            disabled={savingArea}
                        />
                        <button
                            onClick={handleAddWorkArea}
                            disabled={!newWorkArea.trim() || savingArea}
                            className="flex items-center gap-1 bg-pink-600 text-white px-4 py-2.5 rounded-xl hover:bg-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
                        >
                            {savingArea ? (
                                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                            ) : (
                                <FiPlus size={18} />
                            )}
                            <span className="hidden sm:inline">Add</span>
                        </button>
                    </div>

                    {/* Work Areas List */}
                    <div className="space-y-2">
                        <AnimatePresence>
                            {workAreas.map((area, index) => (
                                <motion.div
                                    key={area.id}
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    className="group flex items-center gap-3 bg-gray-50 rounded-xl p-3 hover:bg-gray-100 transition"
                                >
                                    {/* Index */}
                                    <span className="flex items-center justify-center w-7 h-7 bg-pink-100 text-pink-600 rounded-full text-sm font-semibold shrink-0">
                                        {index + 1}
                                    </span>

                                    {/* Text or Edit Input */}
                                    {editingArea === area.id ? (
                                        <input
                                            type="text"
                                            value={editText}
                                            onChange={(e) => setEditText(e.target.value)}
                                            className="flex-1 px-3 py-1.5 border border-pink-300 rounded-lg focus:ring-2 focus:ring-pink-500 outline-none text-sm"
                                            autoFocus
                                            onKeyDown={(e) => {
                                                if (e.key === "Enter") handleUpdateWorkArea(area.id);
                                                if (e.key === "Escape") handleEditCancel();
                                            }}
                                        />
                                    ) : (
                                        <span className="flex-1 text-gray-700">{area.text}</span>
                                    )}

                                    {/* Actions */}
                                    <div className="flex items-center gap-1 shrink-0">
                                        {editingArea === area.id ? (
                                            <>
                                                <button
                                                    onClick={() => handleUpdateWorkArea(area.id)}
                                                    className="p-1.5 text-green-600 hover:bg-green-100 rounded-lg transition"
                                                >
                                                    <FiCheck size={16} />
                                                </button>
                                                <button
                                                    onClick={handleEditCancel}
                                                    className="p-1.5 text-gray-500 hover:bg-gray-200 rounded-lg transition"
                                                >
                                                    <FiX size={16} />
                                                </button>
                                            </>
                                        ) : (
                                            <>
                                                <button
                                                    onClick={() => handleEditStart(area)}
                                                    className="p-1.5 text-blue-600 hover:bg-blue-100 rounded-lg transition opacity-0 group-hover:opacity-100"
                                                >
                                                    <FiEdit2 size={16} />
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteWorkArea(area.id)}
                                                    className="p-1.5 text-red-500 hover:bg-red-100 rounded-lg transition opacity-0 group-hover:opacity-100"
                                                >
                                                    <FiTrash2 size={16} />
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>

                        {workAreas.length === 0 && (
                            <div className="text-center py-8 text-gray-400">
                                <BsPeople size={40} className="mx-auto mb-2 opacity-50" />
                                <p>No work areas added yet</p>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* ==================== IMAGES TAB ==================== */}
            {activeTab === "images" && (
                <div className="space-y-6">
                    {/* Upload New Images */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <FiPlus size={20} className="text-pink-600" />
                            Upload New Images
                        </h2>

                        <div className="space-y-4">
                            {/* New Image Previews */}
                            {newImagePreviews.length > 0 && (
                                <div className="flex flex-wrap gap-3 p-4 bg-gray-50 rounded-xl">
                                    {newImagePreviews.map((preview, index) => (
                                        <div key={index} className="relative w-32 h-24 rounded-lg overflow-hidden group">
                                            <img src={preview} alt={`New ${index}`} className="w-full h-full object-cover" />
                                            <button
                                                onClick={() => handleRemoveNewImage(index)}
                                                className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition"
                                            >
                                                <FiX size={12} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}

                            <div className="flex items-center gap-4">
                                <button
                                    onClick={() => imageInputRef.current?.click()}
                                    className="flex items-center gap-2 px-4 py-2.5 border-2 border-dashed border-gray-300 rounded-xl text-gray-500 hover:border-pink-400 hover:text-pink-600 transition"
                                >
                                    <FiUpload size={18} />
                                    Select Images
                                </button>
                                <input
                                    type="file"
                                    ref={imageInputRef}
                                    accept="image/*"
                                    multiple
                                    onChange={handleImageSelect}
                                    className="hidden"
                                />
                                <p className="text-xs text-gray-400">Max 6 images total, 5MB each</p>
                            </div>

                            {newImageFiles.length > 0 && (
                                <button
                                    onClick={handleUploadImages}
                                    disabled={savingImages}
                                    className="flex items-center justify-center gap-2 bg-pink-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                                >
                                    {savingImages ? (
                                        <>
                                            <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                                            <span>Uploading...</span>
                                        </>
                                    ) : (
                                        <>
                                            <FiUpload size={18} />
                                            <span>Upload {newImageFiles.length} Image{newImageFiles.length > 1 ? "s" : ""}</span>
                                        </>
                                    )}
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Existing Images */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <BiImages size={20} className="text-pink-600" />
                            CSR Images ({csrImages.length}/6)
                        </h2>

                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                            <AnimatePresence>
                                {csrImages.map((img, index) => (
                                    <motion.div
                                        key={img.id}
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.9 }}
                                        className="relative group aspect-4/3 rounded-xl overflow-hidden bg-gray-100"
                                    >
                                        <img
                                            src={img.url}
                                            alt={`CSR ${index + 1}`}
                                            className="w-full h-full object-cover"
                                        />

                                        {/* Delete Button */}
                                        <button
                                            onClick={() => handleDeleteImage(img.id)}
                                            className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition shadow-lg"
                                        >
                                            <FiTrash2 size={14} />
                                        </button>

                                        {/* Index Badge */}
                                        <span className="absolute bottom-2 left-2 px-2 py-1 bg-black/60 text-white text-xs font-medium rounded">
                                            #{index + 1}
                                        </span>
                                    </motion.div>
                                ))}
                            </AnimatePresence>

                            {csrImages.length === 0 && (
                                <div className="col-span-full text-center py-12 text-gray-400">
                                    <BiImages size={48} className="mx-auto mb-3 opacity-50" />
                                    <p>No CSR images added yet</p>
                                    <p className="text-sm mt-1">Upload images to showcase CSR activities</p>
                                </div>
                            )}
                        </div>

                        {csrImages.length > 0 && (
                            <p className="text-xs text-gray-400 mt-4 text-center">
                                Images will be displayed in a responsive grid on the website
                            </p>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}