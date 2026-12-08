import { ConfirmModal } from '@/components/ui/Modal/ConfirmModal/ConfirmModal';
import { ChevronRight, Play, Trash2 } from 'lucide-react';
import { Link } from '@tanstack/react-router';
import { Input } from '@/components/ui/Input/Input';
import { Select, type SelectOption } from '@/components/ui/Select/Select';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import clsx from 'clsx';
import styles from './FocusTimeEntryHistoryItem.module.scss';

export type FocusTimeEntryHistoryItemProps = {
    id: string;
    timeTracked: string;
    timeStartedAt: string;
    timeEndedAt?: string;
    endDayOffset?: number;
    date: string;
    title?: string;
    taskId?: string;
    description?: string;
    project?: { label: string; color: string };
    onDeleteClick?: () => Promise<void>;
    onItemClick?: (id: string) => void;
    onContinueClick?: () => void;
    canContinue?: boolean;
    isExpanded?: boolean;
    taskOptions?: SelectOption[];
    onTaskChange?: (taskId: string | null) => void;
    onDescriptionSubmit?: (description: string) => void;
};

type FocusTimeEntryHistoryItemEditProps = {
    id: string;
    taskId?: string;
    title?: string;
    description?: string;
    taskOptions: SelectOption[];
    canContinue?: boolean;
    onTaskChange?: (taskId: string | null) => void;
    onDescriptionSubmit?: (description: string) => void;
    onContinueClick?: () => void;
    onDeleteClick: () => void;
};

const FocusTimeEntryHistoryItemEdit = (props: FocusTimeEntryHistoryItemEditProps) => {
    const { t } = useTranslation();
    const description = props.description ?? '';
    const [descriptionDraft, setDescriptionDraft] = useState(description);
    const descriptionId = `time-entry-description-${props.id}`;

    const isCurrentTaskMissing =
        !!props.taskId &&
        !props.taskOptions.some((option) => option.value === props.taskId);
    const taskOptions =
        isCurrentTaskMissing && props.title
            ? [{ value: props.taskId!, label: props.title }, ...props.taskOptions]
            : props.taskOptions;

    const handleTaskChange = (taskId: string) => props.onTaskChange?.(taskId);

    const handleTaskClear = () => props.onTaskChange?.(null);

    const handleDescriptionChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setDescriptionDraft(e.target.value);
    };

    const handleDescriptionBlur = () => {
        const value = descriptionDraft.trim();

        if (value !== description) {
            props.onDescriptionSubmit?.(value);
        }
    };

    const handleDescriptionKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Escape' || e.key === 'Enter') {
            e.currentTarget.blur();
        }
    };

    return (
        <div className={styles.FocusTimeEntryHistoryItem__edit}>
            <div className={styles.FocusTimeEntryHistoryItem__field}>
                <div className={styles.FocusTimeEntryHistoryItem__fieldHeader}>
                    <p className={styles.FocusTimeEntryHistoryItem__label}>
                        {t('Focus.History.task')}
                    </p>
                    {props.taskId && (
                        <Link
                            to={'/dashboard/tasks/$taskId'}
                            params={{ taskId: props.taskId }}
                            className={styles.FocusTimeEntryHistoryItem__taskLink}
                        >
                            <span>{t('Focus.taskDetail')}</span>
                            <ChevronRight width={14} height={14} />
                        </Link>
                    )}
                </div>
                <Select
                    compact
                    value={props.taskId}
                    options={taskOptions}
                    onChange={handleTaskChange}
                    onClear={handleTaskClear}
                    placeholder={t('Focus.selectTask')}
                    emptyText={t('Focus.Tracking.noTasks')}
                />
            </div>
            <div className={styles.FocusTimeEntryHistoryItem__field}>
                <label
                    htmlFor={descriptionId}
                    className={styles.FocusTimeEntryHistoryItem__label}
                >
                    {t('Focus.description')}
                </label>
                <Input
                    compact
                    id={descriptionId}
                    value={descriptionDraft}
                    onChange={handleDescriptionChange}
                    onBlur={handleDescriptionBlur}
                    onKeyDown={handleDescriptionKeyDown}
                    placeholder={t('Focus.descriptionPlaceholder')}
                />
            </div>
            <div className={styles.FocusTimeEntryHistoryItem__footer}>
                <div className={styles.FocusTimeEntryHistoryItem__footerLeft}>
                    {props.canContinue && (
                        <button
                            type={'button'}
                            className={styles.FocusTimeEntryHistoryItem__continue}
                            onClick={props.onContinueClick}
                        >
                            <Play width={8} height={8} />
                            <span>{t('Focus.History.continue')}</span>
                        </button>
                    )}
                    <p className={styles.FocusTimeEntryHistoryItem__hint}>
                        {t('Focus.History.editHint')}
                    </p>
                </div>
                <button
                    type={'button'}
                    className={styles.FocusTimeEntryHistoryItem__delete}
                    onClick={props.onDeleteClick}
                >
                    {t('General.delete')}
                </button>
            </div>
        </div>
    );
};

