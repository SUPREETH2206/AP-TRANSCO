import mongoose, { Schema, Document } from 'mongoose';

export interface IConsumer extends Document {
    consumerNumber: string;
    name: string;
    address: string;
    district?: string;
    mandal?: string;
    locality?: string;
    pincode?: string;
    coordinates: number[]; // [lat, lng] order for Leaflet compatibility
    feederId: string;
    connectionType: string;
    sanctionedLoadKW: number;
    riskScore: number;
    createdAt: Date;
    updatedAt: Date;
}

const ConsumerSchema: Schema = new Schema({
    consumerNumber: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    address: { type: String, required: true },
    district: { type: String },
    mandal: { type: String },
    locality: { type: String },
    pincode: { type: String },
    coordinates: { type: [Number], required: true },
    feederId: { type: String, required: true },
    connectionType: { type: String, required: true },
    sanctionedLoadKW: { type: Number, required: true },
    riskScore: { type: Number, default: 0 }
}, {
    timestamps: true,
    toJSON: {
        virtuals: true,
        transform: (doc, ret: any) => {
            ret.id = ret._id.toString();
            return ret;
        }
    },
    toObject: {
        virtuals: true,
        transform: (doc, ret: any) => {
            ret.id = ret._id.toString();
            return ret;
        }
    }
});

export default mongoose.model<IConsumer>('Consumer', ConsumerSchema);
