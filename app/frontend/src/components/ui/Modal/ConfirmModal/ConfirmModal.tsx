import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Modal } from '../Modal';
import { Button } from '../../Button/Button';
import { Input } from '../../Input/Input';
import { useTranslation } from 'react-i18next';
import clsx from 'clsx';
import styles from './ConfirmModal.module.scss';

type ConfirmModalProps = {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    description: string;
    variant: 'danger' | 'primary';
    confirmText: string;
    confirmIcon?: React.ReactNode;
    confirmationWord?: string;
    confirmationLabel?: string;
    isLoading?: boolean;
    showDivider?: boolean;
};

export const ConfirmModal = (props: ConfirmModalProps) => {
    const { t } = useTranslation();
    const [confirmationInput, setConfirmationInput] = useState('');
    const [prevIsOpen, setPrevIsOpen] = useState(props.isOpen);

    if (props.isOpen !== prevIsOpen) {
        setPrevIsOpen(props.isOpen);
        setConfirmationInput('');
    }

    const handleConfirmationInputChange = (e: ChangeEvent<HTMLInputElement>) =>
        setConfirmationInput(e.target.value);

    const isConfirmDisabled =
        props.confirmationWord !== undefined &&
        confirmationInput !== props.confirmationWord;

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (isConfirmDisabled || props.isLoading) {
            return;
        }
        props.onConfirm();
    };

    return (
        <Modal isOpen={props.isOpen} onClose={props.onClose}>
            <form className={styles.ConfirmModal} onSubmit={handleSubmit}>
                <p className={styles.ConfirmModal__title}>{props.title}</p>
                <p className={styles.ConfirmModal__description}>{props.description}</p>
                {props.confirmationWord && (
                    <div className={styles.ConfirmModal__field}>
                        {props.confirmationLabel && (
                            <label
                                className={styles.ConfirmModal__label}
                                htmlFor={'confirmModalConfirmation'}
                            >
                                {props.confirmationLabel}
                            </label>
                        )}
                        <Input
                            id={'confirmModalConfirmation'}
                            className={styles.ConfirmModal__input}
                            value={confirmationInput}
                            onChange={handleConfirmationInputChange}
                            placeholder={props.confirmationWord}
                            autoComplete={'off'}
                            autoCorrect={'off'}
                            autoCapitalize={'off'}
                            spellCheck={false}
                            autoFocus
                        />
                    </div>
                )}
                <div
                    className={clsx(
                        styles.ConfirmModal__buttonsWrapper,
                        props.showDivider && styles['--divider']
                    )}
                >
                    <Button
                        className={clsx(styles.ConfirmModal__button, styles['--outline'])}
                        variant={'outline'}
                        onClick={props.onClose}
                        type={'button'}
                    >
                        {t('General.cancel')}
                    </Button>
                    <Button
                        className={styles.ConfirmModal__button}
                        variant={props.variant}
                        type={'submit'}
                        disabled={isConfirmDisabled}
                        isLoading={props.isLoading}
                    >
                        <span className={styles.ConfirmModal__buttonText}>
                            {props.confirmIcon}
                            <span>{props.confirmText}</span>
                        </span>
                    </Button>
                </div>
            </form>
        </Modal>
    );
};
