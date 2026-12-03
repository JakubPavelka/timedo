import clsx from 'clsx';
import styles from './SettingsSection.module.scss';

type SettingsSectionProps = {
    title: string;
    description?: string;
    actions?: React.ReactNode;
    children: React.ReactNode;
    className?: string;
};

export const SettingsSection = (props: SettingsSectionProps) => (
    <section className={clsx(styles.SettingsSection, props.className)}>
        <div className={styles.SettingsSection__grid}>
            <div className={styles.SettingsSection__aside}>
                <h2 className={styles.SettingsSection__title}>{props.title}</h2>
                {props.description && (
                    <p className={styles.SettingsSection__description}>
                        {props.description}
                    </p>
                )}
                {props.actions && (
                    <div className={styles.SettingsSection__actions}>{props.actions}</div>
                )}
            </div>
            <div className={styles.SettingsSection__content}>{props.children}</div>
        </div>
    </section>
);
