import { useRef, type ReactNode } from 'react';
import { ListFilter, X } from 'lucide-react';
import { Button } from '../Button/Button';
import { Popover, type PopoverHandle } from '../Popover/Popover';
import { useTranslation } from 'react-i18next';
import clsx from 'clsx';
import styles from './Filter.module.scss';

type FilterProps = {
    children: ReactNode;
    align?: 'left' | 'right' | 'middle';
    activeFilters?: number;
    className?: string;
    onClear?: () => void;
};

export const Filter = ({
    children,
    align = 'left',
    activeFilters = 0,
    className,
    onClear,
}: FilterProps) => {
    const { t } = useTranslation();
    const popoverRef = useRef<PopoverHandle>(null);
    const hasActiveFilters = activeFilters > 0;

    const handleClear = () => {
        onClear?.();
        popoverRef.current?.close();
    };

    return (
        <Popover
            ref={popoverRef}
            align={align}
            className={className}
            trigger={
                <Button
                    variant={'ghost'}
                    className={clsx(hasActiveFilters && styles.Filter__activeButton)}
                >
                    <span className={styles.Filter__buttonWrapper}>
                        <ListFilter width={16} height={16} />
                        {t('Task.Filter.filter')}
                        {hasActiveFilters && (
                            <span className={styles.Filter__activeFiltersCount}>
                                {activeFilters}
                            </span>
                        )}
                    </span>
                </Button>
            }
        >
            {children}
            {hasActiveFilters && onClear && (
                <div className={styles.Filter__footer}>
                    <Button
                        fullWidth
                        variant={'ghost'}
                        className={styles.Filter__clearButton}
                        onClick={handleClear}
                    >
                        <span className={styles.Filter__clearLabel}>
                            <X width={14} height={14} />
                            {t('Task.Filter.cancelFilter')}
                        </span>
                    </Button>
                </div>
            )}
        </Popover>
    );
};
