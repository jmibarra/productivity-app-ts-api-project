import mongoose, { Schema, Document, Types } from 'mongoose';
import { HabitRecord } from './interface/Ihabit_records';

export type HabitRecordDocument = HabitRecord & Document;

const HabitRecordSchema = new Schema<HabitRecordDocument>(
    {
        habit_id: { type: Schema.Types.ObjectId, required: true, ref: 'Habit' },
        date: { type: String, required: true },
        progress: {
            completed: { type: Boolean, required: true },
            amount: { type: Number, default: null },
        },
        notes: { type: String },
    },
    { timestamps: true }
);

// Un único registro por hábito y día calendario YYYY-MM-DD
HabitRecordSchema.index({ habit_id: 1, date: 1 }, { unique: true });

export const HabitRecordModel = mongoose.model<HabitRecordDocument>('HabitRecord', HabitRecordSchema);

export const getHabitRecordByHabitId = (habitId: string, limit: number, page: number) => {
    const skipCount = (page - 1) * limit;
    return HabitRecordModel.find({ habit_id: habitId }).sort({ date: -1 }).skip(skipCount).limit(limit);
};

export const getHabitRecordCountByHabitId = (habitId: string) => HabitRecordModel.countDocuments({ habit_id: habitId });
export const getHabitRecordById = (id: string) => HabitRecordModel.findById(id);
export const createHabitRecord = (values: Record<string, unknown>) =>
    new HabitRecordModel(values).save().then((habitRecord) => habitRecord.toObject());
export const deleteHabitRecordById = (id: string) => HabitRecordModel.findByIdAndDelete(id);
export const updateHabitRecordById = (id: string, values: Record<string, unknown>) =>
    HabitRecordModel.findByIdAndUpdate(id, values, { new: true });

export const getHabitRecordByHabitIdAndDateRange = (
    habitId: Types.ObjectId | string,
    startDate: string,
    endDate: string
) => {
    return HabitRecordModel.find({
        habit_id: habitId,
        date: { $gte: startDate, $lte: endDate },
    }).sort({ date: 1 });
};

export const deleteHabitRecordsByHabitId = (habitId: string) => HabitRecordModel.deleteMany({ habit_id: habitId });
export const deleteHabitRecordsByHabitIds = (habitIds: Types.ObjectId[]) =>
    HabitRecordModel.deleteMany({ habit_id: { $in: habitIds } });
