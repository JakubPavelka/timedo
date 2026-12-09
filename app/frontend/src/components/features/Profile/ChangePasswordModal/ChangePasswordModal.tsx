import { useEffect } from 'react';
import { useForm, Controller, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { Check, X, Dot } from 'lucide-react';
import { toast } from 'sonner';
import clsx from 'clsx';
import { Modal } from '@/components/ui/Modal/Modal';
import { Input } from '@/components/ui/Input/Input';
import { Button } from '@/components/ui/Button/Button';
import {
    ChangePasswordSchema,
    PASSWORD_RULES,
    type ChangePasswordData,
} from '@timedo/shared/src/schemas/authSchema';
import { useChangePassword } from '@/hooks/api/useAuth';
import { getErrorMessage } from '@/utils/getErrorMessage';
import { ApiError } from '@/api/ApiError';
import styles from './ChangePasswordModal.module.scss';

type ChangePasswordModalProps = {
    isOpen: boolean;
    onClose: () => void;
};

const ICON_SIZE = 16;

export const ChangePasswordModal = (props: ChangePasswordModalProps) => {
    const { t } = useTranslation();
    const { mutate: changePassword, isPending } = useChangePassword();

    const {
        control,
        handleSubmit,
        reset,
        setError,
        formState: { errors, isSubmitted },
    } = useForm<ChangePasswordData>({
        mode: 'onSubmit',
        resolver: zodResolver(ChangePasswordSchema),
        defaultValues: {
            currentPassword: '',
            newPassword: '',
            newPasswordAgain: '',
        },
    });

    const [newPassword, newPasswordAgain] = useWatch({
        control,
        name: ['newPassword', 'newPasswordAgain'],
    });

    const passwordChecks = [
        ...PASSWORD_RULES.map((rule) => ({
            key: rule.key,
            isMet: rule.test(newPassword),
        })),
        {
            key: 'match',
            isMet: newPassword.length > 0 && newPassword === newPasswordAgain,
        },
    ];

    useEffect(() => {
        if (!props.isOpen) {
            reset();
        }
    }, [props.isOpen, reset]);

    const onSubmitHandler = handleSubmit((data) => {
        changePassword(data, {
            onSuccess: () => {
                toast.success(t('Profile.Security.changePasswordSuccess'));
                props.onClose();
            },
            onError: (err) => {
                if (err instanceof ApiError && err.code === 'INCORRECT_PASSWORD') {
                    setError('currentPassword', {
                        message: 'BackendErrors.INCORRECT_PASSWORD',
                    });
                    return;
                }
                toast.error(
                    getErrorMessage(err, 'Profile.Security.changePasswordError', t)
                );
            },
        });
    });

    const renderRuleIcon = (isMet: boolean, isFailed: boolean) => {
        if (isMet) {
            return <Check width={ICON_SIZE} height={ICON_SIZE} />;
        }
        if (isFailed) {
            return <X width={ICON_SIZE} height={ICON_SIZE} />;
        }
        return <Dot width={ICON_SIZE} height={ICON_SIZE} />;
    };

    return (
        <Modal isOpen={props.isOpen} onClose={props.onClose}>
            <form className={styles.ChangePasswordModal} onSubmit={onSubmitHandler}>
                <p className={styles.ChangePasswordModal__title}>
                    {t('Profile.Security.changePasswordModalTitle')}
                </p>

                <div className={styles.ChangePasswordModal__field}>
                    <label
                        className={styles.ChangePasswordModal__label}
                        htmlFor={'currentPassword'}
                    >
                        {t('Profile.Security.currentPassword')}
                    </label>
                    <Controller
                        name={'currentPassword'}
                        control={control}
                        render={({ field: { onChange, value } }) => (
                            <Input
                                id={'currentPassword'}
                                className={styles.ChangePasswordModal__input}
                                type={'password'}
                                value={value}
                                onChange={onChange}
                                autoComplete={'current-password'}
                                autoFocus
                            />
                        )}
                    />
                    {errors.currentPassword && (
                        <span className={styles.ChangePasswordModal__errorText}>
                            {t(errors.currentPassword.message!)}
                        </span>
                    )}
                </div>

                <div className={styles.ChangePasswordModal__field}>
                    <label
                        className={styles.ChangePasswordModal__label}
                        htmlFor={'newPassword'}
                    >
                        {t('Profile.Security.newPassword')}
                    </label>
                    <Controller
                        name={'newPassword'}
                        control={control}
                        render={({ field: { onChange, value } }) => (
                            <Input
                                id={'newPassword'}
                                className={styles.ChangePasswordModal__input}
                                type={'password'}
                                value={value}
                                onChange={onChange}
                                autoComplete={'new-password'}
                                aria-describedby={'newPasswordRules'}
                            />
                        )}
                    />
                </div>

                <div className={styles.ChangePasswordModal__field}>
                    <label
                        className={styles.ChangePasswordModal__label}
                        htmlFor={'newPasswordAgain'}
                    >
                        {t('Profile.Security.newPasswordAgain')}
                    </label>
                    <Controller
                        name={'newPasswordAgain'}
                        control={control}
                        render={({ field: { onChange, value } }) => (
                            <Input
                                id={'newPasswordAgain'}
                                className={styles.ChangePasswordModal__input}
                                type={'password'}
                                value={value}
                                onChange={onChange}
                                autoComplete={'new-password'}
                                aria-describedby={'newPasswordRules'}
                            />
                        )}
                    />
                </div>
                <ul id={'newPasswordRules'} className={styles.ChangePasswordModal__rules}>
                    {passwordChecks.map((check) => {
                        const isFailed = !check.isMet && isSubmitted;

                        return (
                            <li
                                key={check.key}
                                className={clsx(
                                    styles.ChangePasswordModal__rule,
                                    check.isMet && styles['--met'],
                                    isFailed && styles['--failed']
                                )}
                            >
                                {renderRuleIcon(check.isMet, isFailed)}
                                <span>
                                    {t(`Profile.Security.PasswordRules.${check.key}`)}
                                </span>
                            </li>
                        );
                    })}
                </ul>

                <div className={styles.ChangePasswordModal__buttonsWrapper}>
                    <Button
                        className={clsx(
                            styles.ChangePasswordModal__button,
                            styles['--outline']
                        )}
                        variant={'outline'}
                        onClick={props.onClose}
                        type={'button'}
                    >
                        {t('General.cancel')}
                    </Button>
                    <Button
                        className={styles.ChangePasswordModal__button}
                        type={'submit'}
                        isLoading={isPending}
                    >
                        {t('Profile.Security.changePasswordModalTitle')}
                    </Button>
                </div>
            </form>
        </Modal>
    );
};
