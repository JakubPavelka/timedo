export const formatMonthYear = (date: Date, locale: string) => {
    const month = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long' })
        .formatToParts(date)
        .find((part) => part.type === 'month')?.value;

    return `${month} ${date.getFullYear()}`;
};
