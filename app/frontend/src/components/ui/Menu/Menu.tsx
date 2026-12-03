import clsx from 'clsx';
import styles from './Menu.module.scss';

type MenuProps = {
    children: React.ReactNode;
    className?: string;
};

type MenuItemProps = {
    children: React.ReactNode;
    icon?: React.ReactNode;
    suffix?: React.ReactNode;
    danger?: boolean;
    bold?: boolean;
    onClick: () => void;
};

export const Menu = (props: MenuProps) => (
    <div className={clsx(styles.Menu, props.className)} role={'menu'}>
        {props.children}
    </div>
);

export const MenuItem = (props: MenuItemProps) => {
    return (
        <button
            type={'button'}
            role={'menuitem'}
            className={clsx(
                styles.Menu__item,
                props.danger && styles['Menu__item--danger'],
                props.bold && styles['Menu__item--bold']
            )}
            onClick={props.onClick}
        >
            {props.icon && <span className={styles.Menu__icon}>{props.icon}</span>}
            <span className={styles.Menu__label}>{props.children}</span>
            {props.suffix && <span className={styles.Menu__suffix}>{props.suffix}</span>}
        </button>
    );
};

export const MenuDivider = () => (
    <div className={styles.Menu__divider} role={'separator'} />
);
