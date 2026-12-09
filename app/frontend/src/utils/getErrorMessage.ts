import type { TFunction } from 'i18next';
import { ApiError } from '@/api/ApiError';
import i18n from '@/i18n';

export const getErrorMessage = (err: unknown, fallbackKey: string, t: TFunction) => {
    if (!(err instanceof ApiError) || err.code === 'UNKNOWN_ERROR') {
        return t(fallbackKey);
    }

    const key = `BackendErrors.${err.code}`;

    return i18n.exists(key) ? t(key) : t(fallbackKey);
};
