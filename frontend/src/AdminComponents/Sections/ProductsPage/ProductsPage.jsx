import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiUpload, FiPlus, FiTrash2, FiEdit2, FiSave, FiX, FiCheck, FiImage, FiEye, FiEyeOff, FiFilter } from "react-icons/fi";
import { MdOutlineTextFields, MdCategory } from "react-icons/md";
import { BsBox } from "react-icons/bs";
import { useToast } from "../../../Utility/ToastProvider";
import { fetchWrapper } from "../../../Utility/fetchWrapper";

export default function ProductsPage() {
    const { showToast } = useToast();

    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState("header"); // "header" | "categories" | "products"

    // ==================== HEADER STATE ====================
    const [headerData, setHeaderData] = useState({
        title: "Our Products",
    });
    const [savingHeader, setSavingHeader] = useState(false);

    // ==================== CATEGORIES STATE ====================
    const [categories, setCategories] = useState([]);
    const [newCategory, setNewCategory] = useState({ name: "", slug: "" });
    const [editingCategory, setEditingCategory] = useState(null);
    const [savingCategory, setSavingCategory] = useState(false);

    // ==================== PRODUCTS STATE ====================
    const [products, setProducts] = useState([]);
    const [selectedCategoryFilter, setSelectedCategoryFilter] = useState("all");
    const [newProduct, setNewProduct] = useState({ name: "", description: "", categoryId: "" });
    const [newProductImage, setNewProductImage] = useState(null);
    const [newProductImagePreview, setNewProductImagePreview] = useState("");
    const [editingProduct, setEditingProduct] = useState(null);
    const [savingProduct, setSavingProduct] = useState(false);
    const productImageRef = useRef(null);
    const editProductImageRef = useRef(null);

    // ==================== FETCH DATA ====================
    useEffect(() => {
        fetchProductsData();
    }, []);

    const fetchProductsData = async () => {
        setLoading(true);
        try {
            const data = await fetchWrapper("/api/v1/content/products", "GET");

            if (data.success) {
                if (data.data.header) {
                    setHeaderData(data.data.header);
                }
                if (data.data.categories) {
                    setCategories(data.data.categories);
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

    // ==================== HEADER HANDLERS ====================
    const handleSaveHeader = async () => {
        if (!headerData.title) {
            showToast("Please enter a title", "error");
            return;
        }

        setSavingHeader(true);
        try {
            const data = await fetchWrapper("/api/v1/content/products/header", "PUT", headerData);

            if (data.success) {
                showToast("Header updated successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to update header", "error");
        } finally {
            setSavingHeader(false);
        }
    };

    // ==================== CATEGORY HANDLERS ====================
    const generateSlug = (name) => {
        return name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
    };

    const handleAddCategory = async () => {
        if (!newCategory.name) {
            showToast("Please enter category name", "error");
            return;
        }

        if (categories.length >= 10) {
            showToast("Maximum 10 categories allowed", "error");
            return;
        }

        setSavingCategory(true);
        try {
            const slug = newCategory.slug || generateSlug(newCategory.name);
            const data = await fetchWrapper("/api/v1/content/products/categories", "POST", {
                name: newCategory.name,
                slug,
            });

            if (data.success) {
                setCategories([...categories, data.data]);
                setNewCategory({ name: "", slug: "" });
                showToast("Category added successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to add category", "error");
        } finally {
            setSavingCategory(false);
        }
    };

    const handleUpdateCategory = async (id) => {
        if (!editingCategory.name) {
            showToast("Please enter category name", "error");
            return;
        }

        setSavingCategory(true);
        try {
            const slug = editingCategory.slug || generateSlug(editingCategory.name);
            const data = await fetchWrapper(`/api/v1/content/products/categories/${id}`, "PUT", {
                name: editingCategory.name,
                slug,
            });

            if (data.success) {
                setCategories(categories.map(c => c.id === id ? data.data : c));
                setEditingCategory(null);
                showToast("Category updated successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to update category", "error");
        } finally {
            setSavingCategory(false);
        }
    };

    const handleDeleteCategory = async (id) => {
        // Check if category has products
        const categoryProducts = products.filter(p => p.categoryId === id);
        if (categoryProducts.length > 0) {
            showToast(`Cannot delete category with ${categoryProducts.length} products. Delete products first.`, "error");
            return;
        }

        if (categories.length <= 1) {
            showToast("At least one category is required", "error");
            return;
        }

        try {
            const data = await fetchWrapper(`/api/v1/content/products/categories/${id}`, "DELETE");

            if (data.success) {
                setCategories(categories.filter(c => c.id !== id));
                showToast("Category deleted successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to delete category", "error");
        }
    };

    const handleToggleCategoryVisibility = async (id) => {
        const category = categories.find(c => c.id === id);
        try {
            const data = await fetchWrapper(`/api/v1/content/products/categories/${id}/toggle`, "PUT");

            if (data.success) {
                setCategories(categories.map(c => c.id === id ? { ...c, isActive: !c.isActive } : c));
                showToast(`Category ${category.isActive ? "hidden" : "visible"} now`, "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to update category", "error");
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
        if (!newProduct.name || !newProduct.description || !newProduct.categoryId) {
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
            formData.append("name", newProduct.name);
            formData.append("description", newProduct.description);
            formData.append("categoryId", newProduct.categoryId);
            formData.append("image", newProductImage);

            const data = await fetchWrapper("/api/v1/content/products/items", "POST", formData, true);

            if (data.success) {
                setProducts([...products, data.data]);
                setNewProduct({ name: "", description: "", categoryId: "" });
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
        if (!editingProduct.name || !editingProduct.description || !editingProduct.categoryId) {
            showToast("Please fill all required fields", "error");
            return;
        }

        setSavingProduct(true);
        try {
            const formData = new FormData();
            formData.append("name", editingProduct.name);
            formData.append("description", editingProduct.description);
            formData.append("categoryId", editingProduct.categoryId);

            if (editingProduct.newImage) {
                formData.append("image", editingProduct.newImage);
            }

            const data = await fetchWrapper(`/api/v1/content/products/items/${id}`, "PUT", formData, true);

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
            const data = await fetchWrapper(`/api/v1/content/products/items/${id}`, "DELETE");

            if (data.success) {
                setProducts(products.filter(p => p.id !== id));
                showToast("Product deleted successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to delete product", "error");
        }
    };

    const handleEditProductStart = (product) => {
        setEditingProduct({
            ...product,
            newImage: null,
            newImagePreview: "",
        });
    };

    // ==================== HELPERS ====================
    const filteredProducts = selectedCategoryFilter === "all"
        ? products
        : products.filter(p => p.categoryId === parseInt(selectedCategoryFilter));

    const getCategoryName = (categoryId) => {
        const category = categories.find(c => c.id === categoryId);
        return category?.name || "Unknown";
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
                    <h1 className="text-2xl font-bold text-gray-800">Products</h1>
                    <p className="text-gray-500 text-sm mt-1">
                        Manage product categories and items
                    </p>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 mb-6 border-b border-gray-200 overflow-x-auto">
                {[
                    { id: "header", label: "Header", icon: <MdOutlineTextFields size={18} /> },
                    { id: "categories", label: "Categories", icon: <MdCategory size={18} /> },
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

            {/* ==================== HEADER TAB ==================== */}
            {activeTab === "header" && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                        <MdOutlineTextFields size={22} className="text-pink-600" />
                        Page Header
                    </h2>

                    <div className="space-y-4">
                        {/* Title */}
                        <div>
                            <label className="text-sm font-medium text-gray-600 mb-1 block">
                                Page Title *
                            </label>
                            <input
                                type="text"
                                value={headerData.title}
                                onChange={(e) => setHeaderData({ ...headerData, title: e.target.value })}
                                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition"
                                placeholder="Our Products"
                            />
                        </div>

                        {/* Preview */}
                        <div className="mt-6 p-6 bg-gray-100 rounded-xl">
                            <h3 className="text-2xl font-bold text-slate-900">{headerData.title || "Page Title"}</h3>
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

            {/* ==================== CATEGORIES TAB ==================== */}
            {activeTab === "categories" && (
                <div className="space-y-6">
                    {/* Add New Category */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <FiPlus size={20} className="text-pink-600" />
                            Add New Category
                        </h2>

                        <div className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="text-sm font-medium text-gray-600 mb-1 block">
                                        Category Name *
                                    </label>
                                    <input
                                        type="text"
                                        value={newCategory.name}
                                        onChange={(e) => setNewCategory({
                                            ...newCategory,
                                            name: e.target.value,
                                            slug: generateSlug(e.target.value)
                                        })}
                                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition"
                                        placeholder="e.g., Commercial Vehicles"
                                    />
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-600 mb-1 block">
                                        URL Slug
                                    </label>
                                    <input
                                        type="text"
                                        value={newCategory.slug}
                                        onChange={(e) => setNewCategory({ ...newCategory, slug: e.target.value })}
                                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition bg-gray-50"
                                        placeholder="auto-generated"
                                    />
                                    <p className="text-xs text-gray-400 mt-1">URL: /our-products/{newCategory.slug || "slug"}</p>
                                </div>
                            </div>

                            <button
                                onClick={handleAddCategory}
                                disabled={savingCategory || !newCategory.name}
                                className="flex items-center justify-center gap-2 bg-pink-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                            >
                                {savingCategory ? (
                                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                                ) : (
                                    <FiPlus size={18} />
                                )}
                                <span>Add Category</span>
                            </button>
                        </div>
                    </div>

                    {/* Categories List */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <MdCategory size={20} className="text-pink-600" />
                            Categories ({categories.length}/10)
                        </h2>

                        <div className="space-y-3">
                            <AnimatePresence>
                                {categories.map((category, index) => (
                                    <motion.div
                                        key={category.id}
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, x: -20 }}
                                        className={`p-4 rounded-xl ${category.isActive ? "bg-gray-50" : "bg-gray-100 opacity-60"}`}
                                    >
                                        {editingCategory?.id === category.id ? (
                                            /* Edit Mode */
                                            <div className="space-y-3">
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                    <input
                                                        type="text"
                                                        value={editingCategory.name}
                                                        onChange={(e) => setEditingCategory({
                                                            ...editingCategory,
                                                            name: e.target.value,
                                                            slug: generateSlug(e.target.value)
                                                        })}
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                                                        placeholder="Category Name"
                                                    />
                                                    <input
                                                        type="text"
                                                        value={editingCategory.slug}
                                                        onChange={(e) => setEditingCategory({ ...editingCategory, slug: e.target.value })}
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                                                        placeholder="URL Slug"
                                                    />
                                                </div>
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => handleUpdateCategory(category.id)}
                                                        disabled={savingCategory}
                                                        className="flex items-center gap-1 px-4 py-2 bg-green-600 text-white rounded-lg text-sm disabled:opacity-50"
                                                    >
                                                        {savingCategory ? (
                                                            <div className="animate-spin rounded-full h-3 w-3 border-2 border-white border-t-transparent"></div>
                                                        ) : (
                                                            <FiCheck size={14} />
                                                        )}
                                                        Save
                                                    </button>
                                                    <button
                                                        onClick={() => setEditingCategory(null)}
                                                        className="flex items-center gap-1 px-4 py-2 bg-gray-500 text-white rounded-lg text-sm"
                                                    >
                                                        <FiX size={14} /> Cancel
                                                    </button>
                                                </div>
                                            </div>
                                        ) : (
                                            /* View Mode */
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                                                    <span className="flex items-center justify-center w-8 h-8 bg-pink-100 text-pink-600 rounded-full text-sm font-semibold">
                                                        {index + 1}
                                                    </span>
                                                    <div>
                                                        <h3 className="font-semibold text-gray-800">{category.name}</h3>
                                                        <p className="text-xs text-gray-400">/our-products/{category.slug}</p>
                                                    </div>
                                                    {!category.isActive && (
                                                        <span className="px-2 py-0.5 bg-gray-300 text-gray-600 text-xs rounded-full">Hidden</span>
                                                    )}
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <button
                                                        onClick={() => handleToggleCategoryVisibility(category.id)}
                                                        className={`p-2 rounded-lg transition ${category.isActive
                                                            ? "text-green-600 hover:bg-green-100"
                                                            : "text-gray-400 hover:bg-gray-200"
                                                            }`}
                                                        title={category.isActive ? "Hide category" : "Show category"}
                                                    >
                                                        {category.isActive ? <FiEye size={16} /> : <FiEyeOff size={16} />}
                                                    </button>
                                                    <button
                                                        onClick={() => setEditingCategory({ ...category })}
                                                        className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition"
                                                    >
                                                        <FiEdit2 size={16} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteCategory(category.id)}
                                                        className="p-2 text-red-500 hover:bg-red-100 rounded-lg transition"
                                                    >
                                                        <FiTrash2 size={16} />
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                    </motion.div>
                                ))}
                            </AnimatePresence>

                            {categories.length === 0 && (
                                <div className="text-center py-12 text-gray-400">
                                    <MdCategory size={48} className="mx-auto mb-3 opacity-50" />
                                    <p>No categories added yet</p>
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
                                    <label className="text-sm font-medium text-gray-600 mb-1 block">
                                        Product Name *
                                    </label>
                                    <input
                                        type="text"
                                        value={newProduct.name}
                                        onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition"
                                        placeholder="e.g., Injection Moulded Parts"
                                    />
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-600 mb-1 block">
                                        Category *
                                    </label>
                                    <select
                                        value={newProduct.categoryId}
                                        onChange={(e) => setNewProduct({ ...newProduct, categoryId: e.target.value })}
                                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition"
                                    >
                                        <option value="">Select Category</option>
                                        {categories.filter(c => c.isActive).map(cat => (
                                            <option key={cat.id} value={cat.id}>{cat.name}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="text-sm font-medium text-gray-600 mb-1 block">
                                    Description *
                                </label>
                                <textarea
                                    value={newProduct.description}
                                    onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                                    rows={3}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition resize-none"
                                    placeholder="Product description..."
                                />
                            </div>

                            {/* Image */}
                            <div>
                                <label className="text-sm font-medium text-gray-600 mb-2 block">
                                    Product Image *
                                </label>
                                {newProductImagePreview ? (
                                    <div className="relative w-48 h-32 rounded-xl overflow-hidden group">
                                        <img src={newProductImagePreview} alt="Preview" className="w-full h-full object-cover" />
                                        <button
                                            onClick={() => {
                                                setNewProductImage(null);
                                                setNewProductImagePreview("");
                                            }}
                                            className="absolute top-2 right-2 bg-red-500 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition"
                                        >
                                            <FiX size={14} />
                                        </button>
                                    </div>
                                ) : (
                                    <button
                                        onClick={() => productImageRef.current?.click()}
                                        className="flex flex-col items-center justify-center w-48 h-32 border-2 border-dashed border-gray-300 rounded-xl text-gray-400 hover:border-pink-400 hover:text-pink-600 transition"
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
                                disabled={savingProduct || !newProduct.name || !newProduct.description || !newProduct.categoryId || !newProductImage}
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

                            {/* Category Filter */}
                            <div className="flex items-center gap-2">
                                <FiFilter size={16} className="text-gray-400" />
                                <select
                                    value={selectedCategoryFilter}
                                    onChange={(e) => setSelectedCategoryFilter(e.target.value)}
                                    className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none"
                                >
                                    <option value="all">All Categories</option>
                                    {categories.map(cat => (
                                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            <AnimatePresence>
                                {filteredProducts.map((product, index) => (
                                    <motion.div
                                        key={product.id}
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.95 }}
                                        className="bg-gray-50 rounded-xl overflow-hidden"
                                    >
                                        {editingProduct?.id === product.id ? (
                                            /* Edit Mode */
                                            <div className="p-4 space-y-3">
                                                {/* Edit Image */}
                                                <div className="relative w-full h-36 rounded-lg overflow-hidden bg-gray-200">
                                                    <img
                                                        src={editingProduct.newImagePreview || editingProduct.image}
                                                        alt=""
                                                        className="w-full h-full object-cover"
                                                    />
                                                    <button
                                                        onClick={() => editProductImageRef.current?.click()}
                                                        className="absolute bottom-2 right-2 bg-white/90 text-gray-700 p-2 rounded-lg hover:bg-white transition"
                                                    >
                                                        <FiUpload size={14} />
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
                                                    value={editingProduct.name}
                                                    onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm font-semibold"
                                                    placeholder="Product Name"
                                                />

                                                <select
                                                    value={editingProduct.categoryId}
                                                    onChange={(e) => setEditingProduct({ ...editingProduct, categoryId: parseInt(e.target.value) })}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                                                >
                                                    {categories.map(cat => (
                                                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                                                    ))}
                                                </select>

                                                <textarea
                                                    value={editingProduct.description}
                                                    onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                                                    rows={3}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm resize-none"
                                                    placeholder="Description"
                                                />

                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => handleUpdateProduct(product.id)}
                                                        disabled={savingProduct}
                                                        className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-green-600 text-white rounded-lg text-sm disabled:opacity-50"
                                                    >
                                                        {savingProduct ? (
                                                            <div className="animate-spin rounded-full h-3 w-3 border-2 border-white border-t-transparent"></div>
                                                        ) : (
                                                            <FiCheck size={14} />
                                                        )}
                                                        Save
                                                    </button>
                                                    <button
                                                        onClick={() => setEditingProduct(null)}
                                                        className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-gray-500 text-white rounded-lg text-sm"
                                                    >
                                                        <FiX size={14} /> Cancel
                                                    </button>
                                                </div>
                                            </div>
                                        ) : (
                                            /* View Mode */
                                            <>
                                                <div className="relative h-40 bg-gray-200">
                                                    <img
                                                        src={product.image}
                                                        alt={product.name}
                                                        className="w-full h-full object-cover"
                                                    />
                                                    <span className="absolute top-2 left-2 px-2 py-1 bg-pink-600 text-white text-xs font-medium rounded">
                                                        {getCategoryName(product.categoryId)}
                                                    </span>
                                                </div>
                                                <div className="p-4">
                                                    <div className="flex items-start justify-between mb-2">
                                                        <h3 className="font-semibold text-gray-800">{product.name}</h3>
                                                        <div className="flex gap-1 shrink-0">
                                                            <button
                                                                onClick={() => handleEditProductStart(product)}
                                                                className="p-1.5 text-blue-600 hover:bg-blue-100 rounded-lg transition"
                                                            >
                                                                <FiEdit2 size={14} />
                                                            </button>
                                                            <button
                                                                onClick={() => handleDeleteProduct(product.id)}
                                                                className="p-1.5 text-red-500 hover:bg-red-100 rounded-lg transition"
                                                            >
                                                                <FiTrash2 size={14} />
                                                            </button>
                                                        </div>
                                                    </div>
                                                    <p className="text-xs text-gray-600 line-clamp-3">{product.description}</p>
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
                                        {selectedCategoryFilter !== "all" ? "Try selecting a different category" : "Add products to get started"}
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