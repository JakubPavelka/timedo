import clsx from 'clsx';
import { Skeleton } from '@/components/ui/Skeleton/Skeleton';
import styles from './FocusTimeEntryHistoryItem.module.scss';

type FocusTimeEntryHistoryItemSkeletonProps = {
    titleWidth: string;
    hasMeta?: boolean;
};

export const FocusTimeEntryHistoryItemSkeleton = (
    props: FocusTimeEntryHistoryItemSkeletonProps
) => (
    <li
        className={clsx(
            styles.FocusTimeEntryHistoryItem,
            styles['FocusTimeEntryHistoryItem--skeleton']
        )}
        aria-hidden
    >
        <div className={styles.FocusTimeEntryHistoryItem__row}>
            <div className={styles.FocusTimeEntryHistoryItem__when}>
                <Skeleton width={40} height={12} />
                <Skeleton width={88} height={14} />
            </div>
            <div className={styles.FocusTimeEntryHistoryItem__main}>
                <Skeleton width={props.titleWidth} height={16} />
                {props.hasMeta && <Skeleton width={140} height={12} />}
            </div>
            <Skeleton
                className={styles.FocusTimeEntryHistoryItem__durationSkeleton}
                width={40}
                height={16}
            />
        </div>
    </li>
);
