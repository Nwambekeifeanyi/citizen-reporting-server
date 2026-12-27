import mongoose from "mongoose";
import User from "../models/user.js";
import bcrypt from "bcrypt";
import { regDate, time, today } from "../middlewares/date.js";
import Incident from "../models/incident.js";

const userCont = {
getHome: async (req, res) => {
    try {
        const this_user_id = req.user;
        const this_user = this_user_id
            ? await User.findById(this_user_id).select('-password')
            : null;

        // Most recent reported incidents across all users
        const recents = await Incident.find()
            .sort({ createdAt: -1 })
            .limit(10)
            .lean();

        console.log(recents);

        // Match user reports case-insensitively by email, or by user reference if present
        let myIncidents = [];
        if (this_user) {
            const filters = [];
            if (this_user.email) {
                const escapedEmail = String(this_user.email)
                    .trim()
                    .replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                filters.push({ authorEmail: new RegExp(`^${escapedEmail}$`, 'i') });
            }
            if (this_user._id) {
                filters.push(
                    { userId: this_user._id },
                    { author: this_user._id },
                    { authorId: this_user._id }
                );
            }

            myIncidents = filters.length
                ? await Incident.find({ $or: filters }).sort({ createdAt: -1 }).lean()
                : [];
        }

        console.log(myIncidents);
        
        // Count incidents per category for quick dashboard stats/badges
        const categoryAgg = await Incident.aggregate([
            {
                $group: {
                    _id: '$category',
                    count: { $sum: 1 }
                }
            }
        ]);

        const countByCategory = new Map(
            categoryAgg.map((row) => [row._id, row.count])
        );

        const categories = ['Accident', 'Fighting', 'Rioting', 'Fire', 'Robbery', 'Infrastructure'];

        const categoryCounts = categories.map((cat) => ({
            category: cat,
            count: countByCategory.get(cat) || 0
        }));

        const totalIncidents = await Incident.countDocuments();

        return res.status(200).json({
            success: true,
            data: {
                user: this_user,
                recents,
                myIncidents,
                categoryCounts,
                totalIncidents
            }
        });
    } catch (error) {
        console.error('getHome error:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to load incidents',
            error: error.message
        });
    }
},

reportIncident: async (req, res) => {
    try {
        const title = (req.body?.title || '').trim();
        const category = (req.body?.category || '').trim();
        const description = (req.body?.description || '').trim();
        const lat = req.body?.lat ? String(req.body.lat).trim() : '';
        const lng = req.body?.lng ? String(req.body.lng).trim() : '';

        // CloudinaryStorage puts the uploaded URL on req.file.path (or secure_url/url)
        const uploadedImageUrl =
            req.file?.path || req.file?.secure_url || req.file?.url || '';
        const image = uploadedImageUrl || (req.body?.image ? String(req.body.image).trim() : '');

        const ALLOWED_CATEGORIES = [
            'Accident',
            'Fighting',
            'Rioting',
            'Fire',
            'Robbery',
            'Infrastructure'
        ];

        if (!title || !description) {
            return res.status(400).json({
                success: false,
                message: 'Incident title and description are required.'
            });
        }

        if (!ALLOWED_CATEGORIES.includes(category)) {
            return res.status(400).json({
                success: false,
                message: 'Please select a valid incident category.'
            });
        }

        // Use authenticated user if middleware sets req.user, otherwise fall back to payload
        let authorName = (req.body?.authorName || 'Anonymous').trim();
        let authorEmail = (req.body?.authorEmail || 'anonymous@citizenwatch.ng')
            .trim()
            .toLowerCase();

        if (req.user) {
            const user = await User.findById(req.user).select('name email').lean();
            if (user) {
                authorName = user.name || authorName;
                authorEmail = user.email || authorEmail;
            }
        }

        const incident = await Incident.create({
            title,
            category,
            description,
            lat,
            lng,
            image,
            imagePublicId: req.file?.filename || '',
            authorName,
            authorEmail
        });

        return res.status(201).json({
            success: true,
            message: 'Incident submitted successfully!',
            incident
        });
    } catch (error) {
        console.error('Report incident error:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to submit incident. Please try again.',
            error: error.message
        });
    }
},




};

export default userCont;
