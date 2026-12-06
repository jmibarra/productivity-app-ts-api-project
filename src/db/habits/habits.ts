import mongoose, { Schema, Document } from 'mongoose';
import { Habit } from './interface/Ihabit';

export type HabitDocument = Habit & Document;

const HabitSchema = new Schema<HabitDocument>(
    {
        creator: { type: String, required: true, index: true },
        name: { type: String, required: true },
        description: { type: String },
        icon: { type: String, required: true },
        goal: {
            type: {
                type: String,
                enum: ['daily', 'quantity'],
                required: true,
            },
            target: { type: Number, required: true },
        },
        frequency: {
            type: {
                type: String,
                enum: ['daily', 'weekly', 'interval'],
                required: true,
            },
            details: {
                days_of_week: { type: [String], default: undefined },
                weekly_target: { type: Number, default: undefined },
                interval_days: { type: Number, default: undefined },
            },
        },
    },
    { timestamps: true }
);

export const HabitModel = mongoose.model<HabitDocument>('Habit', HabitSchema);

export const getHabitsByCreator = (creatorId: string, limit: number, page: number) => {
    const skipCount = (page - 1) * limit;
    return HabitModel.find({ creator: creatorId }).skip(skipCount).limit(limit);
};

export const getHabitsCountByCreator = (creatorId: string) => HabitModel.countDocuments({ creator: creatorId });
export const getHabitsIdsByCreator = (creatorId: string) => HabitModel.find({ creator: creatorId }).distinct('_id');
export const getHabitById = (id: string) => HabitModel.findById(id);
export const createHabit = (values: Record<string, unknown>) => new HabitModel(values).save().then((habit) => habit.toObject());
export const deleteHabitById = (id: string) => HabitModel.findByIdAndDelete(id);
export const updateHabitById = (id: string, values: Record<string, unknown>) =>
    HabitModel.findByIdAndUpdate(id, values, { new: true });
export const deleteHabitsByCreator = (creatorId: string) => HabitModel.deleteMany({ creator: creatorId });
