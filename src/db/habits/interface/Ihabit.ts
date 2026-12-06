import { Types } from 'mongoose';

export interface Habit {
    _id?: Types.ObjectId;
    creator: string;
    name: string;
    description?: string;
    icon: string;
    goal: {
        type: 'daily' | 'quantity';
        target: number;
    };
    frequency: {
        type: 'daily' | 'weekly' | 'interval';
        details?: {
            days_of_week?: string[];
            weekly_target?: number;
            interval_days?: number;
        };
    };
    createdAt?: Date;
    updatedAt?: Date;
}
