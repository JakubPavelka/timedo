import { useTranslation } from 'react-i18next';
import {
    ArrowLeft,
    Check,
    CloudAlert,
    FileXCorner,
    Settings,
    Trash2,
    X,
} from 'lucide-react';
import { Link, useNavigate } from '@tanstack/react-router';
import { Route } from '@/routes/dashboard/tasks/$taskId';
import { useDeleteTask, useGetTask, useUpdateTask } from '@/hooks/api/useTask';
import { useDelayedPending } from '@/hooks/useDelayedPending';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button/Button';
import { ApiError } from '@/api/ApiError';
import { ConfirmModal } from '@/components/ui/Modal/ConfirmModal/ConfirmModal';
import { TaskDetailTitle } from '@/components/features/Task/Detail/TaskDetailTitle/TaskDetailTitle';
import { TaskDetailDescription } from '@/components/features/Task/Detail/TaskDetailDescription/TaskDetailDescription';
import { TaskDetailPriority } from '@/components/features/Task/Detail/TaskDetailPriority/TaskDetailPriority';
import { TaskDetailProject } from '@/components/features/Task/Detail/TaskDetailProject/TaskDetailProject';
import { TaskDetailLink } from '@/components/features/Task/Detail/TaskDetailLink/TaskDetailLink';
import { TaskDetailTags } from '@/components/features/Task/Detail/TaskDetailTags/TaskDetailTags';
import { TaskDetailProperties } from '@/components/features/Task/Detail/TaskDetailProperties/TaskDetailProperties';
import { TaskDetailTimeTracking } from '@/components/features/Task/Detail/TaskDetailTimeTracking/TaskDetailTimeTracking';
import { TaskDetailTimeEntries } from '@/components/features/Task/Detail/TaskDetailTimeEntries/TaskDetailTimeEntries';
import { TaskDetailChecklist } from '@/components/features/Task/Detail/TaskDetailChecklist/TaskDetailChecklist';
import { Pill } from '@/components/ui/Pill/Pill';
import { getErrorMessage } from '@/utils/getErrorMessage';
import { TaskDetailTimeTrackingOff } from '@/components/features/Task/Detail/TaskDetailTimeTrackingOff/TaskDetailTimeTrackingOff';
import { TaskDetailSkeleton } from '@/components/features/Task/Detail/TaskDetailSkeleton/TaskDetailSkeleton';
import { Popover } from '@/components/ui/Popover/Popover';
import { Switch } from '@/components/ui/Switch/Switch';
import { useTimerMode } from '@/hooks/useTimerMode';
import { EntryType } from '@timedo/shared/src/schemas/timeEntrySchema';
import { useCreateTimeEntry } from '@/hooks/api/useTimeEntry';
import { formatDurationShort } from '@/utils/formatDurationShort';
import { EmptyState } from '@/components/ui/EmptyState/EmptyState';
import styles from './TaskDetailView.module.scss';

