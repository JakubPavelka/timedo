import type { UsedIn } from './ProgressTable';
import clsx from 'clsx';
import { formatDurationShort } from '@/utils/formatDurationShort';
import { useRef } from 'react';
import { Ellipsis, Pencil, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ProgressBar } from '@/components/ui/ProgressBar/ProgressBar';
import { Popover, type PopoverHandle } from '@/components/ui/Popover/Popover';
import { Menu, MenuDivider, MenuItem } from '@/components/ui/Menu/Menu';
import styles from './ProgressTable.module.scss';

export type ProgressTableItem = {
    id: string;
    label: string;
    color: string;
    tasksDone: number;
    totalTasks: number;
    duration: number;
};

export type ProgressTableRowProps = ProgressTableItem & {
    usedIn: UsedIn;
    onEdit: () => void;
    onDelete: () => void;
    onClick: () => void;
};

export const ProgressTableRow = (props: ProgressTableRowProps) => {
    const isInTags = props.usedIn === 'tags';
    const hasTasks = props.totalTasks > 0;
    const hasDuration = props.duration > 0;
    const { t } = useTranslation();
    const popoverRef = useRef<PopoverHandle>(null);

    const handleEditClick = () => {
        popoverRef.current?.close();
        props.onEdit();
    };

    const handleDeleteClick = () => {
        popoverRef.current?.close();
        props.onDelete();
    };

    return (
        <div className={styles.ProgressTable__tableRow}>
            <div
                className={clsx(
                    styles.ProgressTable__nameWrapper,
                    styles.ProgressTable__nameCell
                )}
            >
                {isInTags ? (
                    <span
                        style={{ color: props.color }}
                        className={styles.ProgressTable__hash}
                    >
                        #
                    </span>
                ) : (
                    <span
                        style={{ backgroundColor: props.color }}
                        className={styles.ProgressTable__dot}
                    />
                )}
                <button
                    type={'button'}
                    className={styles.ProgressTable__rowLink}
                    onClick={props.onClick}
                >
                    {props.label}
                </button>
            </div>
            <div
                className={clsx(
                    styles.ProgressTable__tasksCell,
                    styles.ProgressTable__tasksWrapper
                )}
            >
                {hasTasks && isInTags && (
                    <p className={styles.ProgressTable__tasksCount}>
                        {t('ProgressTable.taskCount', { count: props.totalTasks })}
                    </p>
                )}
                {hasTasks && !isInTags && (
                    <>
                        <ProgressBar
                            className={styles.ProgressTable__progressBar}
                            value={props.tasksDone}
                            max={props.totalTasks}
                            color={props.color}
                        />
                        <p className={styles.ProgressTable__tasksCount}>
                            {props.tasksDone}/{props.totalTasks}
                        </p>
                    </>
                )}
                {!hasTasks && (
                    <p className={styles.ProgressTable__emptyText}>
                        {t('ProgressTable.noTasks')}
                    </p>
                )}
            </div>
            <p
                className={clsx(
                    styles.ProgressTable__workedCell,
                    hasDuration
                        ? styles.ProgressTable__rowText
                        : styles.ProgressTable__grayText
                )}
            >
                {hasDuration ? formatDurationShort(props.duration) : '–'}
            </p>
            <Popover
                ref={popoverRef}
                className={styles.ProgressTable__actionsCell}
                align={'right'}
                side={'bottom'}
                trigger={
                    <button
                        type={'button'}
                        className={styles.ProgressTable__actionButton}
                        aria-label={t('ProgressTable.actions')}
                    >
                        <Ellipsis width={16} height={16} />
                    </button>
                }
            >
                <Menu>
                    <MenuItem
                        icon={<Pencil width={16} height={16} />}
                        onClick={handleEditClick}
                    >
                        {t('General.edit')}
                    </MenuItem>
                    <MenuDivider />
                    <MenuItem
                        danger
                        icon={<Trash2 width={16} height={16} />}
                        onClick={handleDeleteClick}
                    >
                        {t('General.delete')}
                    </MenuItem>
                </Menu>
            </Popover>
        </div>
    );
};
