import mongoose, { Schema, Document } from 'mongoose';

export interface ILocation extends Document {
    district: string;
    mandal: string;
    locality: string;
    pincode: string;
    coordinates?: [number, number]; // [lng, lat]
}

const LocationSchema: Schema = new Schema({
    district: { type: String, required: true, uppercase: true },
    mandal: { type: String, required: true, uppercase: true },
    locality: { type: String, required: true, uppercase: true },
    pincode: { type: String, required: true },
    coordinates: { type: [Number], default: [0, 0] }
}, {
    timestamps: true
});

LocationSchema.index({ district: 1, mandal: 1, locality: 1 }, { unique: true });

export default mongoose.model<ILocation>('Location', LocationSchema);
