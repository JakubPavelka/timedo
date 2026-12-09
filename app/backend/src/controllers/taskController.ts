import { Request, Response } from 'express';
import { prisma } from '../db/db.js';
import {
    TaskSchema,
    UpdateTaskSchema,
    GetTasksQuerySchema,
    DeleteTasksSchema,
    UpdateTasksSchema,
} from '@timedo/shared/src/schemas/taskSchema';
import { Prisma } from '../generated/prisma/client.js';

const createTask = async (req: Request, res: Response) => {
    const parsedBody = TaskSchema.safeParse(req.body);

    if (!parsedBody.success) {
        return res.status(400).json({
            message: 'Invalid input',
            code: 'VALIDATION_ERROR',
        });
    }

    const {
        title,
        description,
        priority,
        projectId,
        status,
        tags,
        links,
        isTracked,
        estimatedTime,
    } = parsedBody.data;

    try {
        if (projectId) {
            const project = await prisma.project.findUnique({
                where: { id: projectId, userId: req.user!.id },
                select: { id: true },
            });

            if (!project) {
                return res.status(404).json({ message: 'Project not found' });
            }
        }

        if (tags?.length) {
            const uniqueTagIds = new Set(tags);

            const ownedTagsCount = await prisma.taskTag.count({
                where: { id: { in: tags }, userId: req.user!.id },
            });

            if (ownedTagsCount !== uniqueTagIds.size) {
                return res.status(404).json({ message: 'Tag not found' });
            }
        }

        const createdTask = await prisma.task.create({
            data: {
                title,
                description,
                priority,
                status,
                isTracked,
                estimatedTime,
                projectId: projectId ?? undefined,
                userId: req.user!.id,
                tags: tags?.length ? { connect: tags.map((id) => ({ id })) } : undefined,
                links: links?.length
                    ? { create: links.map((link) => ({ ...link, userId: req.user!.id })) }
                    : undefined,
            },
            select: {
                id: true,
                description: true,
                priority: true,
                isTracked: true,
                estimatedTime: true,
                project: {
                    select: {
                        id: true,
                        label: true,
                        color: true,
                    },
                },
                tags: {
                    select: {
                        id: true,
                        label: true,
                        color: true,
                    },
                },
                title: true,
                status: true,
                links: {
                    select: {
                        id: true,
                        label: true,
                        url: true,
                    },
                },
            },
        });

        return res.status(201).json({
            status: 'success',
            data: { task: createdTask },
        });
    } catch (err) {
        req.log.error(err, 'Failed to create task');
        return res.status(500).json({ message: 'Failed to create task' });
    }
};

const getTasks = async (req: Request, res: Response) => {
    const parsedQuery = GetTasksQuerySchema.safeParse(req.query);

    if (!parsedQuery.success) {
        return res.status(400).json({
            message: 'Invalid input',
            code: 'VALIDATION_ERROR',
        });
    }

    const { limit, offset, priority, status, project, search, tag } = parsedQuery.data;

    try {
        const matchingTaskIds = search
            ? (
                  await prisma.$queryRaw<{ id: string }[]>`
                      SELECT id FROM "Task"
                      WHERE "userId" = ${req.user!.id}
                        AND extensions.unaccent(title) ILIKE extensions.unaccent(${'%' + search + '%'})
                  `
              ).map((task) => task.id)
            : undefined;

        const countsWhere = {
            userId: req.user!.id,
            ...(priority?.length && { priority: { in: priority } }),
            ...(project?.length && { projectId: { in: project } }),
            ...(tag?.length && { tags: { some: { id: { in: tag } } } }),
            ...(matchingTaskIds && { id: { in: matchingTaskIds } }),
        };

        const where = { ...countsWhere, ...(status && { status }) };

        const [tasks, total, statusGroups] = await Promise.all([
            prisma.task.findMany({
                where,
                orderBy: { createdAt: 'desc' },
                take: limit,
                skip: offset,
                select: {
                    id: true,
                    description: true,
                    priority: true,
                    isTracked: true,
                    estimatedTime: true,
                    project: {
                        select: {
                            id: true,
                            label: true,
                            color: true,
                        },
                    },
                    tags: {
                        select: {
                            id: true,
                            label: true,
                            color: true,
                        },
                    },
                    title: true,
                    status: true,
                    links: {
                        select: {
                            id: true,
                            label: true,
                            url: true,
                        },
                    },
                },
            }),
            prisma.task.count({ where }),
            prisma.task.groupBy({
                by: ['status'],
                where: countsWhere,
                _count: { _all: true },
            }),
        ]);

        const taskIds = tasks.map((task) => task.id);

        const workedTimeByTask = taskIds.length
            ? await prisma.timeEntry.groupBy({
                  by: ['taskId'],
                  where: { taskId: { in: taskIds }, userId: req.user!.id },
                  _sum: { duration: true },
              })
            : [];

        const workedTimeMap = new Map(
            workedTimeByTask.map((entry) => [entry.taskId, entry._sum.duration ?? 0])
        );

        const tasksWithWorkedTime = tasks.map((task) => ({
            ...task,
            workedTime: workedTimeMap.get(task.id) ?? 0,
        }));

        const statusCounts = { ACTIVE: 0, TODO: 0, DONE: 0 };
        for (const group of statusGroups) {
            statusCounts[group.status] = group._count._all;
        }

        return res
            .status(200)
            .json({ status: 'success', data: tasksWithWorkedTime, total, statusCounts });
    } catch (err) {
        req.log.error(err, 'Failed to get tasks');
        return res.status(500).json({ message: 'Failed to get tasks' });
    }
};

