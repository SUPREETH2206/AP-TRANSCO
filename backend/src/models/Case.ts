import mongoose, { Schema, Document } from 'mongoose';

export interface ICase extends Document {
    caseNumber: string;
    consumerId: mongoose.Types.ObjectId | string;
    status: 'OPEN' | 'UNDER_REVIEW' | 'FIELD_ASSIGNED' | 'VERIFIED' | 'CLOSED';
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    score: number;
    anomalyType?: string;
    reasons: string[];
    assignedOfficerId?: mongoose.Types.ObjectId | string;
    description: string;
    estimatedLossINR: number;
    evidence: string[];
    timeline: any[];
    createdBy?: mongoose.Types.ObjectId | string;
    resolvedAt?: Date;
}

const CaseSchema: Schema = new Schema({
    caseNumber: { type: String, required: true, unique: true },
    consumerId: { type: Schema.Types.ObjectId, ref: 'Consumer', required: true },
    status: { type: String, enum: ['OPEN', 'UNDER_REVIEW', 'FIELD_ASSIGNED', 'VERIFIED', 'CLOSED'], default: 'OPEN' },
    severity: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'], default: 'MEDIUM' },
    score: { type: Number, required: true },
    anomalyType: { type: String },
    reasons: { type: [String], default: [] },
    assignedOfficerId: { type: Schema.Types.ObjectId, ref: 'User' },
    description: { type: String, required: true },
    estimatedLossINR: { type: Number, required: true },
    evidence: { type: [String], default: [] },
    timeline: { type: [Schema.Types.Mixed], default: [] },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    resolvedAt: { type: Date }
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

export default mongoose.model<ICase>('Case', CaseSchema);
