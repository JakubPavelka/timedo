import { Input } from '@/components/ui/Input/Input';
import { Button } from '@/components/ui/Button/Button';
import { Search, Trash2, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Filter } from '@/components/ui/Filter/Filter';
import { useProjectStore } from '@/store/projectStore';
import { PriorityIcon } from '@/components/ui/PriorityIcon/PriorityIcon';
import { Checkbox } from '@/components/ui/Checkbox/Checkbox';
import { Popover, type PopoverHandle } from '@/components/ui/Popover/Popover';
import { Route } from '@/routes/dashboard/tasks/index';
import { useState, useEffect, useRef } from 'react';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { useDeleteTasks } from '@/hooks/api/useTask';
import { toast } from 'sonner';
import { getErrorMessage } from '@/utils/getErrorMessage';
import { ConfirmModal } from '@/components/ui/Modal/ConfirmModal/ConfirmModal';
import { BulkActionsMenu } from '@/components/features/Task/BulkActionsMenu/BulkActionsMenu';
import { useTagStore } from '@/store/tagStore';
import { Tabs, type TabItem } from '@/components/ui/Tabs/Tabs';
import type { StatusCounts } from '@/api/task/task.api';
import styles from './TaskHeader.module.scss';

type TaskHeader = {
    selectedTasks: Set<string>;
    allTasksSelected: boolean;
    onToggleSelectAll: () => void;
    onUnselectAll: () => void;
    statusCounts: StatusCounts | undefined;
};

