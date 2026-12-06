import mongoose, { Document, Types } from 'mongoose';
import { AuthenticatedUser } from '../types/express';

export interface UserDocument extends Document {
    _id: Types.ObjectId;
    username: string;
    email: string;
    fullName: string;
    avatarUrl?: string;
    authentication: {
        password: string;
    };
    createdAt: Date;
    updatedAt: Date;
}

const UserSchema = new mongoose.Schema<UserDocument>(
    {
        username: { type: String, required: true, trim: true },
        email: { type: String, required: true, unique: true, lowercase: true, trim: true },
        fullName: { type: String, required: true, trim: true },
        avatarUrl: { type: String, required: false },
        authentication: {
            password: { type: String, required: true, select: false },
        },
    },
    { timestamps: true }
);

export const UserModel = mongoose.model<UserDocument>('User', UserSchema);

/**
 * Serializa un documento de usuario omitiendo los campos internos de autenticación.
 */
export const serializeUser = (user: Pick<UserDocument, '_id' | 'username' | 'email' | 'fullName' | 'avatarUrl'>): AuthenticatedUser => ({
    _id: user._id.toString(),
    username: user.username,
    email: user.email,
    fullName: user.fullName,
    ...(user.avatarUrl ? { avatarUrl: user.avatarUrl } : {}),
});

export const getUserByEmail = (email: string) => UserModel.findOne({ email: email.toLowerCase().trim() });
export const getUserById = (id: string) => UserModel.findById(id);
export const createUser = (values: {
    username: string;
    email: string;
    fullName: string;
    avatarUrl?: string;
    authentication: { password: string };
}) => new UserModel(values).save();
export const deleteUserById = (id: string) => UserModel.findByIdAndDelete(id);
export const updateUserById = (id: string, values: Record<string, unknown>) =>
    UserModel.findByIdAndUpdate(id, values, { new: true });
