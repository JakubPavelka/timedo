import { useTranslation } from 'react-i18next';
import { Construction } from 'lucide-react';
import { EmptyState } from '@/components/ui/EmptyState/EmptyState';

export const CalendarView = () => {
    const { t } = useTranslation();

    return (
        <EmptyState
            icon={<Construction width={24} height={24} />}
            title={t('Calendar.title')}
            description={t('Calendar.description')}
        />
    );
};