export const TaskDetailView = () => {
    const { t } = useTranslation();
    const { taskId } = Route.useParams();
    const setTimerMode = useTimerMode((s) => s.setTimerMode);
    const { data: task, isPending, error, refetch, isFetching } = useGetTask(taskId);
    const isNotFound = error instanceof ApiError && error.code === 'TASK_NOT_FOUND';
    const showSkeleton = useDelayedPending(isPending, 150);
    const { mutate: deleteTask, isPending: isDeleting } = useDeleteTask(taskId);
    const { mutate: updateTask } = useUpdateTask(taskId);
    const { mutate: createTimeEntry } = useCreateTimeEntry();
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const navigate = useNavigate();

    const handleTimerClick = (taskId: string) => {
        setTimerMode(EntryType.STOPWATCH);
        createTimeEntry(
            { taskId, type: EntryType.STOPWATCH },
            {
                onSuccess: () => navigate({ to: '/dashboard/focus' }),
                onError: (err) =>
                    toast.error(getErrorMessage(err, 'Focus.startError', t)),
            }
        );
    };

    const handleOpenDeleteModal = () => setShowDeleteModal(true);
    const handleCloseDeleteModal = () => setShowDeleteModal(false);

    const buildToastMutationOptions = (
        successKey: string,
        errorKey: string,
        onSuccess?: () => void
    ) => ({
        onSuccess: () => {
            toast.success(t(successKey));
            onSuccess?.();
        },
        onError: (err: unknown) => toast.error(getErrorMessage(err, errorKey, t)),
    });

    const handleDeleteTask = () => {
        deleteTask(
            undefined,
            buildToastMutationOptions(
                'TaskDetail.deleteTaskSuccess',
                'TaskDetail.deleteTaskError',
                () =>
                    navigate({
                        to: '/dashboard/tasks',
                        search: (prev) => prev,
                        replace: true,
                    })
            )
        );
    };

    if (showSkeleton) {
        return <TaskDetailSkeleton />;
    }

    if (isPending) {
        return null;
    }

    const isDone = task?.status === 'DONE';

    const doneToggleCopy = isDone
        ? {
              label: 'TaskDetail.reopenTask',
              success: 'TaskDetail.reopenTaskSuccess',
              error: 'TaskDetail.reopenTaskError',
          }
        : {
              label: 'TaskDetail.markAsDone',
              success: 'TaskDetail.markAsDoneSuccess',
              error: 'TaskDetail.markAsDoneError',
          };

    const handleToggleDone = () => {
        updateTask(
            { status: isDone ? 'TODO' : 'DONE' },
            buildToastMutationOptions(doneToggleCopy.success, doneToggleCopy.error)
        );
    };

    const trackingToggleCopy = task?.isTracked
        ? {
              success: 'TaskDetail.RightSide.timeTrackTurnOffSuccess',
              error: 'TaskDetail.RightSide.timeTrackTurnOffError',
          }
        : {
              success: 'TaskDetail.RightSide.timeTrackTurnOnSuccess',
              error: 'TaskDetail.RightSide.timeTrackTurnOnError',
          };

    const handleToggleTracking = () => {
        updateTask(
            { isTracked: !task?.isTracked },
            buildToastMutationOptions(
                trackingToggleCopy.success,
                trackingToggleCopy.error
            )
        );
    };

    const handleBackToTasks = () =>
        navigate({ to: '/dashboard/tasks', search: (prev) => prev });

    const handleRetry = () => refetch();

    if (isNotFound) {
        return (
            <EmptyState
                icon={<FileXCorner width={24} height={24} />}
                title={t('TaskDetail.NotFound.title')}
                description={t('TaskDetail.NotFound.description')}
                action={
                    <Button onClick={handleBackToTasks}>
                        {t('TaskDetail.NotFound.button')}
                    </Button>
                }
            />
        );
    }

    if (error) {
        return (
            <EmptyState
                icon={<CloudAlert width={24} height={24} />}
                title={t('TaskDetail.LoadError.title')}
                description={t('TaskDetail.LoadError.description')}
                action={
                    <Button onClick={handleRetry} isLoading={isFetching}>
                        {t('TaskDetail.LoadError.button')}
                    </Button>
                }
            />
        );
    }

    return (
        <div className={styles.TaskDetailView}>
            <div className={styles.TaskDetailView__header}>
                <Link
                    to={'/dashboard/tasks'}
                    search={(prev) => prev}
                    className={styles.TaskDetailView__back}
                >
                    <ArrowLeft width={16} height={16} />
                    <span>{t('TaskDetail.backToTasks')}</span>
                </Link>
                <div className={styles.TaskDetailView__headerActions}>
                    <Button
                        variant={isDone ? 'outline' : 'outline-success'}
                        onClick={handleToggleDone}
                    >
                        <span className={styles.TaskDetailView__buttonContent}>
                            <Check width={16} height={16} />
                            <span>{t(doneToggleCopy.label)}</span>
                        </span>
                    </Button>
                    <Button
                        variant={'outline-danger'}
                        onClick={handleOpenDeleteModal}
                        isLoading={isDeleting}
                    >
                        <span className={styles.TaskDetailView__buttonContent}>
                            <X width={16} height={16} />
                            <span>{t('TaskDetail.deleteTask')}</span>
                        </span>
                    </Button>
                    <Popover
                        align={'right'}
                        trigger={
                            <div
                                className={styles.TaskDetailView__settingsIcon}
                                role={'button'}
                                tabIndex={0}
                            >
                                <Settings width={16} height={16} />
                            </div>
                        }
                    >
                        <div className={styles.TaskDetailView__settingsPopover}>
                            <div className={styles.TaskDetailView__settingsTimetrack}>
                                <p>{t('TaskDetail.RightSide.timeTrackingLabel')}</p>
                                <Switch
                                    checked={Boolean(task?.isTracked)}
                                    onChange={handleToggleTracking}
                                />
                            </div>
                        </div>
                    </Popover>
                </div>
            </div>
            <div className={styles.TaskDetailView__columns}>
                <div className={styles.TaskDetailView__left}>
                    <div className={styles.TaskDetailView__badges}>
                        <TaskDetailProject
                            taskId={taskId}
                            project={task?.project ?? null}
                        />
                        {task?.priority && (
                            <TaskDetailPriority
                                taskId={taskId}
                                priority={task.priority}
                            />
                        )}
                        {isDone && (
                            <Pill
                                variant={'colored'}
                                tone={'success'}
                                icon={<Check width={12} height={12} />}
                            >
                                {t('TaskDetail.markAsDone')}
                            </Pill>
                        )}
                    </div>
                    <TaskDetailTitle taskId={taskId} title={task?.title ?? ''} />
                    <TaskDetailTags taskId={taskId} tags={task?.tags ?? []} />
                    {task?.description !== undefined && (
                        <div className={styles.TaskDetailView__section}>
                            <p className={styles.TaskDetailView__heading}>
                                {t('TaskDetail.description')}
                            </p>
                            <TaskDetailDescription
                                taskId={taskId}
                                description={task.description ?? ''}
                            />
                        </div>
                    )}
                    <div className={styles.TaskDetailView__section}>
                        <p className={styles.TaskDetailView__heading}>
                            {t('TaskDetail.links')}
                        </p>
                        {task?.links !== undefined && (
                            <TaskDetailLink taskId={taskId} links={task?.links ?? []} />
                        )}
                    </div>
                    <TaskDetailChecklist taskId={taskId} />
                    <TaskDetailTimeEntries taskId={taskId} />
                </div>
                <div className={styles.TaskDetailView__right}>
                    {task?.isTracked ? (
                        <TaskDetailTimeTracking
                            taskId={taskId}
                            workedSeconds={task.workedTime}
                            estimateSeconds={task.estimatedTime ?? null}
                            onTimerClick={() => handleTimerClick(taskId)}
                            onTurnOffTracking={handleToggleTracking}
                        />
                    ) : (
                        <TaskDetailTimeTrackingOff onClick={handleToggleTracking} />
                    )}

                    <TaskDetailProperties
                        priority={task?.priority ?? 'LOW'}
                        project={task?.project?.label ?? ''}
                        estimate={
                            task?.estimatedTime
                                ? formatDurationShort(task.estimatedTime)
                                : undefined
                        }
                        timeWorked={
                            task?.workedTime
                                ? formatDurationShort(task.workedTime)
                                : undefined
                        }
                    />
                </div>
            </div>
            <ConfirmModal
                isOpen={showDeleteModal}
                onClose={handleCloseDeleteModal}
                onConfirm={handleDeleteTask}
                variant={'danger'}
                title={t('TaskDetail.deleteTaskModalTitle')}
                description={t('TaskDetail.deleteTaskModalDescription')}
                icon={<Trash2 width={18} height={18} />}
                confirmText={t('General.delete')}
                confirmIcon={<Trash2 width={16} height={16} />}
            />
        </div>
    );
};
