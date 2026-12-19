import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiUpload, FiPlus, FiTrash2, FiEdit2, FiSave, FiX, FiCheck } from "react-icons/fi";
import { BsImages, BsCardText, BsAward, BsTrophy } from "react-icons/bs";
import { TbFileCertificate } from "react-icons/tb";
import { useToast } from "../../../Utility/ToastProvider";
import { fetchWrapper } from "../../../Utility/fetchWrapper";

export default function AchievementsPage() {
    const { showToast } = useToast();
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState("header");

    // ==================== STATE ====================
    const [header, setHeader] = useState({ title: "Awards & Achievements", description: "" });
    const [slides, setSlides] = useState([]);
    const [categories, setCategories] = useState([]);

    // Form states - Slides
    const [newSlide, setNewSlide] = useState({ image: null, preview: "", overlayText: "" });
    const [editingSlide, setEditingSlide] = useState(null);
    const [editingSlideImage, setEditingSlideImage] = useState(null);
    const [editingSlideImagePreview, setEditingSlideImagePreview] = useState("");

    // Form states - Items
    const [newItem, setNewItem] = useState({ categoryId: "", title: "", image: null, preview: "" });
    const [editingItem, setEditingItem] = useState(null);
    const [editingItemImage, setEditingItemImage] = useState(null);
    const [editingItemImagePreview, setEditingItemImagePreview] = useState("");

    // Editing category title
    const [editingCategoryTitle, setEditingCategoryTitle] = useState(null);

    // Saving states
    const [savingHeader, setSavingHeader] = useState(false);
    const [savingSlide, setSavingSlide] = useState(false);
    const [savingItem, setSavingItem] = useState(false);
    const [savingCategoryTitle, setSavingCategoryTitle] = useState(false);

    // Refs
    const newSlideImageRef = useRef(null);
    const editSlideImageRef = useRef(null);
    const newItemImageRef = useRef(null);
    const editItemImageRef = useRef(null);

    // ==================== FETCH DATA ====================
    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const data = await fetchWrapper("/api/v1/content/achievements", "GET");
            if (data.success) {
                setHeader(data.data.header);
                setSlides(data.data.slides);
                setCategories(data.data.categories);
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

        if (type === "newSlide") {
            setNewSlide({ ...newSlide, image: file, preview });
        } else if (type === "editSlide") {
            setEditingSlideImage(file);
            setEditingSlideImagePreview(preview);
        } else if (type === "newItem") {
            setNewItem({ ...newItem, image: file, preview });
        } else if (type === "editItem") {
            setEditingItemImage(file);
            setEditingItemImagePreview(preview);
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
            const data = await fetchWrapper("/api/v1/content/achievements/header", "PUT", header);
            if (data.success) {
                showToast("Header updated successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to update header", "error");
        } finally {
            setSavingHeader(false);
        }
    };

    // Slides
    const handleAddSlide = async () => {
        if (!newSlide.image) {
            showToast("Please select an image", "error");
            return;
        }

        setSavingSlide(true);
        try {
            const formData = new FormData();
            formData.append("image", newSlide.image);
            formData.append("overlayText", newSlide.overlayText);

            const data = await fetchWrapper("/api/v1/content/achievements/slides", "POST", formData, true);
            if (data.success) {
                setSlides([...slides, data.data]);
                setNewSlide({ image: null, preview: "", overlayText: "" });
                showToast("Slide added successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to add slide", "error");
        } finally {
            setSavingSlide(false);
        }
    };

    const handleUpdateSlide = async (id) => {
        setSavingSlide(true);
        try {
            const formData = new FormData();
            formData.append("overlayText", editingSlide.overlayText);
            if (editingSlideImage) {
                formData.append("image", editingSlideImage);
            }

            const data = await fetchWrapper(`/api/v1/content/achievements/slides/${id}`, "PUT", formData, true);
            if (data.success) {
                setSlides(slides.map(s => s.id === id ? data.data : s));
                setEditingSlide(null);
                setEditingSlideImage(null);
                setEditingSlideImagePreview("");
                showToast("Slide updated successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to update slide", "error");
        } finally {
            setSavingSlide(false);
        }
    };

    const handleDeleteSlide = async (id) => {
        try {
            const data = await fetchWrapper(`/api/v1/content/achievements/slides/${id}`, "DELETE");
            if (data.success) {
                setSlides(slides.filter(s => s.id !== id));
                showToast("Slide deleted successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to delete slide", "error");
        }
    };

    // Category Title
    const handleUpdateCategoryTitle = async (id) => {
        if (!editingCategoryTitle.sectionTitle.trim()) {
            showToast("Section title is required", "error");
            return;
        }
        setSavingCategoryTitle(true);
        try {
            const data = await fetchWrapper(`/api/v1/content/achievements/categories/${id}`, "PUT", {
                sectionTitle: editingCategoryTitle.sectionTitle,
            });
            if (data.success) {
                setCategories(categories.map(c => c.id === id ? { ...c, sectionTitle: editingCategoryTitle.sectionTitle } : c));
                setEditingCategoryTitle(null);
                showToast("Section title updated successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to update section title", "error");
        } finally {
            setSavingCategoryTitle(false);
        }
    };

    // Items
    const handleAddItem = async () => {
        if (!newItem.categoryId || !newItem.title || !newItem.image) {
            showToast("Category, title, and image are required", "error");
            return;
        }

        setSavingItem(true);
        try {
            const formData = new FormData();
            formData.append("categoryId", newItem.categoryId);
            formData.append("title", newItem.title);
            formData.append("image", newItem.image);

            const data = await fetchWrapper("/api/v1/content/achievements/items", "POST", formData, true);
            if (data.success) {
                // Update the category's items
                setCategories(categories.map(cat => {
                    if (cat.id === parseInt(newItem.categoryId)) {
                        return { ...cat, items: [...cat.items, data.data] };
                    }
                    return cat;
                }));
                setNewItem({ categoryId: "", title: "", image: null, preview: "" });
                showToast("Item added successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to add item", "error");
        } finally {
            setSavingItem(false);
        }
    };

    const handleUpdateItem = async (id, categoryId) => {
        if (!editingItem.title.trim()) {
            showToast("Title is required", "error");
            return;
        }

        setSavingItem(true);
        try {
            const formData = new FormData();
            formData.append("title", editingItem.title);
            if (editingItemImage) {
                formData.append("image", editingItemImage);
            }

            const data = await fetchWrapper(`/api/v1/content/achievements/items/${id}`, "PUT", formData, true);
            if (data.success) {
                setCategories(categories.map(cat => {
                    if (cat.id === categoryId) {
                        return {
                            ...cat,
                            items: cat.items.map(item => item.id === id ? { ...item, ...data.data } : item),
                        };
                    }
                    return cat;
                }));
                setEditingItem(null);
                setEditingItemImage(null);
                setEditingItemImagePreview("");
                showToast("Item updated successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to update item", "error");
        } finally {
            setSavingItem(false);
        }
    };

    const handleDeleteItem = async (id, categoryId) => {
        try {
            const data = await fetchWrapper(`/api/v1/content/achievements/items/${id}`, "DELETE");
            if (data.success) {
                setCategories(categories.map(cat => {
                    if (cat.id === categoryId) {
                        return { ...cat, items: cat.items.filter(item => item.id !== id) };
                    }
                    return cat;
                }));
                showToast("Item deleted successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to delete item", "error");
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
        { id: "header", label: "Header", icon: <BsCardText size={18} /> },
        { id: "slides", label: "Hero Slides", icon: <BsImages size={18} /> },
        { id: "certifications", label: "Industry Certifications", icon: <TbFileCertificate size={18} /> },
        { id: "certificates", label: "Certificates", icon: <BsAward size={18} /> },
        { id: "awards", label: "Awards", icon: <BsTrophy size={18} /> },
    ];

    const getCategoryBySlug = (slug) => categories.find(c => c.slug === slug);
    const industryCerts = getCategoryBySlug("industry-certifications");
    const certificates = getCategoryBySlug("certificates-appreciation");
    const awards = getCategoryBySlug("awards-appreciation");

    const renderCategorySection = (category) => {
        if (!category) return null;

        return (
            <div className="space-y-6">
                {/* Section Title */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4">Section Title</h2>
                    {editingCategoryTitle?.id === category.id ? (
                        <div className="flex gap-2 items-end">
                            <div className="flex-1">
                                <input
                                    type="text"
                                    value={editingCategoryTitle.sectionTitle}
                                    onChange={(e) => setEditingCategoryTitle({ ...editingCategoryTitle, sectionTitle: e.target.value })}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl"
                                />
                            </div>
                            <button onClick={() => handleUpdateCategoryTitle(category.id)} disabled={savingCategoryTitle} className="flex items-center gap-1 px-4 py-2.5 bg-green-600 text-white rounded-xl disabled:opacity-50">
                                {savingCategoryTitle ? <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div> : <FiCheck size={16} />} Save
                            </button>
                            <button onClick={() => setEditingCategoryTitle(null)} className="px-4 py-2.5 bg-gray-500 text-white rounded-xl"><FiX size={16} /></button>
                        </div>
                    ) : (
                        <div className="flex items-center justify-between">
                            <span className="text-lg text-pink-700 font-semibold">{category.sectionTitle}</span>
                            <button onClick={() => setEditingCategoryTitle({ id: category.id, sectionTitle: category.sectionTitle })} className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg"><FiEdit2 size={16} /></button>
                        </div>
                    )}
                </div>

                {/* Add Item */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                        <FiPlus size={20} className="text-pink-600" /> Add New Item
                    </h2>
                    <div className="flex flex-wrap gap-4 items-end">
                        <div>
                            {newItem.preview && newItem.categoryId === String(category.id) ? (
                                <div className="relative w-28 h-28 rounded-xl overflow-hidden bg-gray-200">
                                    <img src={newItem.preview} alt="Preview" className="w-full h-full object-cover" />
                                    <button onClick={() => setNewItem({ ...newItem, image: null, preview: "" })} className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-0.5"><FiX size={10} /></button>
                                </div>
                            ) : (
                                <button onClick={() => { setNewItem({ ...newItem, categoryId: String(category.id) }); newItemImageRef.current?.click(); }} className="w-28 h-28 flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-xl text-gray-400 hover:border-pink-400">
                                    <FiUpload size={20} /><span className="text-xs mt-1">Upload</span>
                                </button>
                            )}
                            <input type="file" ref={newItemImageRef} accept="image/*" onChange={(e) => handleImageSelect(e, "newItem")} className="hidden" />
                        </div>
                        <div className="flex-1 min-w-50">
                            <label className="text-sm font-medium text-gray-600 mb-1 block">Title *</label>
                            <input
                                type="text"
                                value={newItem.categoryId === String(category.id) ? newItem.title : ""}
                                onChange={(e) => setNewItem({ ...newItem, categoryId: String(category.id), title: e.target.value })}
                                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl"
                                placeholder="Award/Certificate title..."
                            />
                        </div>
                        <button onClick={handleAddItem} disabled={savingItem || !newItem.image || !newItem.title || newItem.categoryId !== String(category.id)} className="flex items-center gap-2 bg-pink-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-pink-700 disabled:opacity-50">
                            {savingItem ? <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div> : <FiPlus size={18} />}
                            Add
                        </button>
                    </div>
                </div>

                {/* Items Grid */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4">Items ({category.items?.length || 0}/30)</h2>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                        <AnimatePresence>
                            {category.items?.map((item) => (
                                <motion.div key={item.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="relative group">
                                    {editingItem?.id === item.id ? (
                                        <div className="bg-gray-50 rounded-xl p-2">
                                            <div className="relative w-full h-28 rounded-lg overflow-hidden bg-gray-200 mb-2">
                                                <img src={editingItemImagePreview || editingItem.imageUrl} alt="Edit preview" className="w-full h-full object-cover" />
                                                <button onClick={() => editItemImageRef.current?.click()} className="absolute bottom-1 right-1 bg-white/80 p-1 rounded-lg"><FiUpload size={12} /></button>
                                            </div>
                                            <input type="file" ref={editItemImageRef} accept="image/*" onChange={(e) => handleImageSelect(e, "editItem")} className="hidden" />
                                            <input
                                                type="text"
                                                value={editingItem.title}
                                                onChange={(e) => setEditingItem({ ...editingItem, title: e.target.value })}
                                                className="w-full px-2 py-1 text-xs border border-gray-300 rounded-lg mb-2"
                                                placeholder="Title"
                                            />
                                            <div className="flex gap-1">
                                                <button onClick={() => handleUpdateItem(item.id, category.id)} disabled={savingItem} className="flex-1 p-1.5 bg-green-600 text-white rounded-lg text-xs"><FiCheck size={12} /></button>
                                                <button onClick={() => { setEditingItem(null); setEditingItemImage(null); setEditingItemImagePreview(""); }} className="flex-1 p-1.5 bg-gray-500 text-white rounded-lg text-xs"><FiX size={12} /></button>
                                            </div>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="relative w-full h-32 rounded-xl overflow-hidden bg-gray-200">
                                                <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover" />
                                                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                                    <button onClick={() => { setEditingItem({ ...item }); setEditingItemImagePreview(""); }} className="p-2 bg-white rounded-full text-blue-600"><FiEdit2 size={14} /></button>
                                                    <button onClick={() => handleDeleteItem(item.id, category.id)} className="p-2 bg-white rounded-full text-red-500"><FiTrash2 size={14} /></button>
                                                </div>
                                            </div>
                                            <p className="text-xs text-gray-600 mt-1 text-center line-clamp-2">{item.title}</p>
                                        </>
                                    )}
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                    {(!category.items || category.items.length === 0) && (
                        <div className="text-center py-12 text-gray-400">
                            <BsAward size={48} className="mx-auto mb-3 opacity-50" />
                            <p>No items added yet</p>
                        </div>
                    )}
                </div>
            </div>
        );
    };

    return (
        <div className="p-4 w-full mx-auto">
            {/* Header */}
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-800">Achievements Page</h1>
                <p className="text-gray-500 text-sm mt-1">Manage awards, certifications, and achievements</p>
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

            {/* ==================== HEADER TAB ==================== */}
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
                                placeholder="Awards & Achievements"
                            />
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-600 mb-1 block">Description *</label>
                            <textarea
                                value={header.description}
                                onChange={(e) => setHeader({ ...header, description: e.target.value })}
                                rows={4}
                                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none resize-none"
                                placeholder="Page description..."
                            />
                        </div>
                        <button onClick={handleSaveHeader} disabled={savingHeader} className="flex items-center gap-2 bg-pink-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-pink-700 disabled:opacity-50">
                            {savingHeader ? <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div> : <FiSave size={18} />}
                            Save Header
                        </button>
                    </div>
                </div>
            )}

            {/* ==================== SLIDES TAB ==================== */}
            {activeTab === "slides" && (
                <div className="space-y-6">
                    {/* Add Slide */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <FiPlus size={20} className="text-pink-600" /> Add Hero Slide
                        </h2>
                        <div className="flex flex-wrap gap-4 items-end">
                            <div>
                                {newSlide.preview ? (
                                    <div className="relative w-48 h-28 rounded-xl overflow-hidden bg-gray-200">
                                        <img src={newSlide.preview} alt="Preview" className="w-full h-full object-cover" />
                                        <button onClick={() => setNewSlide({ ...newSlide, image: null, preview: "" })} className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-0.5"><FiX size={12} /></button>
                                    </div>
                                ) : (
                                    <button onClick={() => newSlideImageRef.current?.click()} className="w-48 h-28 flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-xl text-gray-400 hover:border-pink-400">
                                        <FiUpload size={24} /><span className="text-xs mt-1">Select Image</span>
                                    </button>
                                )}
                                <input type="file" ref={newSlideImageRef} accept="image/*" onChange={(e) => handleImageSelect(e, "newSlide")} className="hidden" />
                            </div>
                            <div className="flex-1 min-w-50">
                                <label className="text-sm font-medium text-gray-600 mb-1 block">Overlay Text</label>
                                <input
                                    type="text"
                                    value={newSlide.overlayText}
                                    onChange={(e) => setNewSlide({ ...newSlide, overlayText: e.target.value })}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl"
                                    placeholder="Text displayed over the image..."
                                />
                            </div>
                            <button onClick={handleAddSlide} disabled={savingSlide || !newSlide.image} className="flex items-center gap-2 bg-pink-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-pink-700 disabled:opacity-50">
                                {savingSlide ? <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div> : <FiPlus size={18} />}
                                Add Slide
                            </button>
                        </div>
                    </div>

                    {/* Slides List */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4">Hero Slides ({slides.length}/10)</h2>
                        <div className="space-y-4">
                            <AnimatePresence>
                                {slides.map((slide, index) => (
                                    <motion.div key={slide.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="bg-gray-50 rounded-xl p-4">
                                        {editingSlide?.id === slide.id ? (
                                            <div className="flex flex-wrap gap-4 items-end">
                                                <div className="relative w-40 h-24 rounded-lg overflow-hidden bg-gray-200">
                                                    <img src={editingSlideImagePreview || editingSlide.imageUrl} alt="Edit preview" className="w-full h-full object-cover" />
                                                    <button onClick={() => editSlideImageRef.current?.click()} className="absolute bottom-1 right-1 bg-white/80 p-1 rounded-lg"><FiUpload size={12} /></button>
                                                </div>
                                                <input type="file" ref={editSlideImageRef} accept="image/*" onChange={(e) => handleImageSelect(e, "editSlide")} className="hidden" />
                                                <div className="flex-1 min-w-50">
                                                    <input
                                                        type="text"
                                                        value={editingSlide.overlayText}
                                                        onChange={(e) => setEditingSlide({ ...editingSlide, overlayText: e.target.value })}
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                                                        placeholder="Overlay text..."
                                                    />
                                                </div>
                                                <div className="flex gap-2">
                                                    <button onClick={() => handleUpdateSlide(slide.id)} disabled={savingSlide} className="flex items-center gap-1 px-4 py-2 bg-green-600 text-white rounded-lg text-sm disabled:opacity-50">
                                                        {savingSlide ? <div className="animate-spin rounded-full h-3 w-3 border-2 border-white border-t-transparent"></div> : <FiCheck size={14} />} Save
                                                    </button>
                                                    <button onClick={() => { setEditingSlide(null); setEditingSlideImage(null); setEditingSlideImagePreview(""); }} className="px-4 py-2 bg-gray-500 text-white rounded-lg text-sm">
                                                        <FiX size={14} />
                                                    </button>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="flex gap-4 items-center">
                                                <span className="text-gray-400 text-sm font-medium w-6">#{index + 1}</span>
                                                <img src={slide.imageUrl} alt={`Slide ${index + 1}`} className="w-32 h-20 rounded-lg object-cover" />
                                                <div className="flex-1">
                                                    <p className="text-gray-700 font-medium">{slide.overlayText || <span className="text-gray-400 italic">No overlay text</span>}</p>
                                                </div>
                                                <div className="flex gap-1">
                                                    <button onClick={() => { setEditingSlide({ ...slide }); setEditingSlideImagePreview(""); }} className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg"><FiEdit2 size={16} /></button>
                                                    <button onClick={() => handleDeleteSlide(slide.id)} className="p-2 text-red-500 hover:bg-red-100 rounded-lg"><FiTrash2 size={16} /></button>
                                                </div>
                                            </div>
                                        )}
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                            {slides.length === 0 && (
                                <div className="text-center py-12 text-gray-400">
                                    <BsImages size={48} className="mx-auto mb-3 opacity-50" />
                                    <p>No slides added yet</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* ==================== CATEGORY TABS ==================== */}
            {activeTab === "certifications" && renderCategorySection(industryCerts)}
            {activeTab === "certificates" && renderCategorySection(certificates)}
            {activeTab === "awards" && renderCategorySection(awards)}
        </div>
    );
}