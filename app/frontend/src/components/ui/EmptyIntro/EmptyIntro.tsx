import { Plus } from 'lucide-react';
import clsx from 'clsx';
import { Button } from '@/components/ui/Button/Button';
import styles from './EmptyIntro.module.scss';

type EmptyIntroProps = {
    title: string;
    description: string;
    buttonText: string;
    onClick: () => void;
    symbol?: 'dot' | 'hash';
};

const COLORS = ['orange', 'purple', 'green'] as const;

export const EmptyIntro = ({ symbol = 'dot', ...props }: EmptyIntroProps) => (
    <div className={styles.EmptyIntro}>
        <div className={styles.EmptyIntro__symbols} aria-hidden>
            {COLORS.map((color) => (
                <span
                    key={color}
                    className={clsx(
                        symbol === 'hash'
                            ? styles.EmptyIntro__hash
                            : styles.EmptyIntro__dot,
                        styles[`EmptyIntro__symbol--${color}`]
                    )}
                >
                    {symbol === 'hash' && '#'}
                </span>
            ))}
        </div>
        <p className={styles.EmptyIntro__title}>{props.title}</p>
        <p className={styles.EmptyIntro__description}>{props.description}</p>
        <Button className={styles.EmptyIntro__button} onClick={props.onClick}>
            <div className={styles.EmptyIntro__buttonWrap}>
                <Plus width={16} height={16} />
                <span>{props.buttonText}</span>
            </div>
        </Button>
    </div>
);
