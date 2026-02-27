import mongoose, { Schema, Document } from 'mongoose';

export interface IAccessLog extends Document {
    userId: mongoose.Types.ObjectId | string;
    action: string;
    resource?: string;
    ipAddress?: string;
    userAgent?: string;
    timestamp: Date;
    status: string;
}

const AccessLogSchema: Schema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    action: { type: String, required: true },
    resource: { type: String },
    ipAddress: { type: String },
    userAgent: { type: String },
    timestamp: { type: Date, default: Date.now },
    status: { type: String, default: 'SUCCESS' }
});

export default mongoose.model<IAccessLog>('AccessLog', AccessLogSchema);