const getTask = async (req: Request, res: Response) => {
    const taskId = req.params.task;

    if (typeof taskId !== 'string') {
        return res.status(400).json({
            message: 'Invalid input',
            code: 'VALIDATION_ERROR',
        });
    }

    try {
        const [task, timeAggregate] = await Promise.all([
            prisma.task.findUnique({
                where: { id: taskId },
                select: {
                    id: true,
                    userId: true,
                    description: true,
                    priority: true,
                    isTracked: true,
                    estimatedTime: true,
                    project: {
                        select: {
                            id: true,
                            label: true,
                            color: true,
                        },
                    },
                    tags: {
                        select: {
                            id: true,
                            label: true,
                            color: true,
                        },
                    },
                    title: true,
                    status: true,
                    links: {
                        select: {
                            id: true,
                            label: true,
                            url: true,
                        },
                    },
                },
            }),
            prisma.timeEntry.aggregate({
                where: { taskId, userId: req.user!.id },
                _sum: { duration: true },
            }),
        ]);

        if (!task || task.userId !== req.user!.id) {
            return res
                .status(404)
                .json({ message: 'Task not found', code: 'TASK_NOT_FOUND' });
        }

        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { userId, ...taskData } = task;

        return res.status(200).json({
            status: 'success',
            data: { ...taskData, workedTime: timeAggregate._sum.duration ?? 0 },
        });
    } catch (err) {
        req.log.error(err, 'Failed to get task');
        return res.status(500).json({ message: 'Failed to get task' });
    }
};

const updateTask = async (req: Request, res: Response) => {
    const taskId = req.params.task;

    if (typeof taskId !== 'string') {
        return res.status(400).json({
            message: 'Invalid input',
            code: 'VALIDATION_ERROR',
        });
    }

    try {
        const parsedBody = UpdateTaskSchema.safeParse(req.body);

        if (!parsedBody.success) {
            return res.status(400).json({
                message: 'Invalid input',
                code: 'VALIDATION_ERROR',
            });
        }

        const {
            title,
            description,
            priority,
            status,
            projectId,
            tags,
            links,
            isTracked,
            estimatedTime,
        } = parsedBody.data;

        const task = await prisma.task.findUnique({ where: { id: taskId } });

        if (!task || task.userId !== req.user!.id) {
            return res
                .status(404)
                .json({ message: 'Task not found', code: 'TASK_NOT_FOUND' });
        }

        if (projectId) {
            const project = await prisma.project.findUnique({
                where: { id: projectId, userId: req.user!.id },
                select: { id: true },
            });

            if (!project) {
                return res.status(404).json({ message: 'Project not found' });
            }
        }

        if (tags?.length) {
            const uniqueTagIds = new Set(tags);

            const ownedTagsCount = await prisma.taskTag.count({
                where: { id: { in: tags }, userId: req.user!.id },
            });

            if (ownedTagsCount !== uniqueTagIds.size) {
                return res.status(404).json({ message: 'Tag not found' });
            }
        }

        const updated = await prisma.task.update({
            where: { id: taskId },
            data: {
                title,
                description,
                status,
                priority,
                estimatedTime,
                ...(isTracked !== undefined && { isTracked }),
                ...(projectId !== undefined && { projectId }),
                ...(tags !== undefined && { tags: { set: tags.map((id) => ({ id })) } }),
                ...(links !== undefined && {
                    links: {
                        deleteMany: {},
                        create: links.map((link) => ({ ...link, userId: req.user!.id })),
                    },
                }),
            },
            select: {
                id: true,
                description: true,
                priority: true,
                isTracked: true,
                estimatedTime: true,
                project: {
                    select: {
                        id: true,
                        label: true,
                        color: true,
                    },
                },
                tags: {
                    select: {
                        id: true,
                        label: true,
                        color: true,
                    },
                },
                title: true,
                status: true,
                links: {
                    select: {
                        id: true,
                        label: true,
                        url: true,
                    },
                },
            },
        });

        return res.json({ status: 'success', data: updated });
    } catch (err) {
        if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2025') {
            return res.status(404).json({ message: 'Task not found' });
        }
        req.log.error(err, 'Failed to update task');
        return res.status(500).json({ message: 'Failed to update task' });
    }
};

