import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiPlus, FiTrash2, FiEdit2, FiSave, FiX, FiCheck } from "react-icons/fi";
import { MdOutlineTextFields } from "react-icons/md";
import { AiOutlineStar } from "react-icons/ai";
import { FaQuoteLeft } from "react-icons/fa";
import { useToast } from "../../../Utility/ToastProvider";
import { fetchWrapper } from "../../../Utility/fetchWrapper";

export default function TestimonialsSection() {
    const { showToast } = useToast();

    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState("header"); // "header" | "testimonials"

    // ==================== HEADER STATE ====================
    const [headerData, setHeaderData] = useState({
        title: "Our Testimonials",
    });
    const [savingHeader, setSavingHeader] = useState(false);

    // ==================== TESTIMONIALS STATE ====================
    const [testimonials, setTestimonials] = useState([]);
    const [newTestimonial, setNewTestimonial] = useState({ name: "", designation: "", text: "" });
    const [editingTestimonial, setEditingTestimonial] = useState(null);
    const [savingTestimonial, setSavingTestimonial] = useState(false);

    // ==================== FETCH DATA ====================
    useEffect(() => {
        fetchTestimonialsData();
    }, []);

    const fetchTestimonialsData = async () => {
        setLoading(true);
        try {
            const data = await fetchWrapper("/api/v1/content/testimonials", "GET");

            if (data.success) {
                if (data.data.header) {
                    setHeaderData(data.data.header);
                }
                if (data.data.testimonials) {
                    setTestimonials(data.data.testimonials);
                }
            }
        } catch (err) {
            console.log("Using default data:", err);
        } finally {
            setLoading(false);
        }
    };

    // ==================== HEADER HANDLERS ====================
    const handleSaveHeader = async () => {
        if (!headerData.title) {
            showToast("Please enter a title", "error");
            return;
        }

        setSavingHeader(true);
        try {
            const data = await fetchWrapper("/api/v1/content/testimonials/header", "PUT", headerData);

            if (data.success) {
                showToast("Header updated successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to update header", "error");
        } finally {
            setSavingHeader(false);
        }
    };

    // ==================== TESTIMONIAL HANDLERS ====================
    const handleAddTestimonial = async () => {
        if (!newTestimonial.name || !newTestimonial.text) {
            showToast("Please fill name and testimonial text", "error");
            return;
        }

        if (testimonials.length >= 20) {
            showToast("Maximum 20 testimonials allowed", "error");
            return;
        }

        setSavingTestimonial(true);
        try {
            const data = await fetchWrapper("/api/v1/content/testimonials", "POST", newTestimonial);

            if (data.success) {
                setTestimonials([...testimonials, data.data]);
                setNewTestimonial({ name: "", designation: "", text: "" });
                showToast("Testimonial added successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to add testimonial", "error");
        } finally {
            setSavingTestimonial(false);
        }
    };

    const handleUpdateTestimonial = async (id) => {
        if (!editingTestimonial.name || !editingTestimonial.text) {
            showToast("Please fill name and testimonial text", "error");
            return;
        }

        setSavingTestimonial(true);
        try {
            const data = await fetchWrapper(`/api/v1/content/testimonials/${id}`, "PUT", {
                name: editingTestimonial.name,
                designation: editingTestimonial.designation || "",
                text: editingTestimonial.text,
            });

            if (data.success) {
                setTestimonials(testimonials.map(t => t.id === id ? data.data : t));
                setEditingTestimonial(null);
                showToast("Testimonial updated successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to update testimonial", "error");
        } finally {
            setSavingTestimonial(false);
        }
    };

    const handleDeleteTestimonial = async (id) => {
        if (testimonials.length <= 1) {
            showToast("At least one testimonial is required", "error");
            return;
        }

        try {
            const data = await fetchWrapper(`/api/v1/content/testimonials/${id}`, "DELETE");

            if (data.success) {
                setTestimonials(testimonials.filter(t => t.id !== id));
                showToast("Testimonial deleted successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to delete testimonial", "error");
        }
    };

    const handleEditStart = (testimonial) => {
        setEditingTestimonial({ ...testimonial });
    };

    const handleEditCancel = () => {
        setEditingTestimonial(null);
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
                    <h1 className="text-2xl font-bold text-gray-800">Testimonials</h1>
                    <p className="text-gray-500 text-sm mt-1">
                        Manage customer testimonials and reviews
                    </p>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 mb-6 border-b border-gray-200">
                {[
                    { id: "header", label: "Header", icon: <MdOutlineTextFields size={18} /> },
                    { id: "testimonials", label: "Testimonials", icon: <AiOutlineStar size={18} /> },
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

            {/* ==================== HEADER TAB ==================== */}
            {activeTab === "header" && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                        <MdOutlineTextFields size={22} className="text-pink-600" />
                        Section Header
                    </h2>

                    <div className="space-y-4">
                        {/* Title */}
                        <div>
                            <label className="text-sm font-medium text-gray-600 mb-1 block">
                                Section Title *
                            </label>
                            <input
                                type="text"
                                value={headerData.title}
                                onChange={(e) => setHeaderData({ ...headerData, title: e.target.value })}
                                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition"
                                placeholder="Our Testimonials"
                            />
                        </div>

                        {/* Preview */}
                        <div className="mt-6 p-6 bg-linear-to-b from-gray-100 to-gray-300 rounded-xl text-center">
                            <h3 className="text-2xl font-bold text-gray-900">{headerData.title || "Section Title"}</h3>
                        </div>

                        {/* Save Button */}
                        <button
                            onClick={handleSaveHeader}
                            disabled={savingHeader}
                            className="flex items-center justify-center gap-2 bg-pink-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                        >
                            {savingHeader ? (
                                <>
                                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                                    <span>Saving...</span>
                                </>
                            ) : (
                                <>
                                    <FiSave size={18} />
                                    <span>Save Header</span>
                                </>
                            )}
                        </button>
                    </div>
                </div>
            )}

            {/* ==================== TESTIMONIALS TAB ==================== */}
            {activeTab === "testimonials" && (
                <div className="space-y-6">
                    {/* Add New Testimonial */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <FiPlus size={20} className="text-pink-600" />
                            Add New Testimonial
                        </h2>

                        <div className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="text-sm font-medium text-gray-600 mb-1 block">Name *</label>
                                    <input
                                        type="text"
                                        value={newTestimonial.name}
                                        onChange={(e) => setNewTestimonial({ ...newTestimonial, name: e.target.value })}
                                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition"
                                        placeholder="e.g., Mr. John Doe"
                                    />
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-600 mb-1 block">Designation / Company</label>
                                    <input
                                        type="text"
                                        value={newTestimonial.designation}
                                        onChange={(e) => setNewTestimonial({ ...newTestimonial, designation: e.target.value })}
                                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition"
                                        placeholder="e.g., CEO, ABC Company"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="text-sm font-medium text-gray-600 mb-1 block">Testimonial Text *</label>
                                <textarea
                                    value={newTestimonial.text}
                                    onChange={(e) => setNewTestimonial({ ...newTestimonial, text: e.target.value })}
                                    rows={4}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition resize-none"
                                    placeholder="What did they say about your company..."
                                />
                            </div>

                            <button
                                onClick={handleAddTestimonial}
                                disabled={savingTestimonial || !newTestimonial.name || !newTestimonial.text}
                                className="flex items-center justify-center gap-2 bg-pink-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                            >
                                {savingTestimonial ? (
                                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                                ) : (
                                    <FiPlus size={18} />
                                )}
                                <span>Add Testimonial</span>
                            </button>
                        </div>
                    </div>

                    {/* Testimonials List */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <AiOutlineStar size={20} className="text-pink-600" />
                            All Testimonials ({testimonials.length}/20)
                        </h2>

                        <div className="space-y-4">
                            <AnimatePresence>
                                {testimonials.map((testimonial, index) => (
                                    <motion.div
                                        key={testimonial.id}
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, x: -20 }}
                                        className="p-4 bg-gray-50 rounded-xl"
                                    >
                                        {editingTestimonial?.id === testimonial.id ? (
                                            /* Edit Mode */
                                            <div className="space-y-3">
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                    <input
                                                        type="text"
                                                        value={editingTestimonial.name}
                                                        onChange={(e) => setEditingTestimonial({ ...editingTestimonial, name: e.target.value })}
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                                                        placeholder="Name"
                                                    />
                                                    <input
                                                        type="text"
                                                        value={editingTestimonial.designation || ""}
                                                        onChange={(e) => setEditingTestimonial({ ...editingTestimonial, designation: e.target.value })}
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                                                        placeholder="Designation / Company"
                                                    />
                                                </div>
                                                <textarea
                                                    value={editingTestimonial.text}
                                                    onChange={(e) => setEditingTestimonial({ ...editingTestimonial, text: e.target.value })}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm resize-none"
                                                    rows={3}
                                                    placeholder="Testimonial text"
                                                />
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => handleUpdateTestimonial(testimonial.id)}
                                                        disabled={savingTestimonial}
                                                        className="flex items-center gap-1 px-4 py-2 bg-green-600 text-white rounded-lg text-sm disabled:opacity-50"
                                                    >
                                                        {savingTestimonial ? (
                                                            <div className="animate-spin rounded-full h-3 w-3 border-2 border-white border-t-transparent"></div>
                                                        ) : (
                                                            <FiCheck size={14} />
                                                        )}
                                                        Save
                                                    </button>
                                                    <button
                                                        onClick={handleEditCancel}
                                                        className="flex items-center gap-1 px-4 py-2 bg-gray-500 text-white rounded-lg text-sm"
                                                    >
                                                        <FiX size={14} /> Cancel
                                                    </button>
                                                </div>
                                            </div>
                                        ) : (
                                            /* View Mode */
                                            <div className="flex gap-4">
                                                {/* Quote Icon */}
                                                <div className="shrink-0">
                                                    <div className="w-10 h-10 bg-pink-100 text-pink-600 rounded-full flex items-center justify-center">
                                                        <FaQuoteLeft size={16} />
                                                    </div>
                                                </div>

                                                {/* Content */}
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-start justify-between gap-2 mb-2">
                                                        <div>
                                                            <span className="inline-block px-2 py-0.5 bg-pink-100 text-pink-600 text-xs font-medium rounded-full mb-1">
                                                                #{index + 1}
                                                            </span>
                                                            <h3 className="font-semibold text-gray-800">{testimonial.name}</h3>
                                                            {testimonial.designation && (
                                                                <p className="text-xs text-gray-500">{testimonial.designation}</p>
                                                            )}
                                                        </div>
                                                        <div className="flex gap-1 shrink-0">
                                                            <button
                                                                onClick={() => handleEditStart(testimonial)}
                                                                className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition"
                                                            >
                                                                <FiEdit2 size={16} />
                                                            </button>
                                                            <button
                                                                onClick={() => handleDeleteTestimonial(testimonial.id)}
                                                                className="p-2 text-red-500 hover:bg-red-100 rounded-lg transition"
                                                            >
                                                                <FiTrash2 size={16} />
                                                            </button>
                                                        </div>
                                                    </div>
                                                    <p className="text-sm text-gray-600 italic">"{testimonial.text}"</p>
                                                </div>
                                            </div>
                                        )}
                                    </motion.div>
                                ))}
                            </AnimatePresence>

                            {testimonials.length === 0 && (
                                <div className="text-center py-12 text-gray-400">
                                    <AiOutlineStar size={48} className="mx-auto mb-3 opacity-50" />
                                    <p>No testimonials added yet</p>
                                    <p className="text-sm mt-1">Add customer reviews to showcase</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Preview */}
                    {testimonials.length > 0 && (
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                            <h2 className="text-lg font-semibold text-gray-800 mb-4">
                                Card Preview
                            </h2>
                            <div className="bg-linear-to-b from-gray-100 to-gray-300 rounded-xl p-8">
                                <div className="max-w-md mx-auto bg-white rounded-2xl p-6 shadow-xl text-center">
                                    <div className="flex justify-center mb-4">
                                        <div className="bg-pink-700 text-white p-3 rounded-full">
                                            <FaQuoteLeft size={20} />
                                        </div>
                                    </div>
                                    <p className="text-gray-700 italic mb-4">"{testimonials[0].text}"</p>
                                    <h4 className="font-semibold text-pink-700">{testimonials[0].name}</h4>
                                    {testimonials[0].designation && (
                                        <p className="text-sm text-gray-500">{testimonials[0].designation}</p>
                                    )}
                                </div>
                            </div>
                            <p className="text-xs text-gray-400 mt-3 text-center">
                                This is how testimonials appear in the 3D carousel
                            </p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}