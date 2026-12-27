import mongoose from 'mongoose'

const incidentSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            trim: true,
            maxlength: 120
        },
        category: {
            type: String,
            index: true
        },
        description: {
            type: String,
            trim: true
        },
        lat: {
            type: String,
            default: ''
        },
        lng: {
            type: String,
            default: ''
        },
        image: {
            type: String, // Cloudinary URL or base64 data URI
            default: ''
        },
        imagePublicId: {
            type: String, // Cloudinary URL or base64 data URI
            default: ''
        },

        authorName: {
            type: String,
            default: 'Anonymous Citizen',
            trim: true
        },
        authorEmail: {
            type: String,
            lowercase: true,
            trim: true,
            index: true
        }
    },
    {
        timestamps: true // Automatically creates createdAt and updatedAt
    }
);

const Incident = mongoose.model('Incident',incidentSchema)
export default Incident;