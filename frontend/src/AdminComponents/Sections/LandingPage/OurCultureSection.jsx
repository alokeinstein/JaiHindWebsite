import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { FiUpload, FiSave, FiImage, FiX, FiLink } from "react-icons/fi";
import { MdOutlineTextFields } from "react-icons/md";
import { AiOutlineHeart } from "react-icons/ai";
import { useToast } from "../../../Utility/ToastProvider";
import { fetchWrapper } from "../../../Utility/fetchWrapper";

export default function OurCultureSection() {
    const { showToast } = useToast();
    const imageRef = useRef(null);

    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    // ==================== CONTENT STATE ====================
    const [contentData, setContentData] = useState({
        title: "Our Culture & People",
        companyName: "Jai Hind Auto Tech",
        mainParagraph: "At Jai Hind Auto Tech, our culture is built on collaboration, integrity, and innovation. We take pride in fostering a workplace where every individual is encouraged to learn, contribute, and grow — together shaping a future of excellence and sustainability.",
        secondaryParagraph: "The employees grow, we grow. Jai Hind Auto Tech empowers its people with the tools, resources, and support they need to excel in their roles — keeping the passion and purpose alive every single day.",
        buttonText: "Explore Opportunities",
        buttonLink: "/careers",
        image: "",
    });

    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);

    // ==================== FETCH DATA ====================
    useEffect(() => {
        fetchCultureData();
    }, []);

    const fetchCultureData = async () => {
        setLoading(true);
        try {
            const data = await fetchWrapper("/api/v1/content/our-culture", "GET");

            if (data.success && data.data) {
                setContentData(data.data);
                setImagePreview(data.data.image);
            }
        } catch (err) {
            console.log("Using default data:", err);
        } finally {
            setLoading(false);
        }
    };

    // ==================== HANDLERS ====================
    const handleImageSelect = (e) => {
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

        setImageFile(file);
        setImagePreview(URL.createObjectURL(file));
    };

    const handleRemoveImage = () => {
        setImageFile(null);
        setImagePreview(contentData.image || null);
        if (imageRef.current) {
            imageRef.current.value = "";
        }
    };

    const handleSave = async () => {
        if (!contentData.title || !contentData.mainParagraph) {
            showToast("Please fill required fields", "error");
            return;
        }

        setSaving(true);
        try {
            const formData = new FormData();
            formData.append("title", contentData.title);
            formData.append("companyName", contentData.companyName);
            formData.append("mainParagraph", contentData.mainParagraph);
            formData.append("secondaryParagraph", contentData.secondaryParagraph);
            formData.append("buttonText", contentData.buttonText);
            formData.append("buttonLink", contentData.buttonLink);

            if (imageFile) {
                formData.append("image", imageFile);
            }

            const data = await fetchWrapper("/api/v1/content/our-culture", "PUT", formData, true);

            if (data.success) {
                setContentData(data.data);
                setImageFile(null);
                setImagePreview(data.data.image);
                showToast("Content updated successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to update content", "error");
        } finally {
            setSaving(false);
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
                    <h1 className="text-2xl font-bold text-gray-800">Our Culture</h1>
                    <p className="text-gray-500 text-sm mt-1">
                        Manage culture section content and image
                    </p>
                </div>
                <button
                    onClick={handleSave}
                    disabled={saving}
                    className="flex items-center justify-center gap-2 bg-pink-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                    {saving ? (
                        <>
                            <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                            <span>Saving...</span>
                        </>
                    ) : (
                        <>
                            <FiSave size={18} />
                            <span>Save Changes</span>
                        </>
                    )}
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* ==================== CONTENT SECTION ==================== */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                        <MdOutlineTextFields size={22} className="text-pink-600" />
                        Section Content
                    </h2>

                    <div className="space-y-4">
                        {/* Title */}
                        <div>
                            <label className="text-sm font-medium text-gray-600 mb-1 block">
                                Section Title *
                            </label>
                            <input
                                type="text"
                                value={contentData.title}
                                onChange={(e) => setContentData({ ...contentData, title: e.target.value })}
                                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition"
                                placeholder="Our Culture & People"
                            />
                        </div>

                        {/* Company Name (Highlighted) */}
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

                        {/* Main Paragraph */}
                        <div>
                            <label className="text-sm font-medium text-gray-600 mb-1 block">
                                Main Paragraph *
                            </label>
                            <textarea
                                value={contentData.mainParagraph}
                                onChange={(e) => setContentData({ ...contentData, mainParagraph: e.target.value })}
                                rows={4}
                                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition resize-none"
                                placeholder="Main description about your culture..."
                            />
                            <p className="text-xs text-gray-400 mt-1">
                                Tip: Include "{contentData.companyName}" at the start to highlight it in pink.
                            </p>
                        </div>

                        {/* Secondary Paragraph */}
                        <div>
                            <label className="text-sm font-medium text-gray-600 mb-1 block">
                                Secondary Paragraph
                            </label>
                            <textarea
                                value={contentData.secondaryParagraph}
                                onChange={(e) => setContentData({ ...contentData, secondaryParagraph: e.target.value })}
                                rows={3}
                                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition resize-none"
                                placeholder="Additional description..."
                            />
                        </div>

                        {/* Button Settings */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-sm font-medium text-gray-600 mb-1 block">
                                    Button Text
                                </label>
                                <input
                                    type="text"
                                    value={contentData.buttonText}
                                    onChange={(e) => setContentData({ ...contentData, buttonText: e.target.value })}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition"
                                    placeholder="Explore Opportunities"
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
                                        placeholder="/careers"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ==================== IMAGE SECTION ==================== */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                        <FiImage size={20} className="text-pink-600" />
                        Section Image
                    </h2>

                    <div className="space-y-4">
                        {/* Current/Preview Image */}
                        <div className="relative">
                            <label className="text-sm font-medium text-gray-600 mb-2 block">
                                Culture Image
                            </label>

                            {imagePreview ? (
                                <div className="relative rounded-xl overflow-hidden bg-gray-100 aspect-3/4 max-h-80">
                                    <img
                                        src={imagePreview}
                                        alt="Culture"
                                        className="w-full h-full object-contain"
                                    />
                                    {imageFile && (
                                        <button
                                            onClick={handleRemoveImage}
                                            className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-full shadow-lg hover:bg-red-600 transition"
                                        >
                                            <FiX size={16} />
                                        </button>
                                    )}
                                    <div className="absolute inset-0 bg-black/0 hover:bg-black/30 transition flex items-center justify-center opacity-0 hover:opacity-100">
                                        <button
                                            onClick={() => imageRef.current?.click()}
                                            className="bg-white/90 text-gray-800 px-4 py-2 rounded-lg font-medium flex items-center gap-2"
                                        >
                                            <FiUpload size={16} />
                                            Change Image
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <button
                                    onClick={() => imageRef.current?.click()}
                                    className="w-full aspect-3/4 max-h-80 flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-xl text-gray-400 hover:border-pink-400 hover:text-pink-600 transition"
                                >
                                    <FiImage size={48} className="mb-3" />
                                    <span className="text-sm font-medium">Upload Image</span>
                                    <span className="text-xs mt-1">Recommended: Portrait orientation</span>
                                </button>
                            )}

                            <input
                                type="file"
                                ref={imageRef}
                                accept="image/*"
                                onChange={handleImageSelect}
                                className="hidden"
                            />
                        </div>

                        <div className="text-xs text-gray-400 space-y-1">
                            <p>• Recommended: Portrait image (3:4 aspect ratio)</p>
                            <p>• Maximum size: 5MB</p>
                            <p>• Formats: JPG, PNG, WebP</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* ==================== LIVE PREVIEW ==================== */}
            <div className="mt-6 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <AiOutlineHeart size={20} className="text-pink-600" />
                    Live Preview
                </h2>

                <div className="bg-gray-100 rounded-xl overflow-hidden">
                    <div className="flex flex-col md:flex-row min-h-75">
                        {/* Left - Image */}
                        <div className="md:w-1/2 p-4 flex items-center justify-center bg-gray-200">
                            {imagePreview ? (
                                <img
                                    src={imagePreview}
                                    alt="Culture Preview"
                                    className="max-h-60 object-contain rounded-xl shadow-lg"
                                />
                            ) : (
                                <div className="w-40 h-52 bg-gray-300 rounded-xl flex items-center justify-center text-gray-400">
                                    <FiImage size={40} />
                                </div>
                            )}
                        </div>

                        {/* Right - Content */}
                        <div className="md:w-1/2 p-6 flex flex-col justify-center">
                            <h3 className="text-xl font-bold text-slate-800 mb-3">
                                {contentData.title || "Section Title"}
                            </h3>

                            <p className="text-gray-700 text-sm leading-relaxed mb-3">
                                {contentData.mainParagraph ? (
                                    <>
                                        At <span className="font-semibold text-pink-700">{contentData.companyName}</span>,
                                        {contentData.mainParagraph.replace(`At ${contentData.companyName},`, "")}
                                    </>
                                ) : (
                                    "Main paragraph content..."
                                )}
                            </p>

                            {contentData.secondaryParagraph && (
                                <p className="text-gray-600 text-xs leading-relaxed mb-4">
                                    {contentData.secondaryParagraph}
                                </p>
                            )}

                            <button className="inline-flex items-center bg-pink-700 text-white px-4 py-2 rounded-lg text-sm font-semibold w-fit">
                                {contentData.buttonText || "Button"} →
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}