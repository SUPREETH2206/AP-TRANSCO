import mongoose, { Schema, Document } from 'mongoose';

export interface IMeterEvent extends Document {
    consumerId: mongoose.Types.ObjectId | string;
    timestamp: Date;
    voltage: number;
    current: number;
    powerFactor: number;
    energyKwh: number;
    tamperFlags: string[];
    isAnomalous: boolean;
    anomalyType?: string;
    anomalyScore?: number;
}

const MeterEventSchema: Schema = new Schema({
    consumerId: { type: Schema.Types.ObjectId, ref: 'Consumer', required: true },
    timestamp: { type: Date, default: Date.now },
    voltage: { type: Number, required: true },
    current: { type: Number, required: true },
    powerFactor: { type: Number, required: true },
    energyKwh: { type: Number, required: true },
    tamperFlags: { type: [String], default: [] },
    isAnomalous: { type: Boolean, default: false },
    anomalyType: { type: String },
    anomalyScore: { type: Number }
});

export default mongoose.model<IMeterEvent>('MeterEvent', MeterEventSchema);
