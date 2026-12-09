import { useTranslation } from 'react-i18next';
import { useState } from 'react';
import type { ProfileData } from '@timedo/shared/src/schemas/profileSchema';
import { SettingsSection } from '@/components/ui/SettingsSection/SettingsSection';
import { Button } from '@/components/ui/Button/Button';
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

    return (
        <SettingsSection title={t('Profile.PersonalInfo.title')}>
            <div className={styles.ProfilePersonalInfo__layout}>
                <div className={styles.ProfilePersonalInfo__form}>
                    <ProfileForm
                        onSubmit={handleSubmit}
                        onCancel={handleCancelEditing}
                        isEditing={isEditing}
                    />
                </div>
                {!isEditing && (
                    <Button
                        className={styles.ProfilePersonalInfo__button}
                        variant={'outline'}
                        onClick={handleStartEditing}
                    >
                        {t('General.edit')}
                    </Button>
                )}
            </div>
            {isEditing && (
                <div className={styles.ProfilePersonalInfo__formActions}>
                    <Button
                        className={styles.ProfilePersonalInfo__button}
                        variant={'outline'}
                        onClick={handleCancelEditing}
                    >
                        {t('General.cancel')}
                    </Button>
                    <Button
                        className={styles.ProfilePersonalInfo__button}
                        type={'submit'}
                        form={PROFILE_FORM_ID}
                        isLoading={isSaving}
                    >
                        {t('General.save')}
                    </Button>
                </div>
            )}
        </SettingsSection>
    );
};
