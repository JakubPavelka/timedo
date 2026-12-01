import { useTranslation } from 'react-i18next';
import { useState } from 'react';
import type { ProfileData } from '@timedo/shared/src/schemas/profileSchema';
import { SectionHeader } from '@/components/ui/SectionHeader/SectionHeader';
import { ProfileForm, PROFILE_FORM_ID } from '../../Forms/ProfileForm/ProfileForm';
import styles from './ProfilePersonalInfo.module.scss';

type ProfilePersonalInfoProps = {
    onSubmit: (data: ProfileData) => Promise<unknown>;
};

export const ProfilePersonalInfo = (props: ProfilePersonalInfoProps) => {
    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const { t } = useTranslation();

    const handleStartEditing = () => setIsEditing(true);
    const handleCancelEditing = () => setIsEditing(false);

    const handleSubmit = async (data: ProfileData) => {
        setIsSaving(true);
        try {
            await props.onSubmit(data);
            setIsEditing(false);
        } catch {
            //
        } finally {
            setIsSaving(false);
        }
    };

    const headerActions = isEditing ? (
        <div className={styles.ProfilePersonalInfo__actions}>
            <button
                type={'button'}
                className={styles.ProfilePersonalInfo__cancelButton}
                onClick={handleCancelEditing}
            >
                {t('General.cancel')}
            </button>
            <button
                type={'submit'}
                form={PROFILE_FORM_ID}
                className={styles.ProfilePersonalInfo__actionButton}
                disabled={isSaving}
            >
                {t('General.save')}
            </button>
        </div>
    ) : (
        <button
            type={'button'}
            className={styles.ProfilePersonalInfo__actionButton}
            onClick={handleStartEditing}
        >
            {t('General.edit')}
        </button>
    );

    return (
        <section className={styles.ProfilePersonalInfo}>
            <SectionHeader
                title={t('Profile.PersonalInfo.title')}
                rightActions={headerActions}
            />
            <ProfileForm
                onSubmit={handleSubmit}
                onCancel={handleCancelEditing}
                isEditing={isEditing}
            />
        </section>
    );
};
