import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiMail, FiTrash2, FiPhone } from "react-icons/fi";
import { BsChatLeftText } from "react-icons/bs";
import { useToast } from "../../../Utility/ToastProvider.jsx";
import { fetchWrapper } from "../../../Utility/fetchWrapper.js";

export default function ContactSubmissionsPage() {
    const { showToast } = useToast();
    const [submissions, setSubmissions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedMessage, setSelectedMessage] = useState(null);
    const [deleteConfirmId, setDeleteConfirmId] = useState(null);

    useEffect(() => {
        fetchSubmissions();
    }, []);

    const fetchSubmissions = async () => {
        setLoading(true);
        try {
            const data = await fetchWrapper("/api/v1/content/contact/submissions", "GET");
            if (data.success) {
                setSubmissions(data.data);
            }
        } catch (err) {
            showToast("Failed to fetch submissions", "error");
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        try {
            const data = await fetchWrapper(`/api/v1/content/contact/submissions/${deleteConfirmId}`, "DELETE");
            if (data.success) {
                setSubmissions(submissions.filter(s => s.id !== deleteConfirmId));
                showToast("Deleted successfully", "success");
                if (selectedMessage?.id === deleteConfirmId) setSelectedMessage(null);
                setDeleteConfirmId(null);
            }
        } catch (err) {
            showToast("Failed to delete", "error");
            setDeleteConfirmId(null);
        }
    };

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
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Contact Submissions</h1>
                    <p className="text-gray-500 text-sm mt-1">All messages received from the contact form</p>
                </div>
            </div>

            {submissions.length === 0 ? (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center text-gray-400">
                    <BsChatLeftText size={48} className="mx-auto mb-3 opacity-50" />
                    <p>No contact submissions yet</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* List */}
                    <div className="lg:col-span-1 space-y-3">
                        <p className="text-sm text-gray-500 font-medium">
                            {submissions.length} submission{submissions.length > 1 ? "s" : ""}
                        </p>
                        <AnimatePresence>
                            {submissions.map((sub) => (
                                <motion.div
                                    key={sub.id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    onClick={() => setSelectedMessage(sub)}
                                    className={`bg-white rounded-xl border p-4 cursor-pointer transition hover:shadow-md ${selectedMessage?.id === sub.id
                                            ? "border-pink-400 shadow-md"
                                            : "border-gray-100"
                                        }`}
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="min-w-0">
                                            <p className="font-semibold text-gray-800 text-sm truncate">{sub.name}</p>
                                            <p className="text-xs text-pink-600 truncate mt-0.5">{sub.email}</p>
                                            <p className="text-xs text-gray-500 truncate mt-1">{sub.message}</p>
                                        </div>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); setDeleteConfirmId(sub.id); }}
                                            className="p-1.5 text-red-400 hover:bg-red-50 rounded-lg flex-shrink-0"
                                        >
                                            <FiTrash2 size={14} />
                                        </button>
                                    </div>
                                    <p className="text-xs text-gray-400 mt-2">
                                        {new Date(sub.submittedAt).toLocaleDateString("en-IN", {
                                            day: "2-digit", month: "short", year: "numeric"
                                        })}
                                    </p>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>

                    {/* Detail View */}
                    <div className="lg:col-span-2">
                        {selectedMessage ? (
                            <motion.div
                                key={selectedMessage.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6"
                            >
                                <div className="flex items-start justify-between mb-6">
                                    <div>
                                        <h2 className="text-xl font-bold text-gray-800">{selectedMessage.name}</h2>
                                        <p className="text-xs text-gray-400 mt-1">
                                            {new Date(selectedMessage.submittedAt).toLocaleString("en-IN")}
                                        </p>
                                    </div>
                                    <button
                                        onClick={() => setDeleteConfirmId(selectedMessage.id)}
                                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition"
                                    >
                                        <FiTrash2 size={16} />
                                    </button>
                                </div>

                                <div className="space-y-4">
                                    <div className="flex items-center gap-3 bg-gray-50 rounded-xl p-3">
                                        <FiMail size={16} className="text-pink-600 flex-shrink-0" />
                                        <div>
                                            <p className="text-xs text-gray-500">Email</p>
                                            <a href={`mailto:${selectedMessage.email}`} className="text-sm font-medium text-pink-600 hover:underline">
                                                {selectedMessage.email}
                                            </a>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3 bg-gray-50 rounded-xl p-3">
                                        <FiPhone size={16} className="text-pink-600 flex-shrink-0" />
                                        <div>
                                            <p className="text-xs text-gray-500">Phone</p>
                                            <a href={`tel:${selectedMessage.phone}`} className="text-sm font-medium text-gray-800 hover:underline">
                                                {selectedMessage.phone}
                                            </a>
                                        </div>
                                    </div>

                                    <div className="bg-gray-50 rounded-xl p-4">
                                        <p className="text-xs text-gray-500 mb-2">Message</p>
                                        <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                                            {selectedMessage.message}
                                        </p>
                                    </div>

                                    <a
                                        href={`mailto:${selectedMessage.email}?subject=Re: Your inquiry&body=Dear ${selectedMessage.name},%0D%0A%0D%0A`}
                                        className="inline-flex items-center gap-2 px-5 py-2.5 bg-pink-600 text-white rounded-xl text-sm font-medium hover:bg-pink-700 transition"
                                    >
                                        <FiMail size={16} /> Reply via Email
                                    </a>
                                </div>
                            </motion.div>
                        ) : (
                            <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center text-gray-400 h-full flex flex-col items-center justify-center">
                                <BsChatLeftText size={40} className="mb-3 opacity-40" />
                                <p>Select a message to view details</p>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Delete Confirm Modal */}
            <AnimatePresence>
                {deleteConfirmId && (
                    <motion.div
                        className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setDeleteConfirmId(null)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-white rounded-2xl shadow-2xl p-6 w-[90%] max-w-sm"
                        >
                            <div className="flex items-center justify-center w-12 h-12 bg-red-100 rounded-full mx-auto mb-4">
                                <FiTrash2 size={22} className="text-red-500" />
                            </div>
                            <h3 className="text-lg font-semibold text-gray-800 text-center">Delete Submission?</h3>
                            <p className="text-sm text-gray-500 text-center mt-1 mb-6">
                                This action cannot be undone.
                            </p>
                            <div className="flex gap-3">
                                <button
                                    onClick={() => setDeleteConfirmId(null)}
                                    className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleDelete}
                                    className="flex-1 py-2.5 bg-red-500 text-white rounded-xl text-sm font-medium hover:bg-red-600 transition"
                                >
                                    Delete
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}