import { Input } from '@/components/ui/Input/Input';
import { Button } from '@/components/ui/Button/Button';
import type { SelectOption } from '@/components/ui/Select/Select';
import { History, Search, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useEffect, useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import {
    FocusTimeEntryHistoryItem,
    type FocusTimeEntryHistoryItemProps,
} from './FocusTimeEntryHistoryItem';
import { FocusTimeEntryHistoryItemSkeleton } from './FocusTimeEntryHistoryItemSkeleton';
import clsx from 'clsx';
import styles from './FocusTimeEntryHistory.module.scss';

const SKELETON_ROWS = [
    { titleWidth: '35%', hasMeta: true },
    { titleWidth: '50%', hasMeta: false },
    { titleWidth: '28%', hasMeta: true },
    { titleWidth: '42%', hasMeta: true },
    { titleWidth: '32%', hasMeta: false },
];

type FocusTimeEntryHistoryProps = {
    timeEntries: FocusTimeEntryHistoryItemProps[];
    hasMore?: boolean;
    isLoading?: boolean;
    isRefreshing?: boolean;
    isLoadingMore?: boolean;
    entriesSum?: number;
    emptySearch?: boolean;
    onSearchChange?: (search: string) => void;
    onLoadMoreClick?: () => void;
    onDeleteClick?: (id: string) => Promise<void>;
    onItemClick?: (id: string) => void;
    expandedEntryId?: string;
    taskOptions: SelectOption[];
    onEntryTaskChange: (id: string, taskId: string | null) => void;
    onEntryDescriptionSubmit: (id: string, description: string) => void;
    onEntryContinue: (entry: FocusTimeEntryHistoryItemProps) => void;
    canContinue: boolean;
};

export const FocusTimeEntryHistory = (props: FocusTimeEntryHistoryProps) => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [searchText, setSearchText] = useState('');
    const debouncedSearchText = useDebouncedValue(searchText, 500);
    const isEmpty = props?.entriesSum === 0 && !searchText;
    const emptySearch = props.emptySearch ?? false;

    useEffect(() => {
        props.onSearchChange?.(debouncedSearchText);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [debouncedSearchText]);

    const handleDeleteClick = (id: string) => () => {
        return props.onDeleteClick?.(id) ?? Promise.resolve();
    };

    const handleClearSearch = () => setSearchText('');

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) =>
        setSearchText(e.target.value);

    const handleGoToTasksClick = () => navigate({ to: '/dashboard/tasks' });

    return (
        <div className={styles.FocusTimeEntryHistory}>
            {!isEmpty && (
                <div className={styles.FocusTimeEntryHistory__searchInput}>
                    <Input
                        id={'time-entry-search'}
                        variant={'ghost'}
                        placeholder={t('Focus.History.searchPlaceholder')}
                        prefixIcon={<Search width={16} height={16} />}
                        value={searchText}
                        onChange={handleSearchChange}
                        suffixIcon={
                            searchText.length > 0 && (
                                <X width={12} height={12} onClick={handleClearSearch} />
                            )
                        }
                    />
                </div>
            )}
            {props.isLoading ? (
                <ul className={styles.FocusTimeEntryHistory__list} aria-busy>
                    {SKELETON_ROWS.map((row, index) => (
                        <FocusTimeEntryHistoryItemSkeleton key={index} {...row} />
                    ))}
                </ul>
            ) : isEmpty ? (
                <div className={styles.FocusTimeEntryHistory__emptyWrapper}>
                    <div className={styles.FocusTimeEntryHistory__emptyIcon}>
                        <History width={24} height={24} />
                    </div>
                    <p className={styles.FocusTimeEntryHistory__emptyTitle}>
                        {t('Focus.History.emptyTitle')}
                    </p>
                    <p className={styles.FocusTimeEntryHistory__emptyDescription}>
                        {t('Focus.History.emptyDescription')}
                    </p>
                    <Button onClick={handleGoToTasksClick}>
                        {t('Focus.History.goToTasks')}
                    </Button>
                </div>
            ) : (
                <>
                    <ul
                        className={clsx(
                            styles.FocusTimeEntryHistory__list,
                            props.isRefreshing &&
                                styles['FocusTimeEntryHistory__list--refreshing']
                        )}
                        aria-busy={props.isRefreshing}
                    >
                        {props.timeEntries?.map((entry) => (
                            <FocusTimeEntryHistoryItem
                                key={entry.id}
                                {...entry}
                                onDeleteClick={handleDeleteClick(entry.id)}
                                onItemClick={() => props.onItemClick?.(entry.id)}
                                isExpanded={props.expandedEntryId === entry.id}
                                canContinue={props.canContinue}
                                onContinueClick={() => props.onEntryContinue(entry)}
                                taskOptions={props.taskOptions}
                                onTaskChange={(taskId) =>
                                    props.onEntryTaskChange(entry.id, taskId)
                                }
                                onDescriptionSubmit={(description) =>
                                    props.onEntryDescriptionSubmit(entry.id, description)
                                }
                            />
                        ))}
                    </ul>
                    {emptySearch && (
                        <div className={styles.FocusTimeEntryHistory__emptyWrapper}>
                            <div className={styles.FocusTimeEntryHistory__emptyIcon}>
                                <Search width={24} height={24} />
                            </div>
                            <p className={styles.FocusTimeEntryHistory__emptyTitle}>
                                {t('Focus.History.emptySearchTitle')}
                            </p>
                            <p className={styles.FocusTimeEntryHistory__emptyDescription}>
                                {t('Focus.History.emptySearchDescription')}
                            </p>
                        </div>
                    )}
                    {props.hasMore && (
                        <Button
                            variant={'outline'}
                            fullWidth
                            isLoading={props.isLoadingMore}
                            onClick={props.onLoadMoreClick}
                            className={styles.FocusTimeEntryHistory__loadMoreButton}
                        >
                            <p>{t('Focus.History.loadMore')}</p>
                        </Button>
                    )}
                </>
            )}
        </div>
    );
};
