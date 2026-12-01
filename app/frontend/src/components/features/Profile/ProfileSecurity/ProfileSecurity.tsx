import { SectionHeader } from '@/components/ui/SectionHeader/SectionHeader';
import { useTranslation } from 'react-i18next';
import { OptionItem } from '@/components/ui/OptionItem/OptionItem';
import { Button } from '@/components/ui/Button/Button';
import { useState, useCallback } from 'react';
import { ConfirmModal } from '@/components/ui/Modal/ConfirmModal/ConfirmModal';
import { useDeleteAccount } from '@/hooks/api/useUser';
import { getErrorMessage } from '@/utils/getErrorMessage';
import { useNavigate } from '@tanstack/react-router';
import { toast } from 'sonner';
import { UserRoundX } from 'lucide-react';
import { ChangePasswordModal } from '@/components/features/Profile/ChangePasswordModal/ChangePasswordModal';
import styles from './ProfileSecurity.module.scss';

export const ProfileSecurity = () => {
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { mutate: deleteAccount, isPending: isDeletingAccount } = useDeleteAccount();

    const handleOpenModal = useCallback(() => setShowDeleteModal(true), []);
    const handleCloseModal = useCallback(() => setShowDeleteModal(false), []);

    const handleOpenChangePasswordModal = useCallback(
        () => setShowChangePasswordModal(true),
        []
    );
    const handleCloseChangePasswordModal = useCallback(
        () => setShowChangePasswordModal(false),
        []
    );

    const handleDeleteAccount = () => {
        deleteAccount(undefined, {
            onSuccess: () => navigate({ to: '/login' }),
            onError: (err) =>
                toast.error(
                    getErrorMessage(err, 'Profile.Security.deleteAccountError', t)
                ),
        });
    };

    const deleteConfirmationWord = t('Profile.Security.deleteAccountConfirmWord');

    return (
        <section className={styles.ProfileSecurity}>
            <SectionHeader title={t('Profile.Security.title')} />
            <OptionItem
                title={t('Profile.Security.password')}
                description={t('Profile.Security.passwordDescription')}
                rightActions={
                    <Button
                        className={styles.ProfileSecurity__button}
                        onClick={handleOpenChangePasswordModal}
                        variant={'outline'}
                    >
                        {t('Profile.Security.changePasswordModalTitle')}
                    </Button>
                }
            />
            <OptionItem
                title={t('Profile.Security.deleteAccountTitle')}
                description={t('Profile.Security.deleteAccountDescription')}
                className={styles.ProfileSecurity__deleteItem}
                rightActions={
                    <Button
                        className={styles.ProfileSecurity__button}
                        onClick={handleOpenModal}
                        variant={'outline-danger'}
                    >
                        {t('Profile.Security.deleteAccountTitle')}
                    </Button>
                }
            />
            <ConfirmModal
                isOpen={showDeleteModal}
                onClose={handleCloseModal}
                onConfirm={handleDeleteAccount}
                isLoading={isDeletingAccount}
                confirmIcon={<UserRoundX width={16} height={16} />}
                showDivider
                variant={'danger'}
                title={`${t('Profile.Security.deleteAccountTitle')}?`}
                description={t('Profile.Security.deleteAccountModalDescription')}
                confirmText={t('Profile.Security.deleteAccountTitle')}
                confirmationWord={deleteConfirmationWord}
                confirmationLabel={t('Profile.Security.deleteAccountConfirmLabel', {
                    word: deleteConfirmationWord,
                })}
            />
            <ChangePasswordModal
                isOpen={showChangePasswordModal}
                onClose={handleCloseChangePasswordModal}
            />
        </section>
    );
};
