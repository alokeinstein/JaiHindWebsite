import multer from "multer";

// All files go to memory — nothing saved to disk
const storage = multer.memoryStorage();

const CSV_TYPES = ["text/csv"];
const CSV_EXTENSIONS = [".csv"];

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

const VIDEO_TYPES = ["video/mp4", "video/webm", "video/ogg"];

const DOCUMENT_TYPES = [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

const videoFilter = (req, file, cb) => {
    if (VIDEO_TYPES.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error("Only MP4, WebM, or OGG videos are allowed"), false);
    }
};

const mediaFilter = (req, file, cb) => {
    const allowed = [...IMAGE_TYPES, ...VIDEO_TYPES];
    if (allowed.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error("Only images (JPEG, PNG, WebP) or videos (MP4, WebM) are allowed"), false);
    }
};

// CSV only — for bulk employee upload
const csvFilter = (req, file, cb) => {
    const isCSV =
        CSV_TYPES.includes(file.mimetype) ||
        CSV_EXTENSIONS.some((ext) => file.originalname.toLowerCase().endsWith(ext));

    if (isCSV) {
        cb(null, true);
    } else {
        cb(new Error("Only CSV files are allowed for bulk upload"), false);
    }
};

// Images only — for profile picture upload
const imageFilter = (req, file, cb) => {
    if (IMAGE_TYPES.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error("Only JPEG, PNG, or WEBP images are allowed"), false);
    }
};

// Documents only — for any document upload (PDF, DOC, DOCX)
const documentFilter = (req, file, cb) => {
    if (DOCUMENT_TYPES.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error("Only PDF, DOC, or DOCX files are allowed"), false);
    }
};

// Mixed — for any upload that allows all types (CSV + images + docs)
const allFilesFilter = (req, file, cb) => {
    const allAllowed = [...CSV_TYPES, ...IMAGE_TYPES, ...VIDEO_TYPES, ...DOCUMENT_TYPES];
    const isCSVByExtension = CSV_EXTENSIONS.some((ext) =>
        file.originalname.toLowerCase().endsWith(ext)
    );

    if (allAllowed.includes(file.mimetype) || isCSVByExtension) {
        cb(null, true);
    } else {
        cb(new Error("Unsupported file type"), false);
    }
};

//  Export 4 multer instances — use whichever fits the route
export const csvUpload = multer({
    storage,
    fileFilter: csvFilter,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});

export const imageUpload = multer({
    storage,
    fileFilter: imageFilter,
    limits: { fileSize: 3 * 1024 * 1024 }, // 3MB
});

export const documentUpload = multer({
    storage,
    fileFilter: documentFilter,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
});

export const videoUpload = multer({
    storage,
    fileFilter: videoFilter,
    limits: { fileSize: 100 * 1024 * 1024 }, // 100MB for videos
});

export const mediaUpload = multer({
    storage,
    fileFilter: mediaFilter,
    limits: { fileSize: 10 * 1024 * 1024 },
});


export const upload = multer({
    storage,
    fileFilter: allFilesFilter,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
});

export const handleMulterError = (err, req, res, next) => {
    if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({ success: false, message: 'File too large' });
        }
        return res.status(400).json({ success: false, message: err.message });
    }
    if (err) {
        return res.status(400).json({ success: false, message: err.message });
    }
    next();
};