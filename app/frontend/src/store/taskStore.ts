import type { Status, Priority } from '@timedo/shared/src/schemas/taskSchema';

export type Task = {
    id: string;
    title: string;
    description: string | null;
    status: Status;
    priority: Priority;
    isTracked: boolean;
    project: {
        id: string;
        label: string;
        color: string;
    } | null;
    tags: {
        id: string;
        label: string;
        color: string;
    }[];
    links: {
        id: string;
        label: string;
        url: string;
    }[];
    workedTime: number;
    estimatedTime: number | null;
};
