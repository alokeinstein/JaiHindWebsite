// import ImageKit from '@imagekit/nodejs';
import ImageKit from "imagekit";
export const imagekit = new ImageKit({
    publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
    privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
    urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT,  // e.g., https://ik.imagekit.io/your_imagekit_id
});

// Upload file to ImageKit
export const uploadToImageKit = async (file, folder = "uploads") => {
    try {
        const result = await imagekit.upload({
            file: file.buffer,  // Convert buffer to base64
            fileName: `${Date.now()}-${file.originalname.replace(/\s/g, '-')}`,
            folder: `${folder}`,
            useUniqueFileName: true,
        });

        return {
            fileId: result.fileId,
            name: result.name,
            url: result.url,
            thumbnailUrl: result.thumbnailUrl,
            filePath: result.filePath,
            size: result.size,
            fileType: result.fileType,
        };
    } catch (error) {
        console.error("ImageKit upload error:", error);
        return { success: false, error: error.message };
    }
};

// Delete file from ImageKit
export const deleteFromImageKit = async (fileId) => {
    try {
        await imagekit.deleteFile(fileId);
        return { success: true };
    } catch (error) {
        console.error("ImageKit delete error:", error);
        return { success: false, error: error.message };
    }
};

// Get auth params for client-side direct uploads
export const getImageKitAuth = () => {
    return imagekit.getAuthenticationParameters();
};

// Generate optimized URL
export const getOptimizedUrl = (filePath, { width, height, quality = 80 } = {}) => {
    const transformation = [];
    if (width) transformation.push({ width: String(width) });
    if (height) transformation.push({ height: String(height) });
    if (quality) transformation.push({ quality: String(quality) });

    return imagekit.url({
        path: filePath,
        transformation
    });
};