import clsx from 'clsx';
import { Skeleton } from '@/components/ui/Skeleton/Skeleton';
import type { UsedIn } from './ProgressTable';
import styles from './ProgressTable.module.scss';

type ProgressTableRowSkeletonProps = {
    usedIn: UsedIn;
    nameWidth: string;
};

export const ProgressTableRowSkeleton = (props: ProgressTableRowSkeletonProps) => {
    const isInTags = props.usedIn === 'tags';

    return (
        <div className={styles.ProgressTable__tableRow}>
            <div
                className={clsx(
                    styles.ProgressTable__nameWrapper,
                    styles.ProgressTable__nameCell
                )}
            >
                {isInTags ? (
                    <Skeleton width={10} height={14} radius={3} />
                ) : (
                    <Skeleton width={8} height={8} radius={999} />
                )}
                <Skeleton width={props.nameWidth} height={16} />
            </div>
            <div
                className={clsx(
                    styles.ProgressTable__tasksCell,
                    styles.ProgressTable__tasksWrapper
                )}
            >
                {isInTags ? (
                    <Skeleton width={64} height={14} />
                ) : (
                    <>
                        <Skeleton
                            className={styles.ProgressTable__progressBar}
                            height={6}
                            radius={999}
                        />
                        <Skeleton width={24} height={14} />
                    </>
                )}
            </div>
            <Skeleton
                className={styles.ProgressTable__workedCell}
                width={40}
                height={16}
            />
        </div>
    );
};
