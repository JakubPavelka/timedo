import styles from './PageHeader.module.scss';

type PageHeaderProps = {
    title: string;
    rightActions?: React.ReactNode;
};

export const PageHeader = (props: PageHeaderProps) => (
    <div className={styles.PageHeader}>
        <p className={styles.PageHeader__title}>{props.title}</p>
        {props.rightActions}
    </div>
);
