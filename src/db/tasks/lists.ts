import mongoose, { Document, Types } from 'mongoose';

export interface ListDocument extends Document {
    _id: Types.ObjectId;
    name: string;
    icon?: string;
    color?: string;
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
