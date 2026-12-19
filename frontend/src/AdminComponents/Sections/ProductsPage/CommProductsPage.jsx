import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiUpload, FiPlus, FiTrash2, FiEdit2, FiSave, FiX, FiCheck, FiImage } from "react-icons/fi";
import { MdOutlineTextFields } from "react-icons/md";
import { BsBox, BsImage } from "react-icons/bs";
import { HiOutlineCollection } from "react-icons/hi";
import { useToast } from "../../../Utility/ToastProvider";
import { fetchWrapper } from "../../../Utility/fetchWrapper";

const CATEGORY_ID = 1; // Commercial Vehicles

export default function CommercialVehiclesSection() {
    const { showToast } = useToast();

    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState("pageSettings");

    // ==================== PAGE SETTINGS STATE ====================
    const [pageSettings, setPageSettings] = useState({
        bannerImage: "",
        bannerFileId: "",
        sectionHeading: "Commercial Vehicle Strengths",
        ctaHeading: "Interested in our Commercial Vehicle Components?",
        ctaButtonText: "Contact Us",
    });
    const [heroTexts, setHeroTexts] = useState([]);
    const [newHeroText, setNewHeroText] = useState("");
    const [editingHeroText, setEditingHeroText] = useState(null);
    const [savingSettings, setSavingSettings] = useState(false);
    const bannerInputRef = useRef(null);
    const [newBannerFile, setNewBannerFile] = useState(null);
    const [newBannerPreview, setNewBannerPreview] = useState("");

    // ==================== SUBCATEGORIES STATE ====================
    const [subcategories, setSubcategories] = useState([]);
    const [newSubcategory, setNewSubcategory] = useState({ name: "", description: "" });
    const [editingSubcategory, setEditingSubcategory] = useState(null);
    const [savingSubcategory, setSavingSubcategory] = useState(false);

    // ==================== PRODUCTS STATE ====================
    const [selectedSubcategoryFilter, setSelectedSubcategoryFilter] = useState("all");
    const [products, setProducts] = useState([]);
    const [newProduct, setNewProduct] = useState({ title: "", subcategoryId: "" });
    const [newProductImage, setNewProductImage] = useState(null);
    const [newProductImagePreview, setNewProductImagePreview] = useState("");
    const [editingProduct, setEditingProduct] = useState(null);
    const [savingProduct, setSavingProduct] = useState(false);
    const productImageRef = useRef(null);
    const editProductImageRef = useRef(null);

    // ==================== FETCH DATA ====================
    useEffect(() => {
        fetchCategoryData();
    }, []);

    const fetchCategoryData = async () => {
        setLoading(true);
        try {
            const data = await fetchWrapper(`/api/v1/content/products/category-detail/${CATEGORY_ID}`, "GET");

            if (data.success) {
                if (data.data.pageSettings) {
                    setPageSettings(data.data.pageSettings);
                }
                if (data.data.heroTexts) {
                    setHeroTexts(data.data.heroTexts);
                }
                if (data.data.subcategories) {
                    setSubcategories(data.data.subcategories);
                }
                if (data.data.products) {
                    setProducts(data.data.products);
                }
            }
        } catch (err) {
            console.log("Using default data:", err);
        } finally {
            setLoading(false);
        }
    };

    // ==================== PAGE SETTINGS HANDLERS ====================
    const handleBannerSelect = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!file.type.startsWith("image/")) {
            showToast("Please select an image file", "error");
            return;
        }

        if (file.size > 10 * 1024 * 1024) {
            showToast("Image size should be less than 10MB", "error");
            return;
        }

        setNewBannerFile(file);
        setNewBannerPreview(URL.createObjectURL(file));
    };

    const handleSavePageSettings = async () => {
        if (!pageSettings.ctaHeading) {
            showToast("Please fill CTA heading", "error");
            return;
        }

        setSavingSettings(true);
        try {
            const formData = new FormData();
            formData.append("sectionHeading", pageSettings.sectionHeading || "");
            formData.append("ctaHeading", pageSettings.ctaHeading);
            formData.append("ctaButtonText", pageSettings.ctaButtonText || "Contact Us");

            if (newBannerFile) {
                formData.append("bannerImage", newBannerFile);
            }

            const data = await fetchWrapper(
                `/api/v1/content/products/category-detail/${CATEGORY_ID}/settings`,
                "PUT",
                formData,
                true
            );

            if (data.success) {
                setPageSettings(data.data);
                setNewBannerFile(null);
                setNewBannerPreview("");
                showToast("Page settings updated successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to update settings", "error");
        } finally {
            setSavingSettings(false);
        }
    };

    // ==================== HERO TEXT HANDLERS ====================
    const handleAddHeroText = async () => {
        if (!newHeroText.trim()) {
            showToast("Please enter hero text", "error");
            return;
        }

        if (heroTexts.length >= 5) {
            showToast("Maximum 5 hero texts allowed", "error");
            return;
        }

        try {
            const data = await fetchWrapper(
                `/api/v1/content/products/category-detail/${CATEGORY_ID}/hero-texts`,
                "POST",
                { text: newHeroText.trim() }
            );

            if (data.success) {
                setHeroTexts([...heroTexts, data.data]);
                setNewHeroText("");
                showToast("Hero text added successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to add hero text", "error");
        }
    };

    const handleUpdateHeroText = async (id) => {
        if (!editingHeroText.text.trim()) {
            showToast("Text cannot be empty", "error");
            return;
        }

        try {
            const data = await fetchWrapper(
                `/api/v1/content/products/category-detail/${CATEGORY_ID}/hero-texts/${id}`,
                "PUT",
                { text: editingHeroText.text.trim() }
            );

            if (data.success) {
                setHeroTexts(heroTexts.map(h => h.id === id ? data.data : h));
                setEditingHeroText(null);
                showToast("Hero text updated successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to update hero text", "error");
        }
    };

    const handleDeleteHeroText = async (id) => {
        if (heroTexts.length <= 1) {
            showToast("At least one hero text is required", "error");
            return;
        }

        try {
            const data = await fetchWrapper(
                `/api/v1/content/products/category-detail/${CATEGORY_ID}/hero-texts/${id}`,
                "DELETE"
            );

            if (data.success) {
                setHeroTexts(heroTexts.filter(h => h.id !== id));
                showToast("Hero text deleted successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to delete hero text", "error");
        }
    };

    // ==================== SUBCATEGORY HANDLERS ====================
    const handleAddSubcategory = async () => {
        if (!newSubcategory.name) {
            showToast("Please enter subcategory name", "error");
            return;
        }

        if (subcategories.length >= 15) {
            showToast("Maximum 15 subcategories allowed", "error");
            return;
        }

        setSavingSubcategory(true);
        try {
            const data = await fetchWrapper(
                `/api/v1/content/products/category-detail/${CATEGORY_ID}/subcategories`,
                "POST",
                newSubcategory
            );

            if (data.success) {
                setSubcategories([...subcategories, data.data]);
                setNewSubcategory({ name: "", description: "" });
                showToast("Subcategory added successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to add subcategory", "error");
        } finally {
            setSavingSubcategory(false);
        }
    };

    const handleUpdateSubcategory = async (id) => {
        if (!editingSubcategory.name) {
            showToast("Please enter subcategory name", "error");
            return;
        }

        setSavingSubcategory(true);
        try {
            const data = await fetchWrapper(
                `/api/v1/content/products/category-detail/${CATEGORY_ID}/subcategories/${id}`,
                "PUT",
                { name: editingSubcategory.name, description: editingSubcategory.description }
            );

            if (data.success) {
                setSubcategories(subcategories.map(s => s.id === id ? data.data : s));
                setEditingSubcategory(null);
                showToast("Subcategory updated successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to update subcategory", "error");
        } finally {
            setSavingSubcategory(false);
        }
    };

    const handleDeleteSubcategory = async (id) => {
        const subcategoryProducts = products.filter(p => p.subcategoryId === id);
        if (subcategoryProducts.length > 0) {
            showToast(`Cannot delete subcategory with ${subcategoryProducts.length} products`, "error");
            return;
        }

        if (subcategories.length <= 1) {
            showToast("At least one subcategory is required", "error");
            return;
        }

        try {
            const data = await fetchWrapper(
                `/api/v1/content/products/category-detail/${CATEGORY_ID}/subcategories/${id}`,
                "DELETE"
            );

            if (data.success) {
                setSubcategories(subcategories.filter(s => s.id !== id));
                showToast("Subcategory deleted successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to delete subcategory", "error");
        }
    };

    // ==================== PRODUCT HANDLERS ====================
    const handleProductImageSelect = (e, isEditing = false) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!file.type.startsWith("image/")) {
            showToast("Please select an image file", "error");
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            showToast("Image size should be less than 5MB", "error");
            return;
        }

        if (isEditing && editingProduct) {
            setEditingProduct({
                ...editingProduct,
                newImage: file,
                newImagePreview: URL.createObjectURL(file),
            });
        } else {
            setNewProductImage(file);
            setNewProductImagePreview(URL.createObjectURL(file));
        }
    };

    const handleAddProduct = async () => {
        if (!newProduct.title || !newProduct.subcategoryId) {
            showToast("Please fill all required fields", "error");
            return;
        }

        if (!newProductImage) {
            showToast("Please add a product image", "error");
            return;
        }

        setSavingProduct(true);
        try {
            const formData = new FormData();
            formData.append("title", newProduct.title);
            formData.append("subcategoryId", newProduct.subcategoryId);
            formData.append("image", newProductImage);

            const data = await fetchWrapper(
                `/api/v1/content/products/category-detail/${CATEGORY_ID}/products`,
                "POST",
                formData,
                true
            );

            if (data.success) {
                setProducts([...products, data.data]);
                setNewProduct({ title: "", subcategoryId: "" });
                setNewProductImage(null);
                setNewProductImagePreview("");
                showToast("Product added successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to add product", "error");
        } finally {
            setSavingProduct(false);
        }
    };

    const handleUpdateProduct = async (id) => {
        if (!editingProduct.title || !editingProduct.subcategoryId) {
            showToast("Please fill all required fields", "error");
            return;
        }

        setSavingProduct(true);
        try {
            const formData = new FormData();
            formData.append("title", editingProduct.title);
            formData.append("subcategoryId", editingProduct.subcategoryId);

            if (editingProduct.newImage) {
                formData.append("image", editingProduct.newImage);
            }

            const data = await fetchWrapper(
                `/api/v1/content/products/category-detail/${CATEGORY_ID}/products/${id}`,
                "PUT",
                formData,
                true
            );

            if (data.success) {
                setProducts(products.map(p => p.id === id ? data.data : p));
                setEditingProduct(null);
                showToast("Product updated successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to update product", "error");
        } finally {
            setSavingProduct(false);
        }
    };

    const handleDeleteProduct = async (id) => {
        try {
            const data = await fetchWrapper(
                `/api/v1/content/products/category-detail/${CATEGORY_ID}/products/${id}`,
                "DELETE"
            );

            if (data.success) {
                setProducts(products.filter(p => p.id !== id));
                showToast("Product deleted successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to delete product", "error");
        }
    };

    // ==================== HELPERS ====================
    const filteredProducts = selectedSubcategoryFilter === "all"
        ? products
        : products.filter(p => p.subcategoryId === parseInt(selectedSubcategoryFilter));

    const getSubcategoryName = (subcategoryId) => {
        const subcategory = subcategories.find(s => s.id === subcategoryId);
        return subcategory?.name || "Unknown";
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
                    <h1 className="text-2xl font-bold text-gray-800">Commercial Vehicles</h1>
                    <p className="text-gray-500 text-sm mt-1">
                        Manage commercial vehicle products page
                    </p>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 mb-6 border-b border-gray-200 overflow-x-auto">
                {[
                    { id: "pageSettings", label: "Page Settings", icon: <BsImage size={18} /> },
                    { id: "subcategories", label: "Subcategories", icon: <HiOutlineCollection size={18} /> },
                    { id: "products", label: "Products", icon: <BsBox size={18} /> },
                ].map((tab) => (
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

            {/* ==================== PAGE SETTINGS TAB ==================== */}
            {activeTab === "pageSettings" && (
                <div className="space-y-6">
                    {/* Banner Image */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <BsImage size={20} className="text-pink-600" />
                            Banner Image
                        </h2>

                        <div className="space-y-4">
                            {(newBannerPreview || pageSettings.bannerImage) ? (
                                <div className="relative w-full h-128 rounded-xl overflow-hidden bg-gray-200">
                                    <img
                                        src={newBannerPreview || pageSettings.bannerImage}
                                        alt="Banner"
                                        className="w-full h-full object-cover"
                                    />
                                    <button
                                        onClick={() => bannerInputRef.current?.click()}
                                        className="absolute bottom-3 right-3 bg-white/90 text-gray-700 px-3 py-2 rounded-lg hover:bg-white transition flex items-center gap-2"
                                    >
                                        <FiUpload size={16} />
                                        Change
                                    </button>
                                </div>
                            ) : (
                                <button
                                    onClick={() => bannerInputRef.current?.click()}
                                    className="w-full h-48 flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-xl text-gray-400 hover:border-pink-400 hover:text-pink-600 transition"
                                >
                                    <FiImage size={32} />
                                    <span className="mt-2">Upload Banner Image</span>
                                    <span className="text-xs mt-1">Recommended: 1920x1080px</span>
                                </button>
                            )}
                            <input
                                type="file"
                                ref={bannerInputRef}
                                accept="image/*"
                                onChange={handleBannerSelect}
                                className="hidden"
                            />
                        </div>
                    </div>

                    {/* Hero Texts */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <MdOutlineTextFields size={22} className="text-pink-600" />
                            Rotating Hero Texts ({heroTexts.length}/5)
                        </h2>

                        <div className="flex gap-2 mb-4">
                            <input
                                type="text"
                                value={newHeroText}
                                onChange={(e) => setNewHeroText(e.target.value)}
                                placeholder="Enter hero text..."
                                className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition"
                                onKeyDown={(e) => e.key === "Enter" && handleAddHeroText()}
                            />
                            <button
                                onClick={handleAddHeroText}
                                disabled={!newHeroText.trim()}
                                className="flex items-center gap-1 bg-pink-600 text-white px-4 py-2.5 rounded-xl hover:bg-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
                            >
                                <FiPlus size={18} />
                            </button>
                        </div>

                        <div className="space-y-2">
                            {heroTexts.map((hero, index) => (
                                <div key={hero.id} className="flex items-center gap-3 bg-gray-50 rounded-xl p-3">
                                    <span className="w-6 h-6 bg-pink-100 text-pink-600 rounded-full flex items-center justify-center text-xs font-semibold">
                                        {index + 1}
                                    </span>

                                    {editingHeroText?.id === hero.id ? (
                                        <input
                                            type="text"
                                            value={editingHeroText.text}
                                            onChange={(e) => setEditingHeroText({ ...editingHeroText, text: e.target.value })}
                                            className="flex-1 px-3 py-1.5 border border-pink-300 rounded-lg text-sm"
                                            autoFocus
                                        />
                                    ) : (
                                        <span className="flex-1 text-gray-700">{hero.text}</span>
                                    )}

                                    <div className="flex gap-1">
                                        {editingHeroText?.id === hero.id ? (
                                            <>
                                                <button onClick={() => handleUpdateHeroText(hero.id)} className="p-1.5 text-green-600 hover:bg-green-100 rounded-lg">
                                                    <FiCheck size={14} />
                                                </button>
                                                <button onClick={() => setEditingHeroText(null)} className="p-1.5 text-gray-500 hover:bg-gray-200 rounded-lg">
                                                    <FiX size={14} />
                                                </button>
                                            </>
                                        ) : (
                                            <>
                                                <button onClick={() => setEditingHeroText({ ...hero })} className="p-1.5 text-blue-600 hover:bg-blue-100 rounded-lg">
                                                    <FiEdit2 size={14} />
                                                </button>
                                                <button onClick={() => handleDeleteHeroText(hero.id)} className="p-1.5 text-red-500 hover:bg-red-100 rounded-lg">
                                                    <FiTrash2 size={14} />
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </div>
                            ))}

                            {heroTexts.length === 0 && (
                                <p className="text-center py-4 text-gray-400 text-sm">No hero texts added yet</p>
                            )}
                        </div>
                    </div>

                    {/* Section & CTA Settings */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <MdOutlineTextFields size={22} className="text-pink-600" />
                            Section & CTA Settings
                        </h2>

                        <div className="space-y-4">
                            <div>
                                <label className="text-sm font-medium text-gray-600 mb-1 block">Section Heading</label>
                                <input
                                    type="text"
                                    value={pageSettings.sectionHeading}
                                    onChange={(e) => setPageSettings({ ...pageSettings, sectionHeading: e.target.value })}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition"
                                    placeholder="Commercial Vehicle Strengths"
                                />
                            </div>

                            <div>
                                <label className="text-sm font-medium text-gray-600 mb-1 block">CTA Heading</label>
                                <input
                                    type="text"
                                    value={pageSettings.ctaHeading}
                                    onChange={(e) => setPageSettings({ ...pageSettings, ctaHeading: e.target.value })}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition"
                                    placeholder="Interested in our products?"
                                />
                            </div>

                            <div>
                                <label className="text-sm font-medium text-gray-600 mb-1 block">Button Text</label>
                                <input
                                    type="text"
                                    value={pageSettings.ctaButtonText}
                                    onChange={(e) => setPageSettings({ ...pageSettings, ctaButtonText: e.target.value })}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition"
                                    placeholder="Contact Us"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Save Button */}
                    <button
                        onClick={handleSavePageSettings}
                        disabled={savingSettings}
                        className="flex items-center justify-center gap-2 bg-pink-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    >
                        {savingSettings ? (
                            <>
                                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                                <span>Saving...</span>
                            </>
                        ) : (
                            <>
                                <FiSave size={18} />
                                <span>Save Page Settings</span>
                            </>
                        )}
                    </button>
                </div>
            )}

            {/* ==================== SUBCATEGORIES TAB ==================== */}
            {activeTab === "subcategories" && (
                <div className="space-y-6">
                    {/* Add New Subcategory */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <FiPlus size={20} className="text-pink-600" />
                            Add New Subcategory
                        </h2>

                        <div className="space-y-4">
                            <div>
                                <label className="text-sm font-medium text-gray-600 mb-1 block">Subcategory Name *</label>
                                <input
                                    type="text"
                                    value={newSubcategory.name}
                                    onChange={(e) => setNewSubcategory({ ...newSubcategory, name: e.target.value })}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition"
                                    placeholder="e.g., ASSEMBLY PARTS"
                                />
                            </div>

                            <div>
                                <label className="text-sm font-medium text-gray-600 mb-1 block">Description</label>
                                <textarea
                                    value={newSubcategory.description}
                                    onChange={(e) => setNewSubcategory({ ...newSubcategory, description: e.target.value })}
                                    rows={2}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition resize-none"
                                    placeholder="Brief description..."
                                />
                            </div>

                            <button
                                onClick={handleAddSubcategory}
                                disabled={savingSubcategory || !newSubcategory.name}
                                className="flex items-center justify-center gap-2 bg-pink-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                            >
                                {savingSubcategory ? (
                                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                                ) : (
                                    <FiPlus size={18} />
                                )}
                                <span>Add Subcategory</span>
                            </button>
                        </div>
                    </div>

                    {/* Subcategories List */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <HiOutlineCollection size={20} className="text-pink-600" />
                            Subcategories ({subcategories.length}/15)
                        </h2>

                        <div className="space-y-3">
                            <AnimatePresence>
                                {subcategories.map((subcat, index) => {
                                    const productCount = products.filter(p => p.subcategoryId === subcat.id).length;

                                    return (
                                        <motion.div
                                            key={subcat.id}
                                            initial={{ opacity: 0, y: -10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, x: -20 }}
                                            className="bg-gray-50 rounded-xl overflow-hidden"
                                        >
                                            {editingSubcategory?.id === subcat.id ? (
                                                <div className="p-4 space-y-3">
                                                    <input
                                                        type="text"
                                                        value={editingSubcategory.name}
                                                        onChange={(e) => setEditingSubcategory({ ...editingSubcategory, name: e.target.value })}
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm font-semibold"
                                                        placeholder="Subcategory Name"
                                                    />
                                                    <textarea
                                                        value={editingSubcategory.description || ""}
                                                        onChange={(e) => setEditingSubcategory({ ...editingSubcategory, description: e.target.value })}
                                                        rows={2}
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm resize-none"
                                                        placeholder="Description"
                                                    />
                                                    <div className="flex gap-2">
                                                        <button
                                                            onClick={() => handleUpdateSubcategory(subcat.id)}
                                                            disabled={savingSubcategory}
                                                            className="flex items-center gap-1 px-4 py-2 bg-green-600 text-white rounded-lg text-sm disabled:opacity-50"
                                                        >
                                                            {savingSubcategory ? (
                                                                <div className="animate-spin rounded-full h-3 w-3 border-2 border-white border-t-transparent"></div>
                                                            ) : (
                                                                <FiCheck size={14} />
                                                            )}
                                                            Save
                                                        </button>
                                                        <button
                                                            onClick={() => setEditingSubcategory(null)}
                                                            className="flex items-center gap-1 px-4 py-2 bg-gray-500 text-white rounded-lg text-sm"
                                                        >
                                                            <FiX size={14} /> Cancel
                                                        </button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="p-4">
                                                    <div className="flex items-center justify-between">
                                                        <div className="flex items-center gap-3">
                                                            <span className="w-8 h-8 bg-pink-100 text-pink-600 rounded-full flex items-center justify-center text-sm font-semibold">
                                                                {index + 1}
                                                            </span>
                                                            <div>
                                                                <h3 className="font-semibold text-pink-700">{subcat.name}</h3>
                                                                <p className="text-xs text-gray-500">{productCount} products</p>
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center gap-1">
                                                            <button
                                                                onClick={() => setEditingSubcategory({ ...subcat })}
                                                                className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition"
                                                            >
                                                                <FiEdit2 size={16} />
                                                            </button>
                                                            <button
                                                                onClick={() => handleDeleteSubcategory(subcat.id)}
                                                                className="p-2 text-red-500 hover:bg-red-100 rounded-lg transition"
                                                            >
                                                                <FiTrash2 size={16} />
                                                            </button>
                                                        </div>
                                                    </div>
                                                    {subcat.description && (
                                                        <p className="mt-2 text-sm text-gray-600 ml-11">{subcat.description}</p>
                                                    )}
                                                </div>
                                            )}
                                        </motion.div>
                                    );
                                })}
                            </AnimatePresence>

                            {subcategories.length === 0 && (
                                <div className="text-center py-12 text-gray-400">
                                    <HiOutlineCollection size={48} className="mx-auto mb-3 opacity-50" />
                                    <p>No subcategories added yet</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* ==================== PRODUCTS TAB ==================== */}
            {activeTab === "products" && (
                <div className="space-y-6">
                    {/* Add New Product */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <FiPlus size={20} className="text-pink-600" />
                            Add New Product
                        </h2>

                        <div className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="text-sm font-medium text-gray-600 mb-1 block">Product Title *</label>
                                    <input
                                        type="text"
                                        value={newProduct.title}
                                        onChange={(e) => setNewProduct({ ...newProduct, title: e.target.value })}
                                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition"
                                        placeholder="e.g., ADAPTOR ASSY"
                                    />
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-600 mb-1 block">Subcategory *</label>
                                    <select
                                        value={newProduct.subcategoryId}
                                        onChange={(e) => setNewProduct({ ...newProduct, subcategoryId: e.target.value })}
                                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition"
                                    >
                                        <option value="">Select Subcategory</option>
                                        {subcategories.map(sub => (
                                            <option key={sub.id} value={sub.id}>{sub.name}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="text-sm font-medium text-gray-600 mb-2 block">Product Image *</label>
                                {newProductImagePreview ? (
                                    <div className="relative w-40 h-32 rounded-xl overflow-hidden group">
                                        <img src={newProductImagePreview} alt="Preview" className="w-full h-full object-contain bg-white" />
                                        <button
                                            onClick={() => { setNewProductImage(null); setNewProductImagePreview(""); }}
                                            className="absolute top-2 right-2 bg-red-500 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition"
                                        >
                                            <FiX size={14} />
                                        </button>
                                    </div>
                                ) : (
                                    <button
                                        onClick={() => productImageRef.current?.click()}
                                        className="flex flex-col items-center justify-center w-40 h-32 border-2 border-dashed border-gray-300 rounded-xl text-gray-400 hover:border-pink-400 hover:text-pink-600 transition"
                                    >
                                        <FiImage size={24} />
                                        <span className="text-xs mt-2">Select Image</span>
                                    </button>
                                )}
                                <input
                                    type="file"
                                    ref={productImageRef}
                                    accept="image/*"
                                    onChange={(e) => handleProductImageSelect(e, false)}
                                    className="hidden"
                                />
                            </div>

                            <button
                                onClick={handleAddProduct}
                                disabled={savingProduct || !newProduct.title || !newProduct.subcategoryId || !newProductImage}
                                className="flex items-center justify-center gap-2 bg-pink-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                            >
                                {savingProduct ? (
                                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                                ) : (
                                    <FiPlus size={18} />
                                )}
                                <span>Add Product</span>
                            </button>
                        </div>
                    </div>

                    {/* Products List */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
                            <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                                <BsBox size={20} className="text-pink-600" />
                                Products ({filteredProducts.length})
                            </h2>

                            <select
                                value={selectedSubcategoryFilter}
                                onChange={(e) => setSelectedSubcategoryFilter(e.target.value)}
                                className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none"
                            >
                                <option value="all">All Subcategories</option>
                                {subcategories.map(sub => (
                                    <option key={sub.id} value={sub.id}>{sub.name}</option>
                                ))}
                            </select>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                            <AnimatePresence>
                                {filteredProducts.map((product) => (
                                    <motion.div
                                        key={product.id}
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.95 }}
                                        className="bg-gray-50 rounded-xl overflow-hidden"
                                    >
                                        {editingProduct?.id === product.id ? (
                                            <div className="p-3 space-y-2">
                                                <div className="relative w-full h-28 rounded-lg overflow-hidden bg-white">
                                                    <img
                                                        src={editingProduct.newImagePreview || editingProduct.image}
                                                        alt=""
                                                        className="w-full h-full object-contain"
                                                    />
                                                    <button
                                                        onClick={() => editProductImageRef.current?.click()}
                                                        className="absolute bottom-1 right-1 bg-white/90 text-gray-700 p-1.5 rounded-lg hover:bg-white transition"
                                                    >
                                                        <FiUpload size={12} />
                                                    </button>
                                                    <input
                                                        type="file"
                                                        ref={editProductImageRef}
                                                        accept="image/*"
                                                        onChange={(e) => handleProductImageSelect(e, true)}
                                                        className="hidden"
                                                    />
                                                </div>

                                                <input
                                                    type="text"
                                                    value={editingProduct.title}
                                                    onChange={(e) => setEditingProduct({ ...editingProduct, title: e.target.value })}
                                                    className="w-full px-2 py-1.5 border border-gray-300 rounded-lg text-xs"
                                                    placeholder="Title"
                                                />

                                                <select
                                                    value={editingProduct.subcategoryId}
                                                    onChange={(e) => setEditingProduct({ ...editingProduct, subcategoryId: parseInt(e.target.value) })}
                                                    className="w-full px-2 py-1.5 border border-gray-300 rounded-lg text-xs"
                                                >
                                                    {subcategories.map(sub => (
                                                        <option key={sub.id} value={sub.id}>{sub.name}</option>
                                                    ))}
                                                </select>

                                                <div className="flex gap-1">
                                                    <button
                                                        onClick={() => handleUpdateProduct(product.id)}
                                                        disabled={savingProduct}
                                                        className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 bg-green-600 text-white rounded-lg text-xs disabled:opacity-50"
                                                    >
                                                        <FiCheck size={12} />
                                                    </button>
                                                    <button
                                                        onClick={() => setEditingProduct(null)}
                                                        className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 bg-gray-500 text-white rounded-lg text-xs"
                                                    >
                                                        <FiX size={12} />
                                                    </button>
                                                </div>
                                            </div>
                                        ) : (
                                            <>
                                                <div className="relative h-32 bg-white">
                                                    <img src={product.image} alt={product.title} className="w-full h-full object-contain" />
                                                </div>
                                                <div className="p-2">
                                                    <p className="text-xs text-pink-600 font-medium truncate mb-1">
                                                        {getSubcategoryName(product.subcategoryId)}
                                                    </p>
                                                    <div className="flex items-start justify-between gap-1">
                                                        <p className="text-xs text-gray-800 font-medium line-clamp-2 flex-1">{product.title}</p>
                                                        <div className="flex gap-0.5 shrink-0">
                                                            <button
                                                                onClick={() => setEditingProduct({ ...product, newImage: null, newImagePreview: "" })}
                                                                className="p-1 text-blue-600 hover:bg-blue-100 rounded transition"
                                                            >
                                                                <FiEdit2 size={12} />
                                                            </button>
                                                            <button
                                                                onClick={() => handleDeleteProduct(product.id)}
                                                                className="p-1 text-red-500 hover:bg-red-100 rounded transition"
                                                            >
                                                                <FiTrash2 size={12} />
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            </>
                                        )}
                                    </motion.div>
                                ))}
                            </AnimatePresence>

                            {filteredProducts.length === 0 && (
                                <div className="col-span-full text-center py-12 text-gray-400">
                                    <BsBox size={48} className="mx-auto mb-3 opacity-50" />
                                    <p>No products found</p>
                                    <p className="text-sm mt-1">
                                        {subcategories.length === 0 ? "Add subcategories first" : "Add products to get started"}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}