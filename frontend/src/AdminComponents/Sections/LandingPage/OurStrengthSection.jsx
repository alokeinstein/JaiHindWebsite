import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiUpload, FiPlus, FiTrash2, FiEdit2, FiSave, FiX, FiCheck, FiLink } from "react-icons/fi";
import { MdOutlineTextFields } from "react-icons/md";
import { FiAward } from "react-icons/fi";
import { useToast } from "../../../Utility/ToastProvider";
import { fetchWrapper } from "../../../Utility/fetchWrapper";

export default function OurStrengthSection() {
    const { showToast } = useToast();

    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState("header"); // "header" | "cards"

    // ==================== HEADER STATE ====================
    const [headerData, setHeaderData] = useState({
        title: "Engineering For Excellence",
        highlightedText: "Jai Hind Auto Tech is an IATF/ EMS/OH&S/EnMS certified company.",
        description: "Our strength lies in our diversified expertise, innovation-driven approach, and unwavering commitment to quality. Together, we deliver excellence across multiple engineering and manufacturing verticals.",
    });
    const [savingHeader, setSavingHeader] = useState(false);

    // ==================== STRENGTH CARDS STATE ====================
    const [strengthCards, setStrengthCards] = useState([]);
    const [editingCard, setEditingCard] = useState(null);
    const [newCard, setNewCard] = useState({ title: "", description: "", link: "" });
    const [cardImageFile, setCardImageFile] = useState(null);
    const [cardImagePreview, setCardImagePreview] = useState(null);
    const [savingCard, setSavingCard] = useState(false);
    const cardImageRef = useRef(null);

    // ==================== FETCH DATA ====================
    useEffect(() => {
        fetchStrengthData();
    }, []);

    const fetchStrengthData = async () => {
        setLoading(true);
        try {
            const data = await fetchWrapper("/api/v1/content/our-strength", "GET");

            if (data.success) {
                if (data.data.header) {
                    setHeaderData(data.data.header);
                }
                if (data.data.cards) {
                    setStrengthCards(data.data.cards);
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
        setSavingHeader(true);
        try {
            const data = await fetchWrapper("/api/v1/content/our-strength/header", "PUT", headerData);

            if (data.success) {
                showToast("Header updated successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to update header", "error");
        } finally {
            setSavingHeader(false);
        }
    };

    // ==================== CARD HANDLERS ====================
    const handleCardImageSelect = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!file.type.startsWith("image/")) {
            showToast("Please select an image file", "error");
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            showToast("Image must be less than 5MB", "error");
            return;
        }

        setCardImageFile(file);
        setCardImagePreview(URL.createObjectURL(file));
    };

    const handleAddCard = async () => {
        if (!newCard.title || !newCard.description) {
            showToast("Please fill title and description", "error");
            return;
        }

        if (strengthCards.length >= 6) {
            showToast("Maximum 6 strength cards allowed", "error");
            return;
        }

        setSavingCard(true);
        try {
            const formData = new FormData();
            formData.append("title", newCard.title);
            formData.append("description", newCard.description);
            formData.append("link", newCard.link || "");
            if (cardImageFile) {
                formData.append("image", cardImageFile);
            }

            const data = await fetchWrapper("/api/v1/content/our-strength/cards", "POST", formData, true);

            if (data.success) {
                setStrengthCards([...strengthCards, data.data]);
                setNewCard({ title: "", description: "", link: "" });
                setCardImageFile(null);
                setCardImagePreview(null);
                showToast("Card added successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to add card", "error");
        } finally {
            setSavingCard(false);
        }
    };

    const handleUpdateCard = async (id) => {
        if (!editingCard.title || !editingCard.description) {
            showToast("Please fill title and description", "error");
            return;
        }

        setSavingCard(true);
        try {
            const formData = new FormData();
            formData.append("title", editingCard.title);
            formData.append("description", editingCard.description);
            formData.append("link", editingCard.link || "");
            if (cardImageFile) {
                formData.append("image", cardImageFile);
            }

            const data = await fetchWrapper(`/api/v1/content/our-strength/cards/${id}`, "PUT", formData, true);

            if (data.success) {
                setStrengthCards(strengthCards.map(c => c.id === id ? data.data : c));
                setEditingCard(null);
                setCardImageFile(null);
                setCardImagePreview(null);
                showToast("Card updated successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to update card", "error");
        } finally {
            setSavingCard(false);
        }
    };

    const handleDeleteCard = async (id) => {
        if (strengthCards.length <= 1) {
            showToast("At least one card is required", "error");
            return;
        }

        try {
            const data = await fetchWrapper(`/api/v1/content/our-strength/cards/${id}`, "DELETE");

            if (data.success) {
                setStrengthCards(strengthCards.filter(c => c.id !== id));
                showToast("Card deleted successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to delete card", "error");
        }
    };

    const handleEditStart = (card) => {
        setEditingCard({ ...card });
        setCardImagePreview(card.image);
    };

    const handleEditCancel = () => {
        setEditingCard(null);
        setCardImageFile(null);
        setCardImagePreview(null);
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
                    <h1 className="text-2xl font-bold text-gray-800">Our Strength</h1>
                    <p className="text-gray-500 text-sm mt-1">
                        Manage section header and strength cards
                    </p>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 mb-6 border-b border-gray-200">
                {[
                    { id: "header", label: "Header", icon: <MdOutlineTextFields size={18} /> },
                    { id: "cards", label: "Strength Cards", icon: <FiAward size={18} /> },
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
                                Title
                            </label>
                            <input
                                type="text"
                                value={headerData.title}
                                onChange={(e) => setHeaderData({ ...headerData, title: e.target.value })}
                                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition"
                                placeholder="Engineering For Excellence"
                            />
                        </div>

                        {/* Highlighted Text */}
                        <div>
                            <label className="text-sm font-medium text-gray-600 mb-1 block">
                                Highlighted Text <span className="text-pink-600">(Pink Color)</span>
                            </label>
                            <textarea
                                value={headerData.highlightedText}
                                onChange={(e) => setHeaderData({ ...headerData, highlightedText: e.target.value })}
                                rows={2}
                                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition resize-none"
                                placeholder="Jai Hind Auto Tech is an IATF/ EMS/OH&S/EnMS certified company."
                            />
                        </div>

                        {/* Description */}
                        <div>
                            <label className="text-sm font-medium text-gray-600 mb-1 block">
                                Description
                            </label>
                            <textarea
                                value={headerData.description}
                                onChange={(e) => setHeaderData({ ...headerData, description: e.target.value })}
                                rows={4}
                                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition resize-none"
                                placeholder="Our strength lies in our diversified expertise..."
                            />
                        </div>

                        {/* Preview */}
                        <div className="mt-6 p-4 bg-gray-50 rounded-xl">
                            <p className="text-xs text-gray-400 mb-2">Preview:</p>
                            <h3 className="text-xl font-bold text-gray-900 mb-4">{headerData.title}</h3>
                            <p className="text-pink-700 font-semibold text-sm mb-2">{headerData.highlightedText}</p>
                            <p className="text-gray-600 text-sm">{headerData.description}</p>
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

            {/* ==================== CARDS TAB ==================== */}
            {activeTab === "cards" && (
                <div className="space-y-6">
                    {/* Add New Card */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <FiPlus size={20} className="text-pink-600" />
                            Add New Strength Card
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="text-sm font-medium text-gray-600 mb-1 block">Title *</label>
                                <input
                                    type="text"
                                    value={newCard.title}
                                    onChange={(e) => setNewCard({ ...newCard, title: e.target.value })}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition"
                                    placeholder="e.g., QUALITY CONFIRMATION"
                                />
                            </div>
                            <div>
                                <label className="text-sm font-medium text-gray-600 mb-1 block">Link (Optional)</label>
                                <input
                                    type="text"
                                    value={newCard.link}
                                    onChange={(e) => setNewCard({ ...newCard, link: e.target.value })}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition"
                                    placeholder="e.g., /our-products/commercial-vehicles"
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label className="text-sm font-medium text-gray-600 mb-1 block">Description *</label>
                                <textarea
                                    value={newCard.description}
                                    onChange={(e) => setNewCard({ ...newCard, description: e.target.value })}
                                    rows={3}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition resize-none"
                                    placeholder="Every product we deliver reflects our unwavering commitment to excellence..."
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label className="text-sm font-medium text-gray-600 mb-1 block">Card Image</label>
                                <div className="flex items-center gap-4">
                                    {cardImagePreview && !editingCard ? (
                                        <div className="relative w-40 h-28 rounded-lg overflow-hidden">
                                            <img src={cardImagePreview} alt="Preview" className="w-full h-full object-cover" />
                                            <button
                                                onClick={() => { setCardImageFile(null); setCardImagePreview(null); }}
                                                className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full"
                                            >
                                                <FiX size={12} />
                                            </button>
                                        </div>
                                    ) : (
                                        <button
                                            onClick={() => cardImageRef.current?.click()}
                                            className="flex items-center gap-2 px-4 py-2 border-2 border-dashed border-gray-300 rounded-xl text-gray-500 hover:border-pink-400 hover:text-pink-600 transition"
                                        >
                                            <FiUpload size={18} />
                                            Upload Image
                                        </button>
                                    )}
                                    <input
                                        type="file"
                                        ref={cardImageRef}
                                        accept="image/*"
                                        onChange={handleCardImageSelect}
                                        className="hidden"
                                    />
                                    <p className="text-xs text-gray-400">Recommended: 4:3 aspect ratio, max 5MB</p>
                                </div>
                            </div>
                        </div>

                        <button
                            onClick={handleAddCard}
                            disabled={savingCard || !newCard.title || !newCard.description}
                            className="mt-4 flex items-center justify-center gap-2 bg-pink-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                        >
                            {savingCard ? (
                                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                            ) : (
                                <FiPlus size={18} />
                            )}
                            <span>Add Card</span>
                        </button>
                    </div>

                    {/* Cards List */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <FiAward size={20} className="text-pink-600" />
                            Strength Cards ({strengthCards.length}/6)
                        </h2>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                            <AnimatePresence>
                                {strengthCards.map((card, index) => (
                                    <motion.div
                                        key={card.id}
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, x: -20 }}
                                        className="flex flex-col p-4 bg-gray-50 rounded-xl"
                                    >
                                        {editingCard?.id === card.id ? (
                                            /* Edit Mode */
                                            <div className="space-y-3">
                                                <div className="flex items-center gap-3">
                                                    <div className="relative w-24 h-16 rounded-lg overflow-hidden bg-gray-200 shrink-0">
                                                        <img
                                                            src={cardImagePreview || editingCard.image}
                                                            alt={editingCard.title}
                                                            className="w-full h-full object-cover"
                                                        />
                                                        <button
                                                            onClick={() => cardImageRef.current?.click()}
                                                            className="absolute inset-0 bg-black/40 flex items-center justify-center text-white opacity-0 hover:opacity-100 transition"
                                                        >
                                                            <FiUpload size={16} />
                                                        </button>
                                                    </div>
                                                    <input
                                                        type="text"
                                                        value={editingCard.title}
                                                        onChange={(e) => setEditingCard({ ...editingCard, title: e.target.value })}
                                                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm font-semibold"
                                                        placeholder="Title"
                                                    />
                                                </div>
                                                <textarea
                                                    value={editingCard.description}
                                                    onChange={(e) => setEditingCard({ ...editingCard, description: e.target.value })}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm resize-none"
                                                    rows={3}
                                                    placeholder="Description"
                                                />
                                                <div className="flex items-center gap-2">
                                                    <FiLink size={14} className="text-gray-400" />
                                                    <input
                                                        type="text"
                                                        value={editingCard.link || ""}
                                                        onChange={(e) => setEditingCard({ ...editingCard, link: e.target.value })}
                                                        className="flex-1 px-3 py-1.5 border border-gray-300 rounded-lg text-sm"
                                                        placeholder="Link (optional)"
                                                    />
                                                </div>
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => handleUpdateCard(card.id)}
                                                        disabled={savingCard}
                                                        className="flex items-center gap-1 px-3 py-1.5 bg-green-600 text-white rounded-lg text-sm disabled:opacity-50"
                                                    >
                                                        {savingCard ? (
                                                            <div className="animate-spin rounded-full h-3 w-3 border-2 border-white border-t-transparent"></div>
                                                        ) : (
                                                            <FiCheck size={14} />
                                                        )}
                                                        Save
                                                    </button>
                                                    <button
                                                        onClick={handleEditCancel}
                                                        className="flex items-center gap-1 px-3 py-1.5 bg-gray-500 text-white rounded-lg text-sm"
                                                    >
                                                        <FiX size={14} /> Cancel
                                                    </button>
                                                </div>
                                            </div>
                                        ) : (
                                            /* View Mode */
                                            <div className="flex gap-4">
                                                {/* Image */}
                                                <div className="w-28 h-20 rounded-lg overflow-hidden bg-gray-200 shrink-0">
                                                    <img
                                                        src={card.image}
                                                        alt={card.title}
                                                        className="w-full h-full object-cover"
                                                    />
                                                </div>

                                                {/* Content */}
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-start justify-between gap-2">
                                                        <div className="min-w-0">
                                                            <span className="inline-block px-2 py-0.5 bg-pink-100 text-pink-600 text-xs font-medium rounded-full mb-1">
                                                                #{index + 1}
                                                            </span>
                                                            <h3 className="font-semibold text-gray-800 text-sm truncate">
                                                                {card.title}
                                                            </h3>
                                                        </div>
                                                        <div className="flex gap-1 shrink-0">
                                                            <button
                                                                onClick={() => handleEditStart(card)}
                                                                className="p-1.5 text-blue-600 hover:bg-blue-100 rounded-lg transition"
                                                            >
                                                                <FiEdit2 size={14} />
                                                            </button>
                                                            <button
                                                                onClick={() => handleDeleteCard(card.id)}
                                                                className="p-1.5 text-red-500 hover:bg-red-100 rounded-lg transition"
                                                            >
                                                                <FiTrash2 size={14} />
                                                            </button>
                                                        </div>
                                                    </div>
                                                    <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                                                        {card.description}
                                                    </p>
                                                    {card.link && (
                                                        <p className="text-xs text-pink-600 mt-1 flex items-center gap-1">
                                                            <FiLink size={10} />
                                                            {card.link}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                    </motion.div>
                                ))}
                            </AnimatePresence>

                            {strengthCards.length === 0 && (
                                <div className="col-span-full text-center py-8 text-gray-400">
                                    <FiAward size={40} className="mx-auto mb-2 opacity-50" />
                                    <p>No strength cards added yet</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}