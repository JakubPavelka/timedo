import { ProfileHeader } from '@/components/features/Profile/ProfileHeader/ProfileHeader';
import { ProfilePersonalInfo } from '@/components/features/Profile/ProfilePersonalInfo/ProfilePersonalInfo';
import { ProfileAppPreferences } from '@/components/features/Profile/ProfileAppPreferences/ProfileAppPreferences';
//import { ProfileConnectedAccounts } from '@/components/features/Profile/ProfileConnectedAccounts/ProfileConnectedAccounts';
import { ProfileSecurity } from '@/components/features/Profile/ProfileSecurity/ProfileSecurity';
import { useUpdateMe } from '@/hooks/api/useAuth';
import { getErrorMessage } from '@/utils/getErrorMessage';
import type { ProfileData } from '@timedo/shared/src/schemas/profileSchema';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import styles from './ProfileView.module.scss';

export const ProfileView = () => {
    const { t } = useTranslation();
    const { mutateAsync: changeProfileData } = useUpdateMe();

    const handleChangeProfileData = (data: ProfileData) => {
        return changeProfileData(data, {
            onSuccess: () => toast.success(t('General.changesSaved')),
            onError: (err) =>
                toast.error(getErrorMessage(err, 'Profile.PersonalInfo.updateError', t)),
        });
    };

    return (
        <div className={styles.ProfileView}>
            <div className={styles.ProfileView__inner}>
                <ProfileHeader />
                <div className={styles.ProfileView__flexWrapper}>
                    <ProfilePersonalInfo onSubmit={handleChangeProfileData} />
                    <ProfileAppPreferences />
                    {/*<ProfileConnectedAccounts />*/}
                    <ProfileSecurity />
                </div>
            </div>
        </div>
    );
};
