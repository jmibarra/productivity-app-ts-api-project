import mongoose, { Document, SortOrder, Types } from 'mongoose';

export interface TaskDocument extends Document {
    _id: Types.ObjectId;
    title: string;
    description?: string;
    completed: boolean;
    color?: string;
    creator: string;
    list?: string | null;
    priority?: number | string;
    dueDate?: Date;
    labels?: string[];
    createdAt: Date;
    updatedAt: Date;
}

const TasksSchema = new mongoose.Schema<TaskDocument>(
    {
        title: { type: String, required: true },
        description: { type: String },
        completed: { type: Boolean, required: true, default: false },
        color: { type: String },
        creator: { type: String, required: true, index: true },
        list: { type: String, default: null },
        priority: { type: Number },
        dueDate: { type: Date },
        labels: { type: [String] },
    },
    { timestamps: true }
);

export const TasksModel = mongoose.model<TaskDocument>('Task', TasksSchema);

/**
 * Obtiene las tareas del creador con paginación y ordenamiento.
 */
export const getTasksByCreator = (
    creatorId: string,
    limit: number,
    page: number,
    sortBy: string,
    sortDirection: SortOrder
) => {
    const skipCount = (page - 1) * limit;
    return TasksModel.find({ creator: creatorId })
        .sort({ [sortBy]: sortDirection })
        .skip(skipCount)
        .limit(limit);
};

export const getTasksCountByCreator = (creatorId: string) => TasksModel.countDocuments({ creator: creatorId });

export const getTasksByCreatorAndList = (
    creatorId: string,
    listId: string,
    limit: number,
    page: number,
    sortBy: string,
    sortDirection: SortOrder
) => {
    const skipCount = (page - 1) * limit;
    return TasksModel.find({ creator: creatorId, list: listId })
        .sort({ [sortBy]: sortDirection })
        .skip(skipCount)
        .limit(limit);
};

export const getTaskCountByCreatorAndList = (creatorId: string, listId: string) =>
    TasksModel.countDocuments({ creator: creatorId, list: listId });

export const getTaskById = (id: string) => TasksModel.findById(id);
export const createTask = (values: Record<string, unknown>) => new TasksModel(values).save().then((task) => task.toObject());
export const deleteTaskById = (id: string) => TasksModel.findByIdAndDelete(id);
export const updateTaskById = (id: string, values: Record<string, unknown>) =>
    TasksModel.findByIdAndUpdate(id, values, { new: true });
export const unassignListFromTasks = (listId: string) =>
    TasksModel.updateMany({ list: listId }, { $set: { list: null } });
export const deleteTasksByCreator = (creatorId: string) => TasksModel.deleteMany({ creator: creatorId });
