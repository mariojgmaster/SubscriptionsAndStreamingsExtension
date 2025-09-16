const prefix = 'sub:alarm:'

export function scheduleAlarm(subId: string, whenMs: number) {
    return chrome.alarms.create(prefix + subId, { when: whenMs })
}

export function cancelAlarm(subId: string) {
    return chrome.alarms.clear(prefix + subId)
}

export function parseAlarmName(name: string) {
    return name.startsWith(prefix) ? name.slice(prefix.length) : null
}