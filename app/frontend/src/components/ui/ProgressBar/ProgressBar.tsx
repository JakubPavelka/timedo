import clsx from 'clsx';
import styles from './ProgressBar.module.scss';

export type ProgressBarSize = 'sm' | 'md' | 'lg';

export type ProgressBarTone = 'success' | 'danger';

type ProgressBarProps = {
    value: number;
    max?: number;
    size?: ProgressBarSize;
    tone?: ProgressBarTone;
    color?: string;
    className?: string;
};

export const ProgressBar = ({
    value,
    max = 100,
    size = 'md',
    tone = 'success',
    color,
    className,
}: ProgressBarProps) => {
    const percent = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;

    return (
        <div
            className={clsx(
                styles.ProgressBar,
                styles[`ProgressBar--${size}`],
                styles[`ProgressBar--${tone}`],
                className
            )}
            style={{ '--progress-color': color } as React.CSSProperties}
            role={'progressbar'}
            aria-valuenow={Math.round(percent)}
            aria-valuemin={0}
            aria-valuemax={100}
        >
            <div className={styles.ProgressBar__fill} style={{ width: `${percent}%` }} />
        </div>
    );
};
