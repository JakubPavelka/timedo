import { Outlet, useNavigate, useRouterState } from '@tanstack/react-router';
import { motion } from 'motion/react';
import { Sidebar } from '../Sidebar/Sidebar';
import { useGetProjects } from '@/hooks/api/useProject';
import { useGetTags } from '@/hooks/api/useTag';
import { useActiveTimeEntry, useCreateTimeEntry } from '@/hooks/api/useTimeEntry';
import { useTimerMode } from '@/hooks/useTimerMode';
import { EntryType } from '@timedo/shared/src/schemas/timeEntrySchema';
import { hideSplash } from '@/utils/hideSplash';
import { useEffect } from 'react';
import styles from './DashboardLayout.module.scss';

export const DashboardLayout = () => {
    const navigate = useNavigate();
    const pageKey = useRouterState({ select: (s) => s.matches.at(-1)?.pathname });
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
        createTimeEntry({ type: EntryType.STOPWATCH });
        navigate({ to: '/dashboard/focus' });
    };

    return (
        <div className={styles.DashboardLayout}>
            <Sidebar onTimerClick={handleTimerClick} />
            <div className={styles.DashboardLayout__rightSide}>
                <div className={styles.DashboardLayout__content}>
                    <motion.div
                        key={pageKey}
                        className={styles.DashboardLayout__page}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.25, ease: 'easeOut' }}
                    >
                        <Outlet />
                    </motion.div>
                </div>
            </div>
        </div>
    );
};
