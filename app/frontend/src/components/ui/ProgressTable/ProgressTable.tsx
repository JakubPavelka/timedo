import { useTranslation } from 'react-i18next';
import { Plus } from 'lucide-react';
import clsx from 'clsx';
import { ProgressTableRow, type ProgressTableItem } from './ProgressTableRow';
import { ProgressTableRowSkeleton } from './ProgressTableRowSkeleton';
import styles from './ProgressTable.module.scss';

export type UsedIn = 'tags' | 'projects' | 'other';

type ProgressTableProps<T extends ProgressTableItem> = {
    items: T[];
    usedIn: UsedIn;
    onItemClick: (item: T) => void;
    onItemEdit: (item: T) => void;
    onItemDelete: (item: T) => void;
    onAddClick: () => void;
    isLoading?: boolean;
};

const SKELETON_NAME_WIDTHS = ['32%', '22%', '40%'];

const addLabelKey: Record<UsedIn, string> = {
    projects: 'Projects.addProject',
    tags: 'Tags.addTag',
    other: '',
};

export const ProgressTable = <T extends ProgressTableItem>(
    props: ProgressTableProps<T>
) => {
    const { t } = useTranslation();

    return (
        <div className={styles.ProgressTable}>
            <div className={styles.ProgressTable__headerRow}>
                <p
                    className={clsx(
                        styles.ProgressTable__headerDescription,
                        styles.ProgressTable__nameCell
                    )}
                >
                    {t('ProgressTable.name')}
                </p>
                <p
                    className={clsx(
                        styles.ProgressTable__headerDescription,
                        styles.ProgressTable__tasksCell,
                        styles.ProgressTable__tasksHeader
                    )}
                >
                    {t('ProgressTable.tasks')}
                </p>
                <p
                    className={clsx(
                        styles.ProgressTable__headerDescription,
                        styles.ProgressTable__workedCell
                    )}
                >
                    {t('ProgressTable.worked')}
                </p>
            </div>
            {props.isLoading &&
                SKELETON_NAME_WIDTHS.map((width) => (
                    <ProgressTableRowSkeleton
                        key={width}
                        usedIn={props.usedIn}
                        nameWidth={width}
                    />
                ))}
            {!props.isLoading &&
                props.items.map((item) => (
                    <ProgressTableRow
                        key={item.id}
                        {...item}
                        usedIn={props.usedIn}
                        onClick={() => props.onItemClick(item)}
                        onEdit={() => props.onItemEdit(item)}
                        onDelete={() => props.onItemDelete(item)}
                    />
                ))}
            {!props.isLoading && (
                <button
                    onClick={props.onAddClick}
                    className={styles.ProgressTable__addButton}
                >
                    <Plus width={16} height={16} />
                    <span className={styles.ProgressTable__addButtonText}>
                        {t(addLabelKey[props.usedIn])}
                    </span>
                </button>
            )}
        </div>
    );
};
