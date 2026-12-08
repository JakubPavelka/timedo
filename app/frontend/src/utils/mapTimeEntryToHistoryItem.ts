import type { TFunction } from 'i18next';
import { DateTime } from 'luxon';
import type { TimeEntryWithTask } from '@/api/timeEntry/timeEntry.api';
import type { FocusTimeEntryHistoryItemProps } from '@/components/features/Focus/FocusTimeEntryHistory/FocusTimeEntryHistoryItem';
import { formatDurationShort } from './formatDurationShort';
import { formatDateGroup } from './formatDateGroup';
import { toLocalDateTime } from './toLocalDateTime';

export const mapTimeEntryToHistoryItem = (
    entry: TimeEntryWithTask,
    t: TFunction,
    locale: string
): FocusTimeEntryHistoryItemProps => {
    const startedAt = toLocalDateTime(entry.startedAt, locale);
    const endedAt = entry.endedAt ? toLocalDateTime(entry.endedAt, locale) : undefined;
    const endDayOffset = endedAt
        ? Math.round(endedAt.startOf('day').diff(startedAt.startOf('day'), 'days').days)
        : 0;

    return {
        id: entry.id,
        taskId: entry.taskId ?? undefined,
        title: entry.task?.title,
        description: entry.description ?? undefined,
        project: entry.task?.project ?? undefined,
        date: formatDateGroup(startedAt, t),
        timeStartedAt: startedAt.toLocaleString(DateTime.TIME_SIMPLE),
        timeEndedAt: endedAt?.toLocaleString(DateTime.TIME_SIMPLE),
        endDayOffset,
        timeTracked: formatDurationShort(entry.duration ?? 0),
    };
};
