import { Types } from 'mongoose';

export interface HabitRecord {
    _id?: Types.ObjectId;
    habit_id: Types.ObjectId;
    date: string; // Fecha canónica YYYY-MM-DD
    progress: {
        completed: boolean;
        amount?: number | null;
    };
    notes?: string;
    createdAt?: Date;
    updatedAt?: Date;
}
