import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiUpload, FiPlus, FiTrash2, FiEdit2, FiSave, FiX, FiPlay, FiCheck } from "react-icons/fi";
import { BiVideoPlus } from "react-icons/bi";
import { useToast } from "../../../Utility/ToastProvider";
import { fetchWrapper } from "../../../Utility/fetchWrapper";

export default function BannerSliderSection() {
    const { showToast } = useToast();
    const fileInputRef = useRef(null);

    const [loading, setLoading] = useState(false);
    const [savingVideo, setSavingVideo] = useState(false);
    const [savingText, setSavingText] = useState(false);
    const [videoPreview, setVideoPreview] = useState(null);
    const [videoFile, setVideoFile] = useState(null);

    // Current data from backend
    const [currentVideo, setCurrentVideo] = useState("/IntroFinal.mp4");

    const [heroTexts, setHeroTexts] = useState([]);
    const [newText, setNewText] = useState("");
    const [editText, setEditText] = useState("");

    // Fetch current banner data
    useEffect(() => {
        fetchBannerData();
    }, []);

    // ===================== FETCH BANNER DATA =====================
    const fetchBannerData = async () => {
        setLoading(true);
        try {
            const data = await fetchWrapper("/api/v1/content/banner", "GET");

            if (data.success) {
                console.log(data)
                if (data.data.video?.url) {
                    setCurrentVideo(data.data.video.url);
                }
                if (data.data.heroTexts?.length > 0) {
                    setHeroTexts(
                        data.data.heroTexts.map((item) => ({
                            id: item.id,
                            text: item.text,
                            isEditing: false,
                        }))
                    );
                }
            }
        } catch (err) {
            console.log("Using default data:", err);
        } finally {
            setLoading(false);
        }
    };

    // ===================== VIDEO HANDLERS =====================
    const handleVideoSelect = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validate file type
        if (!file.type.startsWith("video/")) {
            showToast("Please select a video file", "error");
            return;
        }

        // Validate file size (max 100MB)
        if (file.size > 100 * 1024 * 1024) {
            showToast("Video must be less than 100MB", "error");
            return;
        }

        setVideoFile(file);
        setVideoPreview(URL.createObjectURL(file));
    };

    const handleRemoveNewVideo = () => {
        setVideoFile(null);
        setVideoPreview(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const handleUploadVideo = async () => {
        if (!videoFile) {
            showToast("Please select a video first", "error");
            return;
        }

        setSavingVideo(true);

        try {
            const formData = new FormData();
            formData.append("video", videoFile);

            const data = await fetchWrapper("/api/v1/content/banner/video", "PUT", formData, true);

            if (data.success) {
                setCurrentVideo(data.data.url);
                setVideoFile(null);
                setVideoPreview(null);
                if (fileInputRef.current) {
                    fileInputRef.current.value = "";
                }
                showToast("Video updated successfully!", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to upload video", "error");
        } finally {
            setSavingVideo(false);
        }
    };

    // ===================== HERO TEXT HANDLERS =====================
    const handleAddText = async () => {
        if (!newText.trim()) {
            showToast("Please enter text", "error");
            return;
        }

        if (heroTexts.length >= 10) {
            showToast("Maximum 10 texts allowed", "error");
            return;
        }

        setSavingText(true);

        try {
            const data = await fetchWrapper("/api/v1/content/banner/texts", "POST", {
                text: newText.trim(),
            });

            if (data.success) {
                setHeroTexts([
                    ...heroTexts,
                    { id: data.data.id, text: data.data.text, isEditing: false },
                ]);
                setNewText("");
                showToast("Text added successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to add text", "error");
        } finally {
            setSavingText(false);
        }
    };

    const handleDeleteText = async (id) => {
        if (heroTexts.length <= 1) {
            showToast("At least one text is required", "error");
            return;
        }

        try {
            const data = await fetchWrapper(`/api/v1/content/banner/texts/${id}`, "DELETE");

            if (data.success) {
                setHeroTexts(heroTexts.filter((item) => item.id !== id));
                showToast("Text deleted successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to delete text", "error");
        }
    };

    const handleEditStart = (id, text) => {
        setHeroTexts(
            heroTexts.map((item) =>
                item.id === id ? { ...item, isEditing: true } : { ...item, isEditing: false }
            )
        );
        setEditText(text);
    };

    const handleEditSave = async (id) => {
        if (!editText.trim()) {
            showToast("Text cannot be empty", "error");
            return;
        }

        try {
            const data = await fetchWrapper(`/api/v1/content/banner/texts/${id}`, "PUT", {
                text: editText.trim(),
            });

            if (data.success) {
                setHeroTexts(
                    heroTexts.map((item) =>
                        item.id === id ? { ...item, text: editText.trim(), isEditing: false } : item
                    )
                );
                setEditText("");
                showToast("Text updated successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to update text", "error");
        }
    };

    const handleEditCancel = (id) => {
        setHeroTexts(
            heroTexts.map((item) =>
                item.id === id ? { ...item, isEditing: false } : item
            )
        );
        setEditText("");
    };

    // ===================== RENDER =====================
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
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Banner Slider</h1>
                    <p className="text-gray-500 text-sm mt-1">
                        Manage homepage hero video and rotating texts
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* ==================== VIDEO SECTION ==================== */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                        <BiVideoPlus size={22} className="text-pink-600" />
                        Hero Video
                    </h2>

                    {/* Current Video */}
                    <div className="mb-4">
                        <label className="text-sm font-medium text-gray-600 mb-2 block">
                            Current Video
                        </label>
                        <div className="relative rounded-xl overflow-hidden bg-gray-900 aspect-video">
                            <video
                                src={currentVideo}
                                className="w-full h-full object-cover"
                                muted
                                loop
                                playsInline
                                controls
                            />
                        </div>
                    </div>

                    {/* Upload Button */}
                    <input
                        type="file"
                        ref={fileInputRef}
                        accept="video/*"
                        onChange={handleVideoSelect}
                        className="hidden"
                    />

                    <button
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full flex items-center justify-center gap-2 border-2 border-dashed border-gray-300 rounded-xl py-4 text-gray-500 hover:border-pink-400 hover:text-pink-600 transition-all"
                    >
                        <FiUpload size={20} />
                        <span>{videoPreview ? "Change Video" : "Upload New Video"}</span>
                    </button>

                    <p className="text-xs text-gray-400 mt-2 text-center">
                        Supported: MP4, WebM, OGG (Max 100MB)
                    </p>

                    {/* Save Video Button */}
                    {videoFile && (
                        <button
                            onClick={handleUploadVideo}
                            disabled={savingVideo}
                            className="w-full mt-4 flex items-center justify-center gap-2 bg-pink-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                        >
                            {savingVideo ? (
                                <>
                                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                                    <span>Uploading...</span>
                                </>
                            ) : (
                                <>
                                    <FiSave size={18} />
                                    <span>Save Video</span>
                                </>
                            )}
                        </button>
                    )}
                </div>

                {/* ==================== HERO TEXTS SECTION ==================== */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                        <FiEdit2 size={20} className="text-pink-600" />
                        Hero Texts
                        <span className="text-xs font-normal text-gray-400 ml-2">
                            ({heroTexts.length}/10)
                        </span>
                    </h2>

                    {/* Add New Text */}
                    <div className="flex gap-2 mb-4">
                        <input
                            type="text"
                            value={newText}
                            onChange={(e) => setNewText(e.target.value)}
                            placeholder="Enter new hero text..."
                            className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition"
                            onKeyDown={(e) => e.key === "Enter" && !savingText && handleAddText()}
                            disabled={savingText}
                        />
                        <button
                            onClick={handleAddText}
                            disabled={!newText.trim() || savingText}
                            className="flex items-center gap-1 bg-pink-600 text-white px-4 py-2.5 rounded-xl hover:bg-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
                        >
                            {savingText ? (
                                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                            ) : (
                                <FiPlus size={18} />
                            )}
                            <span className="hidden sm:inline">Add</span>
                        </button>
                    </div>

                    {/* Text List */}
                    <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                        <AnimatePresence>
                            {heroTexts.map((item, index) => (
                                <motion.div
                                    key={item.id}
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    transition={{ duration: 0.2 }}
                                    className="group flex items-center gap-2 bg-gray-50 rounded-xl p-3 hover:bg-gray-100 transition"
                                >
                                    {/* Index */}
                                    <span className="flex items-center justify-center w-6 h-6 bg-pink-100 text-pink-600 rounded-full text-xs font-semibold shrink-0">
                                        {index + 1}
                                    </span>

                                    {/* Text or Edit Input */}
                                    {item.isEditing ? (
                                        <input
                                            type="text"
                                            value={editText}
                                            onChange={(e) => setEditText(e.target.value)}
                                            className="flex-1 px-3 py-1.5 border border-pink-300 rounded-lg focus:ring-2 focus:ring-pink-500 outline-none text-sm"
                                            autoFocus
                                            onKeyDown={(e) => {
                                                if (e.key === "Enter") handleEditSave(item.id);
                                                if (e.key === "Escape") handleEditCancel(item.id);
                                            }}
                                        />
                                    ) : (
                                        <span className="flex-1 text-gray-700 text-sm">
                                            {item.text}
                                        </span>
                                    )}

                                    {/* Action Buttons */}
                                    <div className="flex items-center gap-1 shrink-0">
                                        {item.isEditing ? (
                                            <>
                                                <button
                                                    onClick={() => handleEditSave(item.id)}
                                                    className="p-1.5 text-green-600 hover:bg-green-100 rounded-lg transition"
                                                    title="Save"
                                                >
                                                    <FiCheck size={16} />
                                                </button>
                                                <button
                                                    onClick={() => handleEditCancel(item.id)}
                                                    className="p-1.5 text-gray-500 hover:bg-gray-200 rounded-lg transition"
                                                    title="Cancel"
                                                >
                                                    <FiX size={16} />
                                                </button>
                                            </>
                                        ) : (
                                            <>
                                                <button
                                                    onClick={() => handleEditStart(item.id, item.text)}
                                                    className="p-1.5 text-blue-600 hover:bg-blue-100 rounded-lg transition opacity-0 group-hover:opacity-100"
                                                    title="Edit"
                                                >
                                                    <FiEdit2 size={16} />
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteText(item.id)}
                                                    className="p-1.5 text-red-500 hover:bg-red-100 rounded-lg transition opacity-0 group-hover:opacity-100"
                                                    title="Delete"
                                                >
                                                    <FiTrash2 size={16} />
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>

                    {heroTexts.length === 0 && (
                        <div className="text-center py-8 text-gray-400">
                            <p>No hero texts added yet</p>
                        </div>
                    )}
                </div>
            </div>

            {/* ==================== PREVIEW SECTION ==================== */}
            {/* <div className="mt-8 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <FiPlay size={20} className="text-pink-600" />
                    Live Preview
                </h2>

                <div className="relative rounded-xl overflow-hidden bg-gray-900 aspect-video max-h-96">
                    <video
                        src={videoPreview || currentVideo}
                        className="w-full h-full object-cover"
                        muted
                        loop
                        autoPlay
                        playsInline
                    />

                    
                    <div className="absolute inset-0 bg-linear-to-r from-black/50 to-transparent flex flex-col justify-center px-6 md:px-12">
                        <TextRotator texts={heroTexts.map((item) => item.text)} />
                        <button className="mt-4 w-fit px-5 py-2 text-white font-medium rounded-sm bg-white/20 hover:bg-pink-700 transition-all duration-300">
                            Explore More
                        </button>
                    </div>
                </div>
            </div> */}
        </div>
    );
}

// ===================== TEXT ROTATOR COMPONENT =====================
function TextRotator({ texts }) {
    const [index, setIndex] = useState(0);

    useEffect(() => {
        if (texts.length === 0) return;

        const interval = setInterval(() => {
            setIndex((prev) => (prev + 1) % texts.length);
        }, 3000);

        return () => clearInterval(interval);
    }, [texts.length]);

    if (texts.length === 0) {
        return (
            <h1 className="text-lg sm:text-2xl md:text-4xl font-bold text-white/50 drop-shadow-lg">
                No hero text added
            </h1>
        );
    }

    return (
        <AnimatePresence mode="wait">
            <motion.h1
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
                className="text-lg sm:text-2xl md:text-4xl font-bold text-white drop-shadow-lg"
            >
                {texts[index]}
            </motion.h1>
        </AnimatePresence>
    );
}