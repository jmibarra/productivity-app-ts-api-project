import mongoose, { Document, Schema, Types } from 'mongoose';

export type ClientType = 'web' | 'mobile';

export interface SessionDocument extends Document {
    _id: Types.ObjectId;
    userId: Types.ObjectId;
    tokenHash: string;
    clientType: ClientType;
    expiresAt: Date;
    createdAt: Date;
    updatedAt: Date;
}

const SessionSchema = new Schema<SessionDocument>(
    {
        userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
        tokenHash: { type: String, required: true, unique: true },
        clientType: { type: String, enum: ['web', 'mobile'], required: true },
        expiresAt: { type: Date, required: true },
    },
    { timestamps: true }
);

// Índice TTL para que MongoDB elimine automáticamente las sesiones expiradas
SessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const SessionModel = mongoose.model<SessionDocument>('Session', SessionSchema);

export const createSession = (values: {
    _id?: Types.ObjectId;
    userId: Types.ObjectId | string;
    tokenHash: string;
    clientType: ClientType;
    expiresAt: Date;
}) => new SessionModel(values).save();

export const getSessionByTokenHash = (tokenHash: string) => SessionModel.findOne({ tokenHash });
export const deleteSessionByTokenHash = (tokenHash: string) => SessionModel.findOneAndDelete({ tokenHash });
export const deleteSessionById = (id: string) => SessionModel.findByIdAndDelete(id);
export const deleteSessionsByUserId = (userId: string) => SessionModel.deleteMany({ userId });
