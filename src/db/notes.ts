import mongoose, { Document, Types } from 'mongoose';

export interface NoteDocument extends Document {
    _id: Types.ObjectId;
    title: string;
    content: string;
    favorite: boolean;
    color: string;
    creator: string;
    date?: Date | null;
    labels?: string[];
    createdAt: Date;
    updatedAt: Date;
}

const NotesSchema = new mongoose.Schema<NoteDocument>(
    {
        title: { type: String, required: true },
        content: { type: String, required: true, default: '' },
        favorite: { type: Boolean, required: true, default: false },
        color: { type: String, required: true, default: '#FEF9C3' },
        creator: { type: String, required: true, index: true },
        date: { type: Date, default: null },
        labels: { type: [String] },
    },
    { timestamps: true }
);

export const NotesModel = mongoose.model<NoteDocument>('Note', NotesSchema);

/**
 * Obtiene las notas del creador ordenadas por fecha de creación descendente con paginación.
 */
export const getNotesByCreator = (creatorId: string, limit: number, page: number) => {
    const skipCount = (page - 1) * limit;
    return NotesModel.find({ creator: creatorId })
        .sort({ createdAt: -1 })
        .skip(skipCount)
        .limit(limit);
};

export const getNotesCountByCreator = (creatorId: string) => NotesModel.countDocuments({ creator: creatorId });
export const getNoteById = (id: string) => NotesModel.findById(id);
export const createNote = (values: Record<string, unknown>) => new NotesModel(values).save().then((note) => note.toObject());
export const deleteNoteById = (id: string) => NotesModel.findByIdAndDelete(id);
export const updateNoteById = (id: string, values: Record<string, unknown>) =>
    NotesModel.findByIdAndUpdate(id, values, { new: true });
export const deleteNotesByCreator = (creatorId: string) => NotesModel.deleteMany({ creator: creatorId });
