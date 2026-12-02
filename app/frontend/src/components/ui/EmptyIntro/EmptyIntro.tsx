import { Plus } from 'lucide-react';
import clsx from 'clsx';
import { Button } from '@/components/ui/Button/Button';
import styles from './EmptyIntro.module.scss';

type EmptyIntroProps = {
    title: string;
    description: string;
    buttonText: string;
    onClick: () => void;
};

export const EmptyIntro = (props: EmptyIntroProps) => (
    <div className={styles.EmptyIntro}>
        <div className={styles.EmptyIntro__dots}>
            <span
                aria-hidden
                className={clsx(
                    styles.EmptyIntro__dot,
                    styles['EmptyIntro__dot--orange']
                )}
            />
            <span
                aria-hidden
                className={clsx(
                    styles.EmptyIntro__dot,
                    styles['EmptyIntro__dot--purple']
                )}
            />
            <span
                aria-hidden
                className={clsx(styles.EmptyIntro__dot, styles['EmptyIntro__dot--green'])}
            />
        </div>
        <p className={styles.EmptyIntro__title}>{props.title}</p>
        <p className={styles.EmptyIntro__description}>{props.description}</p>
        <Button
            className={styles.EmptyIntro__button}
            onClick={props.onClick}
            variant={'outline'}
        >
            <div className={styles.EmptyIntro__buttonWrap}>
                <Plus width={16} height={16} />
                <span>{props.buttonText}</span>
            </div>
        </Button>
    </div>
);
