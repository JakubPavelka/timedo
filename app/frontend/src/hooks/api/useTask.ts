import {
    keepPreviousData,
    useMutation,
    useQuery,
    useQueryClient,
} from '@tanstack/react-query';
import { taskApi } from '@/api/task/task.api';
import type { Task } from '@/store/taskStore';
import type { Project } from '@/store/projectStore';
import type { Tag } from '@/store/tagStore';
import type {
    UpdateTaskData,
    UpdateTasksData,
} from '@timedo/shared/src/schemas/taskSchema';

type LinkInput = NonNullable<UpdateTaskData['links']>[number];

const resolveProject = (
    projectId: string | null,
    projects: Project[] | undefined
): Task['project'] => {
    if (projectId === null) {
        return null;
    }

    const project = projects?.find((p) => p.id === projectId);

    return project
        ? { id: project.id, label: project.label, color: project.color }
        : null;
};

const resolveTags = (tagIds: string[], allTags: Tag[] | undefined): Task['tags'] =>
    tagIds.flatMap((tagId) => {
        const tag = allTags?.find((t) => t.id === tagId);
        return tag ? [{ id: tag.id, label: tag.label, color: tag.color }] : [];
    });

const resolveLinks = (links: LinkInput[], oldLinks: Task['links']): Task['links'] => {
    const unmatched = [...oldLinks];

    return links.map((link) => {
        const index = unmatched.findIndex(
            (old) => old.label === link.label && old.url === link.url
        );

        if (index === -1) {
            return { id: `temp-${crypto.randomUUID()}`, ...link };
        }

        const [match] = unmatched.splice(index, 1);
        return match;
    });
};

export const useCreateTask = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: taskApi.createTask,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tasks'] });
            queryClient.invalidateQueries({ queryKey: ['projects'] });
        },
    });
};

export const useGetTasks = (
    limit: number,
    offset: number,
    priority: string[] | undefined,
    status: string | undefined,
    project: string[] | undefined,
    search: string | undefined,
    tag: string[] | undefined
) => {
    return useQuery({
        queryKey: ['tasks', limit, offset, priority, status, project, search, tag],
        queryFn: () =>
            taskApi.getTasks(limit, offset, priority, status, project, search, tag),
        placeholderData: keepPreviousData,
        retry: false,
    });
};

export const useGetTask = (taskId: string | null | undefined) => {
    return useQuery({
        queryKey: ['task', taskId],
        queryFn: (): Promise<Task> => taskApi.getTask(taskId as string),
        enabled: !!taskId,
        retry: false,
    });
};

export const useUpdateTask = (taskId: string) => {
    const queryClient = useQueryClient();
    const taskKey = ['task', taskId];

    return useMutation({
        mutationFn: (data: UpdateTaskData) => taskApi.updateTask(taskId, data),
        onMutate: async (data) => {
            await queryClient.cancelQueries({ queryKey: taskKey });

            const previousTask = queryClient.getQueryData<Task>(taskKey);

            const { projectId, tags, links, ...simpleFields } = data;

            queryClient.setQueryData<Task>(taskKey, (old) => {
                if (!old) {
                    return old;
                }

                const next: Task = { ...old, ...simpleFields };

                if (projectId !== undefined) {
                    next.project = resolveProject(
                        projectId,
                        queryClient.getQueryData<Project[]>(['projects'])
                    );
                }

                if (tags !== undefined) {
                    next.tags = resolveTags(
                        tags,
                        queryClient.getQueryData<Tag[]>(['tags'])
                    );
                }

                if (links !== undefined) {
                    next.links = resolveLinks(links, old.links);
                }

                return next;
            });

            return { previousTask };
        },
        onError: (_err, _data, context) => {
            queryClient.setQueryData(taskKey, context?.previousTask);
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: taskKey });
            queryClient.invalidateQueries({ queryKey: ['tasks'] });
            queryClient.invalidateQueries({ queryKey: ['tags'] });
            queryClient.invalidateQueries({ queryKey: ['projects'] });
        },
    });
};

export const useDeleteTask = (taskId: string) => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: () => taskApi.deleteTask(taskId),
        onSuccess: () => {
            queryClient.removeQueries({ queryKey: ['task', taskId] });
            queryClient.invalidateQueries({ queryKey: ['tasks'] });
            queryClient.invalidateQueries({ queryKey: ['tags'] });
            queryClient.invalidateQueries({ queryKey: ['projects'] });
        },
    });
};

export const useDeleteTasks = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (taskIds: string[]) => taskApi.deleteTasks(taskIds),
        onSuccess: (_, taskIds) => {
            taskIds.forEach((taskId) =>
                queryClient.removeQueries({ queryKey: ['task', taskId] })
            );
            queryClient.invalidateQueries({ queryKey: ['tasks'] });
            queryClient.invalidateQueries({ queryKey: ['tags'] });
            queryClient.invalidateQueries({ queryKey: ['projects'] });
        },
    });
};

export const useUpdateTasks = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({
            taskIds,
            data,
        }: {
            taskIds: string[];
            data: Omit<UpdateTasksData, 'taskIds'>;
        }) => taskApi.updateTasks(taskIds, data),
        onSuccess: (_, { taskIds }) => {
            taskIds.forEach((taskId) =>
                queryClient.invalidateQueries({ queryKey: ['task', taskId] })
            );
            queryClient.invalidateQueries({ queryKey: ['tasks'] });
            queryClient.invalidateQueries({ queryKey: ['tags'] });
            queryClient.invalidateQueries({ queryKey: ['projects'] });
        },
    });
};
