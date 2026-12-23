/** December 1 to January 6 (UTC), every year. */
export function isChristmasSeason(date: Date = new Date()): boolean {
    const month = date.getUTCMonth();
    return month === 11 || (month === 0 && date.getUTCDate() <= 6);
}
