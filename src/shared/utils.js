export function addInterval(date, cycle, count = 1) {
    const d = new Date(date);
    if (cycle === 'weekly')
        d.setDate(d.getDate() + 7 * count);
    if (cycle === 'monthly')
        d.setMonth(d.getMonth() + count);
    if (cycle === 'yearly')
        d.setFullYear(d.getFullYear() + count);
    return d;
}
export function iso(d) {
    return d.toISOString().split('T')[0];
}
