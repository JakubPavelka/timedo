import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
    ArrowLeft,
    BarChart3,
    Check,
    ChevronRight,
    Circle,
    CircleDot,
    Folder,
    Hash,
    Trash2,
} from 'lucide-react';
import {
    PriorityIcon,
    type PriorityLevel,
} from '@/components/ui/PriorityIcon/PriorityIcon';
import { Checkbox } from '@/components/ui/Checkbox/Checkbox';
import { Menu, MenuDivider, MenuItem } from '@/components/ui/Menu/Menu';
import { PRIORITY } from '@/data/priorityData';
import { useProjectStore } from '@/store/projectStore';
import { useTagStore } from '@/store/tagStore';
import { useUpdateTask } from '@/hooks/api/useTask';
import { getErrorMessage } from '@/utils/getErrorMessage';
import { Status } from '@timedo/shared/src/schemas/taskSchema';
import styles from './TaskListItemActionsMenu.module.scss';

type TaskListItemActionsMenuProps = {
    taskId: string;
    tagIds: string[];
    onDeleteClick: () => void;
    onClose: () => void;
};

type MenuView = 'main' | 'priority' | 'status' | 'project' | 'tags';

const VIEW_TITLE: Record<Exclude<MenuView, 'main'>, string> = {
    priority: 'Task.changePriority',
    status: 'Task.changeStatus',
    project: 'Task.changeProject',
    tags: 'Task.changeTags',
};

const STATUS_OPTIONS = [
    {
        value: Status.TODO,
        label: 'Task.Status.todo',
        icon: <Circle width={14} height={14} />,
    },
    {
        value: Status.ACTIVE,
        label: 'Task.Status.active',
        icon: <CircleDot width={14} height={14} />,
    },
    {
        value: Status.DONE,
        label: 'Task.Status.done',
        icon: <Check width={14} height={14} />,
    },
];

export const TaskListItemActionsMenu = (props: TaskListItemActionsMenuProps) => {
    const { t } = useTranslation();
    const [view, setView] = useState<MenuView>('main');
    const [checkedTagIds, setCheckedTagIds] = useState<string[]>(props.tagIds);
    const projects = useProjectStore((s) => s.projects);
    const tags = useTagStore((s) => s.tags);
    const { mutate: updateTask } = useUpdateTask(props.taskId);

    const handleShowPriority = () => setView('priority');
    const handleShowStatus = () => setView('status');
    const handleShowProject = () => setView('project');
    const handleShowTags = () => setView('tags');
    const handleShowMain = () => setView('main');

    const handleUpdateError = (err: unknown) =>
        toast.error(getErrorMessage(err, 'Task.updateTaskError', t));

    const handleSelectPriority = (priority: PriorityLevel) => {
        updateTask(
            { priority },
            {
                onSuccess: () => {
                    toast.success(t('Task.updateTaskSuccess'));
                    props.onClose();
                },
                onError: handleUpdateError,
            }
        );
    };

    const handleSelectStatus = (status: Status) => {
        updateTask(
            { status },
            {
                onSuccess: () => {
                    toast.success(t('Task.updateTaskSuccess'));
                    props.onClose();
                },
                onError: handleUpdateError,
            }
        );
    };

    const handleSelectProject = (projectId: string) => {
        updateTask(
            { projectId },
            {
                onSuccess: () => {
                    toast.success(t('Task.updateTaskSuccess'));
                    props.onClose();
                },
                onError: handleUpdateError,
            }
        );
    };

    const handleToggleTag = (tagId: string) => {
        const nextTagIds = checkedTagIds.includes(tagId)
            ? checkedTagIds.filter((id) => id !== tagId)
            : [...checkedTagIds, tagId];

        setCheckedTagIds(nextTagIds);

        updateTask(
            { tags: nextTagIds },
            {
                onSuccess: () => {
                    toast.success(t('Task.updateTaskSuccess'));
                },
                onError: handleUpdateError,
            }
        );
    };

    if (view === 'main') {
        return (
            <Menu>
                <MenuItem
                    icon={<BarChart3 width={16} height={16} />}
                    suffix={<ChevronRight width={14} height={14} />}
                    onClick={handleShowPriority}
                >
                    {t('Task.changePriority')}
                </MenuItem>
                <MenuItem
                    icon={<CircleDot width={16} height={16} />}
                    suffix={<ChevronRight width={14} height={14} />}
                    onClick={handleShowStatus}
                >
                    {t('Task.changeStatus')}
                </MenuItem>
                <MenuItem
                    icon={<Folder width={16} height={16} />}
                    suffix={<ChevronRight width={14} height={14} />}
                    onClick={handleShowProject}
                >
                    {t('Task.changeProject')}
                </MenuItem>
                <MenuItem
                    icon={<Hash width={16} height={16} />}
                    suffix={<ChevronRight width={14} height={14} />}
                    onClick={handleShowTags}
                >
                    {t('Task.changeTags')}
                </MenuItem>
                <MenuDivider />
                <MenuItem
                    danger
                    icon={<Trash2 width={16} height={16} />}
                    onClick={props.onDeleteClick}
                >
                    {t('TaskDetail.deleteTask')}
                </MenuItem>
            </Menu>
        );
    }

    return (
        <Menu>
            <MenuItem
                bold
                icon={<ArrowLeft width={16} height={16} />}
                onClick={handleShowMain}
            >
                {t(VIEW_TITLE[view])}
            </MenuItem>
            <MenuDivider />

            {view === 'priority' &&
                PRIORITY.map((prio) => (
                    <MenuItem
                        key={prio.value}
                        icon={<PriorityIcon level={prio.value as PriorityLevel} />}
                        onClick={() => handleSelectPriority(prio.value as PriorityLevel)}
                    >
                        {t(`Task.Priority.${prio.value.toLowerCase()}`)}
                    </MenuItem>
                ))}

            {view === 'status' &&
                STATUS_OPTIONS.map((statusOption) => (
                    <MenuItem
                        key={statusOption.value}
                        icon={statusOption.icon}
                        onClick={() => handleSelectStatus(statusOption.value)}
                    >
                        {t(statusOption.label)}
                    </MenuItem>
                ))}

            {view === 'project' &&
                (projects.length > 0 ? (
                    projects.map((project) => (
                        <MenuItem
                            key={project.id}
                            icon={
                                <span
                                    className={styles.TaskListItemActionsMenu__dot}
                                    style={{ backgroundColor: project.color }}
                                />
                            }
                            onClick={() => handleSelectProject(project.id)}
                        >
                            {project.label}
                        </MenuItem>
                    ))
                ) : (
                    <p className={styles.TaskListItemActionsMenu__emptyText}>
                        {t('Task.Modal.noProjects')}
                    </p>
                ))}

            {view === 'tags' &&
                (tags.length > 0 ? (
                    tags.map((tag) => (
                        <Checkbox
                            key={tag.id}
                            size={'sm'}
                            className={styles.TaskListItemActionsMenu__checkboxItem}
                            checked={checkedTagIds.includes(tag.id)}
                            onChange={() => handleToggleTag(tag.id)}
                            label={
                                <div
                                    className={
                                        styles.TaskListItemActionsMenu__checkboxWrapper
                                    }
                                >
                                    <span
                                        className={styles.TaskListItemActionsMenu__dot}
                                        style={{ backgroundColor: tag.color }}
                                    />
                                    {tag.label}
                                </div>
                            }
                        />
                    ))
                ) : (
                    <p className={styles.TaskListItemActionsMenu__emptyText}>
                        {t('Task.Modal.noTags')}
                    </p>
                ))}
        </Menu>
    );
};
