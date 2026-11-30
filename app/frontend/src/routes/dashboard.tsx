import { createFileRoute, redirect } from '@tanstack/react-router';
import { checkAuth } from '@/utils/checkAuth';
import { DashboardLayout } from '@/components/features/DashboardLayout/DashboardLayout';
import { useAuthStore } from '@/store/authStore';

export const Route = createFileRoute('/dashboard')({
    beforeLoad: async () => {
        const user = useAuthStore.getState().user ?? (await checkAuth());
        if (!user) {
            throw redirect({ to: '/login' });
        }
    },
    component: DashboardLayout,
});
