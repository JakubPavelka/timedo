import clsx from 'clsx';
import styles from './Tabs.module.scss';

export type TabItem = {
    id: string;
    label: string;
    count: number;
    isActive: boolean;
    onClick: () => void;
};

type TabsProps = {
    tabs: TabItem[];
};

export const Tabs = (props: TabsProps) => (
    <div className={styles.Tabs}>
        {props.tabs.map((tab) => {
            return (
                <button
                    key={tab.id}
                    className={clsx(
                        styles.Tabs__tab,
                        tab.isActive && styles['Tabs__tab--active']
                    )}
                    type={'button'}
                    aria-pressed={tab.isActive}
                    onClick={tab.onClick}
                >
                    <span
                        className={clsx(
                            styles.Tabs__label,
                            tab.isActive && styles['Tabs__label--active']
                        )}
                        data-label={tab.label}
                    >
                        {tab.label}
                    </span>
                    <span
                        className={clsx(
                            styles.Tabs__count,
                            tab.isActive && styles['Tabs__count--active']
                        )}
                    >
                        {tab.count}
                    </span>
                </button>
            );
        })}
    </div>
);
