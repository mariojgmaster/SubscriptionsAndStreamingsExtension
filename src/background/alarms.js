const prefix = 'sub:alarm:';
export function scheduleAlarm(subId, whenMs) {
    return chrome.alarms.create(prefix + subId, { when: whenMs });
}
export function cancelAlarm(subId) {
    return chrome.alarms.clear(prefix + subId);
}
export function parseAlarmName(name) {
    return name.startsWith(prefix) ? name.slice(prefix.length) : null;
}