const deleteTask = async (req: Request, res: Response) => {
    const taskId = req.params.task;

    if (typeof taskId !== 'string') {
        return res.status(400).json({
            message: 'Invalid input',
            code: 'VALIDATION_ERROR',
        });
    }

    try {
        const task = await prisma.task.findUnique({ where: { id: taskId } });

        if (!task || task.userId !== req.user!.id) {
            return res
                .status(404)
                .json({ message: 'Task not found', code: 'TASK_NOT_FOUND' });
        }

        await prisma.task.delete({ where: { id: taskId } });

        return res.status(204).send();
    } catch (err) {
        if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2025') {
            return res.status(404).json({ message: 'Task not found' });
        }
        req.log.error(err, 'Failed to delete task');
        return res.status(500).json({ message: 'Failed to delete task' });
    }
};

const deleteTasks = async (req: Request, res: Response) => {
    const parsedBody = DeleteTasksSchema.safeParse(req.body);

    if (!parsedBody.success) {
        return res.status(400).json({
            message: 'Invalid input',
            code: 'VALIDATION_ERROR',
        });
    }

    const { taskIds } = parsedBody.data;

    try {
        const tasks = await prisma.task.findMany({
            where: { id: { in: taskIds }, userId: req.user!.id },
            select: { id: true },
        });

        if (tasks.length !== taskIds.length) {
            return res
                .status(404)
                .json({ message: 'Tasks not found', code: 'TASK_NOT_FOUND' });
        }

        await prisma.task.deleteMany({ where: { id: { in: taskIds } } });

        return res.status(204).send();
    } catch (err) {
        if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2025') {
            return res.status(404).json({ message: 'Tasks not found' });
        }
        req.log.error(err, 'Failed to delete tasks');
        return res.status(500).json({ message: 'Failed to delete tasks' });
    }
};

const updateTasks = async (req: Request, res: Response) => {
    const parsedBody = UpdateTasksSchema.safeParse(req.body);

    if (!parsedBody.success) {
        return res.status(400).json({
            message: 'Invalid input',
            code: 'VALIDATION_ERROR',
        });
    }

    const { taskIds, status, priority, projectId, tags } = parsedBody.data;

    try {
        const tasks = await prisma.task.findMany({
            where: { id: { in: taskIds }, userId: req.user!.id },
            select: { id: true },
        });

        if (tasks.length !== taskIds.length) {
            return res
                .status(404)
                .json({ message: 'Tasks not found', code: 'TASK_NOT_FOUND' });
        }

        if (projectId) {
            const project = await prisma.project.findUnique({
                where: { id: projectId, userId: req.user!.id },
                select: { id: true },
            });

            if (!project) {
                return res.status(404).json({ message: 'Project not found' });
            }
        }

        if (tags?.length) {
            const uniqueTagIds = new Set(tags);

            const ownedTagsCount = await prisma.taskTag.count({
                where: { id: { in: tags }, userId: req.user!.id },
            });

            if (ownedTagsCount !== uniqueTagIds.size) {
                return res.status(404).json({ message: 'Tag not found' });
            }
        }

        if (tags !== undefined) {
            await prisma.$transaction(
                taskIds.map((taskId) =>
                    prisma.task.update({
                        where: { id: taskId },
                        data: {
                            status,
                            priority,
                            projectId,
                            tags: { set: tags.map((id) => ({ id })) },
                        },
                    })
                )
            );
        } else {
            await prisma.task.updateMany({
                where: { id: { in: taskIds } },
                data: {
                    status,
                    priority,
                    projectId,
                },
            });
        }

        return res.status(204).send();
    } catch (err) {
        if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2025') {
            return res.status(404).json({ message: 'Tasks not found' });
        }
        req.log.error(err, 'Failed to update tasks');
        return res.status(500).json({ message: 'Failed to update tasks' });
    }
};

export {
    createTask,
    getTasks,
    getTask,
    updateTask,
    deleteTask,
    deleteTasks,
    updateTasks,
};
