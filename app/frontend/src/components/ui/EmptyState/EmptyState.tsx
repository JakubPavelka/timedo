import styles from './EmptyState.module.scss';

type EmptyStateProps = {
    icon: React.ReactNode;
    title: string;
    description: string;
    action?: React.ReactNode;
};

export const EmptyState = (props: EmptyStateProps) => (
    <div className={styles.EmptyState}>
        <div className={styles.EmptyState__icon}>{props.icon}</div>
        <h3 className={styles.EmptyState__title}>{props.title}</h3>
        <p className={styles.EmptyState__description}>{props.description}</p>
        {props.action && <div className={styles.EmptyState__action}>{props.action}</div>}
    </div>
);
