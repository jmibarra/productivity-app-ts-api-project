import mongoose, { Document, Types } from 'mongoose';

export interface ListFolderDocument extends Document {
    _id: Types.ObjectId;
    name: string;
    color?: string;
    order: number;
    creator: string;
    createdAt: Date;
    updatedAt: Date;
}

const ListFolderSchema = new mongoose.Schema<ListFolderDocument>(
    {
        name: { type: String, required: true },
        color: { type: String },
        order: { type: Number, default: 1 },
        creator: { type: String, required: true, index: true },
    },
    { timestamps: true }
);

export const ListFolderModel = mongoose.model<ListFolderDocument>('ListFolder', ListFolderSchema);

export const getFolders = (creatorId: string) =>
    ListFolderModel.find({ creator: creatorId }).sort({ order: 1, createdAt: 1 });
export const getFolderById = (folderId: string) => ListFolderModel.findById(folderId);
export const createFolder = (values: Record<string, unknown>) =>
    new ListFolderModel(values).save().then((folder) => folder.toObject());
export const updateFolderById = (folderId: string, values: Record<string, unknown>) =>
    ListFolderModel.findByIdAndUpdate(folderId, values, { new: true });
export const deleteFolderById = (folderId: string) => ListFolderModel.findByIdAndDelete(folderId);
export const deleteFoldersByCreator = (creatorId: string) => ListFolderModel.deleteMany({ creator: creatorId });

/**
 * Obtiene el siguiente valor de orden para una nueva carpeta del creador.
 */
export const getNextFolderOrder = (creatorId: string) =>
    ListFolderModel.findOne({ creator: creatorId })
        .sort({ order: -1 })
        .then((folder) => {
            if (folder && folder.order !== undefined) {
                return folder.order + 1;
            }
            return 1;
        });
