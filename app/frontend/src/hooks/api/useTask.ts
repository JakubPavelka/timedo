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
type TasksPage = Awaited<ReturnType<typeof taskApi.getTasks>>;

const TASKS_KEY = ['tasks'];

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

const applyTaskUpdate = (
    task: Task,
    data: UpdateTaskData,
    projects: Project[] | undefined,
    allTags: Tag[] | undefined
): Task => {
    const { projectId, tags, links, ...simpleFields } = data;
    const next: Task = { ...task, ...simpleFields };

    if (projectId !== undefined) {
        next.project = resolveProject(projectId, projects);
    }

    if (tags !== undefined) {
        next.tags = resolveTags(tags, allTags);
    }

    if (links !== undefined) {
        next.links = resolveLinks(links, task.links);
    }

    return next;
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
    const mutationKey = ['updateTask', taskId];
    const isLastPendingMutation = () => queryClient.isMutating({ mutationKey }) === 1;

    return useMutation({
        mutationKey,
        scope: { id: `updateTask-${taskId}` },
        mutationFn: (data: UpdateTaskData) => taskApi.updateTask(taskId, data),
        onMutate: async (data) => {
            await Promise.all([
                queryClient.cancelQueries({ queryKey: taskKey }),
                queryClient.cancelQueries({ queryKey: TASKS_KEY }),
            ]);

            const previousTask = queryClient.getQueryData<Task>(taskKey);
            const previousTaskLists = queryClient.getQueriesData<TasksPage>({
                queryKey: TASKS_KEY,
            });

            const projects = queryClient.getQueryData<Project[]>(['projects']);
            const allTags = queryClient.getQueryData<Tag[]>(['tags']);
            const update = (task: Task) => applyTaskUpdate(task, data, projects, allTags);

            queryClient.setQueryData<Task>(taskKey, (old) => (old ? update(old) : old));

            queryClient.setQueriesData<TasksPage>({ queryKey: TASKS_KEY }, (old) =>
                old
                    ? {
                          ...old,
                          tasks: old.tasks.map((task) =>
                              task.id === taskId ? update(task) : task
                          ),
                      }
                    : old
            );

            return { previousTask, previousTaskLists };
        },
        onError: (_err, _data, context) => {
            if (!isLastPendingMutation()) {
                return;
            }
            queryClient.setQueryData(taskKey, context?.previousTask);
            context?.previousTaskLists.forEach(([key, list]) =>
                queryClient.setQueryData(key, list)
            );
        },
        onSettled: () => {
            if (!isLastPendingMutation()) {
                return;
            }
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
        onMutate: async ({ taskIds, data }) => {
            await queryClient.cancelQueries({ queryKey: TASKS_KEY });

            const previousTaskLists = queryClient.getQueriesData<TasksPage>({
                queryKey: TASKS_KEY,
            });

            const projects = queryClient.getQueryData<Project[]>(['projects']);
            const allTags = queryClient.getQueryData<Tag[]>(['tags']);
            const selectedIds = new Set(taskIds);

            queryClient.setQueriesData<TasksPage>({ queryKey: TASKS_KEY }, (old) =>
                old
                    ? {
                          ...old,
                          tasks: old.tasks.map((task) =>
                              selectedIds.has(task.id)
                                  ? applyTaskUpdate(task, data, projects, allTags)
                                  : task
                          ),
                      }
                    : old
            );

            return { previousTaskLists };
        },
        onError: (_err, _data, context) => {
            context?.previousTaskLists.forEach(([key, list]) =>
                queryClient.setQueryData(key, list)
            );
        },
        onSettled: (_response, _err, { taskIds }) => {
            taskIds.forEach((taskId) =>
                queryClient.invalidateQueries({ queryKey: ['task', taskId] })
            );
            queryClient.invalidateQueries({ queryKey: TASKS_KEY });
            queryClient.invalidateQueries({ queryKey: ['tags'] });
            queryClient.invalidateQueries({ queryKey: ['projects'] });
        },
    });
};
