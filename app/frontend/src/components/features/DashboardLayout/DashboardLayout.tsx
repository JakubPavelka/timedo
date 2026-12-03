import { Outlet, useNavigate } from '@tanstack/react-router';
import { Sidebar } from '../Sidebar/Sidebar';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useGetProjects } from '@/hooks/api/useProject';
import { useGetTags } from '@/hooks/api/useTag';
import { useActiveTimeEntry, useCreateTimeEntry } from '@/hooks/api/useTimeEntry';
import { useTimerMode } from '@/hooks/useTimerMode';
import { EntryType } from '@timedo/shared/src/schemas/timeEntrySchema';
import { getErrorMessage } from '@/utils/getErrorMessage';
import { hideSplash } from '@/utils/hideSplash';
import { useEffect } from 'react';
import styles from './DashboardLayout.module.scss';

export const DashboardLayout = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { isPending: isProjectsPending } = useGetProjects();
    const { isPending: isTagsPending } = useGetTags();
    const isGlobalDataPending = isProjectsPending || isTagsPending;
    const { data: activeEntry } = useActiveTimeEntry();
    const { mutate: createTimeEntry } = useCreateTimeEntry();
    const setTimerMode = useTimerMode((s) => s.setTimerMode);

    useEffect(() => {
        if (!isGlobalDataPending) {
            hideSplash();
        }
    }, [isGlobalDataPending]);

    const handleTimerClick = () => {
        if (activeEntry) {
            navigate({ to: '/dashboard/focus' });
            return;
        }
        setTimerMode(EntryType.STOPWATCH);
        createTimeEntry(
            { type: EntryType.STOPWATCH },
            {
                onSuccess: () => navigate({ to: '/dashboard/focus' }),
                onError: (err) =>
                    toast.error(getErrorMessage(err, 'Focus.startError', t)),
            }
        );
    };

    return (
        <div className={styles.DashboardLayout}>
            <Sidebar onTimerClick={handleTimerClick} />
            <div className={styles.DashboardLayout__rightSide}>
                <div className={styles.DashboardLayout__content}>
                    <Outlet />
                </div>
            </div>
        </div>
    );
};
