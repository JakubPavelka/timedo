import { useTranslation } from 'react-i18next';
import { Construction } from 'lucide-react';
import { EmptyState } from '@/components/ui/EmptyState/EmptyState';

export const OverviewView = () => {
    const { t } = useTranslation();

    return (
        <EmptyState
            icon={<Construction width={24} height={24} />}
            title={t('Overview.title')}
            description={t('Overview.description')}
        />
    );
};
