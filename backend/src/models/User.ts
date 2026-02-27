import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
    name: string;
    email: string;
    passwordHash: string;
    role: 'ADMIN' | 'ANALYST' | 'FIELD';
    department: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const UserSchema: Schema = new Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['ADMIN', 'ANALYST', 'FIELD'], default: 'FIELD' },
    department: { type: String, default: 'Vigilance' },
    isActive: { type: Boolean, default: true }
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

export default mongoose.model<IUser>('User', UserSchema);