export const TaskHeader = (props: TaskHeader) => {
    const { t } = useTranslation();
    const projects = useProjectStore((s) => s.projects);
    const tags = useTagStore((s) => s.tags);
    const { mutate: deleteTasks, isPending: isDeleting } = useDeleteTasks();
    const {
        status,
        priority: priorityParam,
        project: projectParam,
        tag: tagParam,
        search,
    } = Route.useSearch();
    const navigate = Route.useNavigate();
    const priority = priorityParam ? priorityParam.split(',') : [];
    const project = projectParam ? projectParam.split(',') : [];
    const tag = tagParam ? tagParam.split(',') : [];
    const [searchInput, setSearchInput] = useState(search ?? '');
    const [prevSearch, setPrevSearch] = useState(search);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const bulkActionsPopoverRef = useRef<PopoverHandle>(null);
    if (search !== prevSearch) {
        setPrevSearch(search);
        setSearchInput(search ?? '');
    }
    const debouncedSearch = useDebouncedValue(searchInput, 500);

    const activeFilters = priority.length + project.length + tag.length;

    const handlePriorityToggle = (level: 'LOW' | 'MEDIUM' | 'HIGH') => {
        const nextPriority = priority.includes(level)
            ? priority.filter((p) => p !== level)
            : [...priority, level];

        navigate({
            search: (prev) => ({
                ...prev,
                priority: nextPriority.join(',') || undefined,
            }),
        });
    };

    const handleProjectToggle = (proj: string) => {
        const nextProject = project.includes(proj)
            ? project.filter((p) => p !== proj)
            : [...project, proj];

        navigate({
            search: (prev) => ({
                ...prev,
                project: nextProject.join(',') || undefined,
            }),
        });
    };

    const handleTagToggle = (tagId: string) => {
        const nextTag = tag.includes(tagId)
            ? tag.filter((p) => p !== tagId)
            : [...tag, tagId];

        navigate({
            search: (prev) => ({
                ...prev,
                tag: nextTag.join(',') || undefined,
            }),
        });
    };

    const handleClearFilters = () => {
        navigate({
            search: (prev) => ({
                ...prev,
                priority: undefined,
                project: undefined,
                tag: undefined,
            }),
        });
    };

    const handleStatusChange = (nextStatus: string | undefined) => {
        navigate({ search: (prev) => ({ ...prev, status: nextStatus }) });
    };

    const handleShowDeleteModal = () => {
        bulkActionsPopoverRef.current?.close();
        setShowDeleteModal(true);
    };
    const handleCloseDeleteModal = () => setShowDeleteModal(false);
    const handleCloseBulkActionsMenu = () => bulkActionsPopoverRef.current?.close();
    const handleUnselectAll = () => {
        bulkActionsPopoverRef.current?.close();
        props.onUnselectAll();
    };

    const handleClearSearch = () => setSearchInput('');

    useEffect(() => {
        navigate({
            search: (prev) => ({ ...prev, search: debouncedSearch || undefined }),
            replace: true,
        });
    }, [debouncedSearch, navigate]);

    const counts = props.statusCounts;
    const allCount = counts ? counts.ACTIVE + counts.TODO + counts.DONE : 0;

    const tabItems: TabItem[] = [
        {
            id: 'ALL',
            label: t('Task.Status.all'),
            isActive: status === undefined,
            count: allCount,
            onClick: () => handleStatusChange(undefined),
        },
        {
            id: 'ACTIVE',
            label: t('Task.Status.active'),
            isActive: status === 'ACTIVE',
            count: counts?.ACTIVE ?? 0,
            onClick: () => handleStatusChange('ACTIVE'),
        },
        {
            id: 'TODO',
            label: t('Task.Status.todo'),
            isActive: status === 'TODO',
            count: counts?.TODO ?? 0,
            onClick: () => handleStatusChange('TODO'),
        },
        {
            id: 'DONE',
            label: t('Task.Status.done'),
            isActive: status === 'DONE',
            count: counts?.DONE ?? 0,
            onClick: () => handleStatusChange('DONE'),
        },
    ];

    const handleDeleteTasks = () => {
        return deleteTasks(Array.from(props.selectedTasks), {
            onSuccess: () => {
                toast.success(t('Task.tasksDeleteSuccess'));
                handleCloseDeleteModal();
            },
            onError: (err) =>
                toast.error(getErrorMessage(err, 'Task.tasksDeleteError', t)),
        });
    };

    return (
        <>
            <div className={styles.TaskHeader}>
                <Tabs tabs={tabItems} />

                <div className={styles.TaskHeader__rightSide}>
                    <div className={styles.TaskHeader__searchInput}>
                        <Input
                            id={'task-search'}
                            placeholder={t('Task.searchTasks')}
                            prefixIcon={<Search width={16} height={16} />}
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                            suffixIcon={
                                searchInput.length > 0 && (
                                    <X
                                        width={12}
                                        height={12}
                                        onClick={handleClearSearch}
                                    />
                                )
                            }
                        />
                    </div>

                    <Filter
                        align={'right'}
                        activeFilters={activeFilters}
                        onClear={handleClearFilters}
                    >
                        <div className={styles.TaskHeader__filterMenu}>
                            <p className={styles.TaskHeader__filterTitle}>
                                {t('Task.Modal.priority')}
                            </p>

                            <div className={styles.TaskHeader__filterPriorityWrapper}>
                                <Checkbox
                                    size={'sm'}
                                    label={
                                        <div
                                            className={
                                                styles.TaskHeader__filterPriorityItem
                                            }
                                        >
                                            <PriorityIcon level={'LOW'} />
                                            <p>{t('Task.Priority.low')}</p>
                                        </div>
                                    }
                                    checked={priority.includes('LOW')}
                                    onChange={() => handlePriorityToggle('LOW')}
                                />
                                <Checkbox
                                    size={'sm'}
                                    label={
                                        <div
                                            className={
                                                styles.TaskHeader__filterPriorityItem
                                            }
                                        >
                                            <PriorityIcon level={'MEDIUM'} />
                                            <p>{t('Task.Priority.medium')}</p>
                                        </div>
                                    }
                                    checked={priority.includes('MEDIUM')}
                                    onChange={() => handlePriorityToggle('MEDIUM')}
                                />
                                <Checkbox
                                    size={'sm'}
                                    label={
                                        <div
                                            className={
                                                styles.TaskHeader__filterPriorityItem
                                            }
                                        >
                                            <PriorityIcon level={'HIGH'} />
                                            <p>{t('Task.Priority.high')}</p>
                                        </div>
                                    }
                                    checked={priority.includes('HIGH')}
                                    onChange={() => handlePriorityToggle('HIGH')}
                                />
                            </div>
                            {projects.length > 0 && (
                                <>
                                    <div className={styles.TaskHeader__filterDivider} />

                                    <p className={styles.TaskHeader__filterTitle}>
                                        {t('Task.Modal.project')}
                                    </p>
                                    <div
                                        className={
                                            styles.TaskHeader__filterProjectWrapper
                                        }
                                    >
                                        {projects.map((proj) => (
                                            <Checkbox
                                                key={proj.id}
                                                label={
                                                    <span
                                                        className={
                                                            styles.TaskHeader__filterProjectItem
                                                        }
                                                    >
                                                        <span
                                                            style={{
                                                                background: proj.color,
                                                            }}
                                                            className={
                                                                styles.TaskHeader__filterProjectDot
                                                            }
                                                        />
                                                        {proj.label}
                                                    </span>
                                                }
                                                size={'sm'}
                                                onChange={() =>
                                                    handleProjectToggle(proj.id)
                                                }
                                                checked={project.includes(proj.id)}
                                            />
                                        ))}
                                    </div>
                                </>
                            )}
                            {tags.length > 0 && (
                                <>
                                    <div className={styles.TaskHeader__filterDivider} />

                                    <p className={styles.TaskHeader__filterTitle}>
                                        {t('Task.Modal.tags')}
                                    </p>
                                    <div className={styles.TaskHeader__filterTagWrapper}>
                                        {tags.map((singleTag) => (
                                            <Checkbox
                                                key={singleTag.id}
                                                label={
                                                    <span
                                                        className={
                                                            styles.TaskHeader__filterTagItem
                                                        }
                                                    >
                                                        <span
                                                            style={{
                                                                background:
                                                                    singleTag.color,
                                                            }}
                                                            className={
                                                                styles.TaskHeader__filterTagDot
                                                            }
                                                        />
                                                        {singleTag.label}
                                                    </span>
                                                }
                                                size={'sm'}
                                                onChange={() =>
                                                    handleTagToggle(singleTag.id)
                                                }
                                                checked={tag.includes(singleTag.id)}
                                            />
                                        ))}
                                    </div>
                                </>
                            )}
                        </div>
                    </Filter>

                    <Button variant={'ghost'} onClick={props.onToggleSelectAll}>
                        {props.allTasksSelected ? t('Task.deselect') : t('Task.select')}
                    </Button>

                    {props.selectedTasks.size > 0 && (
                        <Popover
                            ref={bulkActionsPopoverRef}
                            align={'right'}
                            trigger={
                                <Button variant={'ghost'}>
                                    <span className={styles.TaskHeader__buttonWrapper}>
                                        {t('Task.actions', {
                                            count: props.selectedTasks.size,
                                        })}
                                    </span>
                                </Button>
                            }
                        >
                            <BulkActionsMenu
                                selectedTaskIds={Array.from(props.selectedTasks)}
                                onUnselectAll={handleUnselectAll}
                                onDeleteClick={handleShowDeleteModal}
                                onClose={handleCloseBulkActionsMenu}
                            />
                        </Popover>
                    )}
                </div>
            </div>
            {showDeleteModal && (
                <ConfirmModal
                    isOpen={showDeleteModal}
                    onClose={handleCloseDeleteModal}
                    onConfirm={handleDeleteTasks}
                    isLoading={isDeleting}
                    confirmIcon={<Trash2 width={16} height={16} />}
                    variant={'danger'}
                    title={t('Task.deleteTasksModalTitle')}
                    description={t('Task.deleteTasksModalDescription')}
                    confirmText={t('General.delete')}
                />
            )}
        </>
    );
};
