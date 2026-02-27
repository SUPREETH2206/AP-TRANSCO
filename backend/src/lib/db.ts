import mongoose from 'mongoose';
import * as dotenv from 'dotenv';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/ap-transco-ptis';

export const connectDB = async () => {
    try {
        if (mongoose.connection.readyState === 0) {
            console.log('Connecting to MongoDB...');
            await mongoose.connect(MONGODB_URI);
            console.log('MongoDB Connected.');
        }
    } catch (err) {
        console.error('MongoDB Connection Error:', err);
        process.exit(1);
    }
};
