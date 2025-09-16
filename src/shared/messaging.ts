export type MsgType =
    | { kind: 'SCHEDULE_ALARM'; subId: string; nextChargeAt: number; reminderMsBefore: number }
    | { kind: 'CANCEL_ALARM'; subId: string }


export function sendMsg(msg: MsgType) {
    return chrome.runtime.sendMessage(msg)
}