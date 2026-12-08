import {
    keepPreviousData,
    useMutation,
    useQuery,
    useQueryClient,
} from '@tanstack/react-query';
import type { UpdateTimeEntryData } from '@timedo/shared/src/schemas/timeEntrySchema';
import { toast } from 'sonner';
import { timeEntryApi, type ActiveTimeEntry } from '@/api/timeEntry/timeEntry.api';
import { getErrorMessage } from '@/utils/getErrorMessage';
import i18n from '@/i18n';

const ACTIVE_KEY = ['activeTimeEntry'];
const ENTRIES_KEY = ['timeEntries'];
const TIMER_KEY = ['timer'];
const TIMER_SCOPE = { id: 'timer' };

export const OPTIMISTIC_TIME_ENTRY_ID = 'optimistic-time-entry';

type TimeEntriesPage = Awaited<ReturnType<typeof timeEntryApi.getTimeEntries>>;

export const useActiveTimeEntry = () =>
    useQuery({
        queryKey: ACTIVE_KEY,
        queryFn: timeEntryApi.getActiveTimeEntry,
    });

export const useCreateTimeEntry = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationKey: TIMER_KEY,
        scope: TIMER_SCOPE,
        mutationFn: timeEntryApi.createTimeEntry,
        onMutate: async (data) => {
            await queryClient.cancelQueries({ queryKey: ACTIVE_KEY });

            const previousEntry = queryClient.getQueryData<ActiveTimeEntry | null>(
                ACTIVE_KEY
            );

            const optimisticEntry: ActiveTimeEntry = {
                id: OPTIMISTIC_TIME_ENTRY_ID,
                taskId: data.taskId ?? null,
                description: data.description ?? null,
                type: data.type,
                plannedDuration: data.plannedDuration ?? null,
                startedAt: new Date().toISOString(),
                endedAt: null,
                duration: null,
            };

            queryClient.setQueryData<ActiveTimeEntry | null>(ACTIVE_KEY, optimisticEntry);

            return { previousEntry };
        },
        onSuccess: (response) => {
            queryClient.setQueryData<ActiveTimeEntry | null>(ACTIVE_KEY, (old) =>
                old?.id === OPTIMISTIC_TIME_ENTRY_ID ? response.data : old
            );
        },
        onError: (err, _data, context) => {
            queryClient.setQueryData(ACTIVE_KEY, context?.previousEntry);
            toast.error(getErrorMessage(err, 'Focus.startError', i18n.t));
        },
        onSettled: (_response, err, data) => {
            if (err && queryClient.isMutating({ mutationKey: TIMER_KEY }) === 1) {
                queryClient.invalidateQueries({ queryKey: ACTIVE_KEY });
            }
            if (data.taskId) {
                queryClient.invalidateQueries({ queryKey: ['task', data.taskId] });
                queryClient.invalidateQueries({ queryKey: ['tasks'] });
            }
        },
    });
};

export const useStopTimeEntry = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationKey: TIMER_KEY,
        scope: TIMER_SCOPE,
        mutationFn: timeEntryApi.stopTimeEntry,
        onMutate: async () => {
            await queryClient.cancelQueries({ queryKey: ACTIVE_KEY });

            const previousEntry = queryClient.getQueryData<ActiveTimeEntry | null>(
                ACTIVE_KEY
            );

            queryClient.setQueryData<ActiveTimeEntry | null>(ACTIVE_KEY, null);

            return { previousEntry };
        },
        onError: (err, _data, context) => {
            queryClient.setQueryData(ACTIVE_KEY, context?.previousEntry);
            toast.error(getErrorMessage(err, 'Focus.stopError', i18n.t));
        },
        onSuccess: (response) => {
            if (response.data.taskId) {
                queryClient.invalidateQueries({
                    queryKey: ['task', response.data.taskId],
                });
                queryClient.invalidateQueries({ queryKey: ['tasks'] });
            }
        },
        onSettled: () => {
            if (queryClient.isMutating({ mutationKey: TIMER_KEY }) === 1) {
                queryClient.invalidateQueries({ queryKey: ACTIVE_KEY });
            }
            queryClient.invalidateQueries({ queryKey: ['timeEntries'] });
        },
    });
};

export const useUpdateTimeEntry = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationKey: TIMER_KEY,
        scope: TIMER_SCOPE,
        mutationFn: (data: UpdateTimeEntryData) => {
            const id =
                data.id === OPTIMISTIC_TIME_ENTRY_ID
                    ? queryClient.getQueryData<ActiveTimeEntry | null>(ACTIVE_KEY)?.id
                    : data.id;

            return timeEntryApi.updateTimeEntry({ ...data, id: id ?? data.id });
        },
        onMutate: async (data) => {
            await Promise.all([
                queryClient.cancelQueries({ queryKey: ACTIVE_KEY }),
                queryClient.cancelQueries({ queryKey: ENTRIES_KEY }),
            ]);

            const previousActive = queryClient.getQueryData<ActiveTimeEntry | null>(
                ACTIVE_KEY
            );
            const previousEntries = queryClient.getQueriesData<TimeEntriesPage>({
                queryKey: ENTRIES_KEY,
            });

            const { id, ...changes } = data;

            queryClient.setQueryData<ActiveTimeEntry | null>(ACTIVE_KEY, (old) =>
                old && old.id === id ? { ...old, ...changes } : old
            );

            const { description } = changes;
            if (description !== undefined) {
                queryClient.setQueriesData<TimeEntriesPage>(
                    { queryKey: ENTRIES_KEY },
                    (old) =>
                        old
                            ? {
                                  ...old,
                                  entries: old.entries.map((entry) =>
                                      entry.id === id ? { ...entry, description } : entry
                                  ),
                              }
                            : old
                );
            }

            return { previousActive, previousEntries };
        },
        onError: (_err, _data, context) => {
            queryClient.setQueryData(ACTIVE_KEY, context?.previousActive);
            context?.previousEntries.forEach(([key, entries]) =>
                queryClient.setQueryData(key, entries)
            );
        },
        onSuccess: (response) => {
            if (queryClient.isMutating({ mutationKey: TIMER_KEY }) === 1) {
                queryClient.invalidateQueries({ queryKey: ACTIVE_KEY });
            }
            queryClient.invalidateQueries({ queryKey: ENTRIES_KEY });
            queryClient.invalidateQueries({ queryKey: ['tasks'] });
            if (response.data.taskId) {
                queryClient.invalidateQueries({
                    queryKey: ['task', response.data.taskId],
                });
            }
        },
    });
};

export const useGetTimeEntries = (limit: number, search?: string, taskId?: string) =>
    useQuery({
        queryKey: ['timeEntries', limit, search, taskId],
        queryFn: () => timeEntryApi.getTimeEntries(limit, search, taskId),
        placeholderData: keepPreviousData,
    });

export const useDeleteTimeEntry = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: timeEntryApi.deleteTimeEntry,
        onSuccess: (response) => {
            queryClient.invalidateQueries({ queryKey: ['timeEntries'] });
            if (response.data.taskId) {
                queryClient.invalidateQueries({
                    queryKey: ['task', response.data.taskId],
                });
                queryClient.invalidateQueries({ queryKey: ['tasks'] });
            }
        },
    });
};
