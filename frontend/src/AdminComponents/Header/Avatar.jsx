import { useRef } from 'react'
import { FiCamera } from 'react-icons/fi'

export default function Avatar({ name, profileUrl, uploadingPhoto, onUpload }) {
    const fileInputRef = useRef(null)

    return (
        <div className="relative group w-16 h-16 shrink-0">
            {/* Hidden file input */}
            <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={onUpload}
            />

            {/* Photo or initial letter */}
            {profileUrl ? (
                <img
                    src={profileUrl}
                    alt="Profile"
                    className="w-16 h-16 rounded-full object-cover shadow-sm"
                />
            ) : (
                <div className="w-16 h-16 rounded-full bg-pink-600 text-black font-bold text-2xl flex items-center justify-center shadow-sm">
                    {name?.charAt(0)?.toUpperCase() || "U"}
                </div>
            )}

            {/* Hover overlay */}
            <div
                onClick={() => fileInputRef.current?.click()}
                className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition cursor-pointer"
            >
                {uploadingPhoto
                    ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    : <FiCamera size={16} className="text-white" />
                }
            </div>
        </div>
    )
}