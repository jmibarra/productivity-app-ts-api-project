import mongoose, { Document, Types } from 'mongoose';

export interface ListDocument extends Document {
    _id: Types.ObjectId;
    name: string;
    icon?: string;
    color?: string;
    folder?: Types.ObjectId | null;
    creator: string;
    order: number;
    createdAt: Date;
    updatedAt: Date;
}

const ListSchema = new mongoose.Schema<ListDocument>(
    {
        name: { type: String, required: true },
        icon: { type: String },
        color: { type: String },
        folder: { type: mongoose.Schema.Types.ObjectId, ref: 'ListFolder', default: null },
        creator: { type: String, required: true, index: true },
        order: { type: Number, default: 1 },
    },
    { timestamps: true }
);

export const ListModel = mongoose.model<ListDocument>('List', ListSchema);

export const getLists = (creatorId: string) => ListModel.find({ creator: creatorId }).sort({ order: 1 });
export const getListById = (listId: string) => ListModel.findById(listId);
export const createList = (values: Record<string, unknown>) => new ListModel(values).save().then((list) => list.toObject());
export const deleteListById = (listId: string) => ListModel.findByIdAndDelete(listId);
export const updateListById = (listId: string, values: Record<string, unknown>) =>
    ListModel.findByIdAndUpdate(listId, values, { new: true });
export const deleteListsByCreator = (creatorId: string) => ListModel.deleteMany({ creator: creatorId });
export const unassignFolderFromLists = (folderId: string) =>
    ListModel.updateMany({ folder: folderId }, { $set: { folder: null } });

/**
 * Actualiza masivamente orden y carpeta destino de las listas del usuario autenticado.
 */
export const reorderListsBulk = (
    creatorId: string,
    items: Array<{ id: string; order: number; folder: string | null }>
) => {
    const operations = items.map((item) => ({
        updateOne: {
            filter: { _id: new mongoose.Types.ObjectId(item.id), creator: creatorId },
            update: {
                $set: {
                    order: item.order,
                    folder: item.folder ? new mongoose.Types.ObjectId(item.folder) : null,
                },
            },
        },
    }));

    return ListModel.bulkWrite(operations);
};

/**
 * Obtiene el siguiente valor de orden para una nueva lista del creador.
 */
export const getNextListOrder = (creatorId: string) =>
    ListModel.findOne({ creator: creatorId })
        .sort({ order: -1 })
        .then((list) => {
            if (list && list.order !== undefined) {
                return list.order + 1;
            }
            return 1;
        });