export const FocusTimeEntryHistoryItem = (props: FocusTimeEntryHistoryItemProps) => {
    const { t } = useTranslation();
    const editRef = useRef<HTMLDivElement>(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const hasMeta = !!props.project || !!props.description;

    const handleDeleteIconClick = (e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setShowDeleteModal(true);
    };

    const handleShowDeleteModal = () => setShowDeleteModal(true);

    const handleItemClick = () => props.onItemClick?.(props.id);

    const { isExpanded, onItemClick, id } = props;

    useEffect(() => {
        if (!isExpanded || showDeleteModal) {
            return;
        }

        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key !== 'Escape') {
                return;
            }

            const hasOpenDropdown = !!editRef.current?.querySelector(
                '[aria-expanded="true"]'
            );

            if (!hasOpenDropdown) {
                onItemClick?.(id);
            }
        };

        document.addEventListener('keydown', onKeyDown);

        return () => document.removeEventListener('keydown', onKeyDown);
    }, [isExpanded, showDeleteModal, onItemClick, id]);

    const handleCloseDeleteModal = () => setShowDeleteModal(false);

    const handleConfirmDelete = async () => {
        setIsDeleting(true);
        try {
            await props?.onDeleteClick?.();
            handleCloseDeleteModal();
        } catch {
            //
        } finally {
            setIsDeleting(false);
        }
    };

    const timeRange = (
        <>
            {props.timeStartedAt}
            {props.timeEndedAt && ` – ${props.timeEndedAt}`}
            {!!props.endDayOffset && (
                <span className={styles.FocusTimeEntryHistoryItem__dayOffset}>
                    +{props.endDayOffset}
                </span>
            )}
        </>
    );

    return (
        <>
            <li
                className={clsx(
                    styles.FocusTimeEntryHistoryItem,
                    props.isExpanded && styles['FocusTimeEntryHistoryItem--expanded']
                )}
            >
                {props.isExpanded ? (
                    <div
                        className={styles.FocusTimeEntryHistoryItem__expandedHeader}
                        onClick={handleItemClick}
                        aria-expanded
                    >
                        <p className={styles.FocusTimeEntryHistoryItem__time}>
                            <span className={styles.FocusTimeEntryHistoryItem__date}>
                                {props.date}
                            </span>
                            <span aria-hidden> · </span>
                            {timeRange}
                        </p>
                        <div className={styles.FocusTimeEntryHistoryItem__side}>
                            <p className={styles.FocusTimeEntryHistoryItem__duration}>
                                {props.timeTracked}
                            </p>
                            <span
                                className={styles.FocusTimeEntryHistoryItem__deleteSpacer}
                                aria-hidden
                            />
                        </div>
                    </div>
                ) : (
                    <div
                        className={styles.FocusTimeEntryHistoryItem__row}
                        onClick={handleItemClick}
                        aria-expanded={false}
                    >
                        <div className={styles.FocusTimeEntryHistoryItem__when}>
                            <p className={styles.FocusTimeEntryHistoryItem__date}>
                                {props.date}
                            </p>
                            <p className={styles.FocusTimeEntryHistoryItem__time}>
                                {timeRange}
                            </p>
                        </div>
                        <div className={styles.FocusTimeEntryHistoryItem__main}>
                            <p
                                className={clsx(
                                    styles.FocusTimeEntryHistoryItem__title,
                                    !props.title &&
                                        styles['FocusTimeEntryHistoryItem__title--empty']
                                )}
                            >
                                {props.title ?? t('Focus.History.untrackedTime')}
                            </p>
                            {hasMeta && (
                                <p className={styles.FocusTimeEntryHistoryItem__meta}>
                                    {props.project && (
                                        <span
                                            className={
                                                styles.FocusTimeEntryHistoryItem__project
                                            }
                                        >
                                            <span
                                                className={
                                                    styles.FocusTimeEntryHistoryItem__dot
                                                }
                                                style={{
                                                    backgroundColor: props.project.color,
                                                }}
                                            />
                                            {props.project.label}
                                        </span>
                                    )}
                                    {props.project && props.description && (
                                        <span aria-hidden>·</span>
                                    )}
                                    {props.description && (
                                        <span
                                            className={
                                                styles.FocusTimeEntryHistoryItem__description
                                            }
                                        >
                                            {props.description}
                                        </span>
                                    )}
                                </p>
                            )}
                        </div>
                        <div className={styles.FocusTimeEntryHistoryItem__side}>
                            <p className={styles.FocusTimeEntryHistoryItem__duration}>
                                {props.timeTracked}
                            </p>
                            <button
                                type={'button'}
                                className={styles.FocusTimeEntryHistoryItem__deleteIcon}
                                onClick={handleDeleteIconClick}
                                aria-label={t('General.delete')}
                            >
                                <Trash2 width={16} height={16} />
                            </button>
                        </div>
                    </div>
                )}
                {props.isExpanded && (
                    <div ref={editRef}>
                        <FocusTimeEntryHistoryItemEdit
                            id={props.id}
                            taskId={props.taskId}
                            title={props.title}
                            description={props.description}
                            taskOptions={props.taskOptions ?? []}
                            canContinue={props.canContinue}
                            onTaskChange={props.onTaskChange}
                            onDescriptionSubmit={props.onDescriptionSubmit}
                            onContinueClick={props.onContinueClick}
                            onDeleteClick={handleShowDeleteModal}
                        />
                    </div>
                )}
            </li>
            {showDeleteModal && (
                <ConfirmModal
                    isOpen={showDeleteModal}
                    onClose={handleCloseDeleteModal}
                    onConfirm={handleConfirmDelete}
                    isLoading={isDeleting}
                    confirmIcon={<Trash2 width={16} height={16} />}
                    variant={'danger'}
                    title={t('Focus.timeEntryDeleteModalTitle')}
                    description={t('Focus.timeEntryDeleteModalDescription')}
                    confirmText={t('General.delete')}
                />
            )}
        </>
    );
};
