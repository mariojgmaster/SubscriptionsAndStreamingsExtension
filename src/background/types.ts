export type ScheduleAlarmMsg = {
    kind: 'SCHEDULE_ALARM';
    subId: string;
    nextChargeAt: number; // epoch ms
    reminderMsBefore: number; // ex. 3 dias = 3*24*3600*1000
}
export type CancelAlarmMsg = { kind: 'CANCEL_ALARM'; subId: string }