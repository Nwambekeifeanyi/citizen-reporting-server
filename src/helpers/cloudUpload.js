import path from 'path';
import multer from 'multer';
import cloudinary from './cloudinary.js';
import { CloudinaryStorage } from 'multer-storage-cloudinary';

// Cloudinary storage for citizen incident photos
const incidentStorage = new CloudinaryStorage({
    cloudinary,
    params: {
        folder: 'citizenwatch/incidents',
        allowed_formats: ['jpg', 'jpeg', 'png'],
        public_id: (req, file) => 'incident_' + Date.now()
    }
});

// Allow only JPG, JPEG, and PNG incident photos
const fileFilter = (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();

    if (ext !== '.jpg' && ext !== '.jpeg' && ext !== '.png') {
        req.fileValidationError = 'Only JPG, JPEG, and PNG images are allowed.';
        return cb(new Error(req.fileValidationError), false);
    }

    cb(null, true);
};

const uploader = multer({
    storage: incidentStorage,
    fileFilter,
    limits: { fileSize: 10 * 1024 * 1024 } // 10 MB limit
}).single('image');

// Wrapper so Multer/Cloudinary errors return JSON instead of HTML
const cloudUpload = (req, res, next) => {
    uploader(req, res, (err) => {
        if (err) {
            return res.status(400).json({
                success: false,
                message: req.fileValidationError || err.message || 'Image upload failed.'
            });
        }
        next();
    });
};

export default cloudUpload;   