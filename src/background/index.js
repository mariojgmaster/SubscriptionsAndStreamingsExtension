/// <reference types="chrome" />
import { scheduleAlarm, cancelAlarm, parseAlarmName } from './alarms';
import { notifyChargeSoon } from './notifications';
// import { getGoogleAccessToken } from './auth'
import { getGoogleIdToken, } from "./auth";
chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    (async () => {
        if (msg?.kind === "GET_GOOGLE_TOKEN") {
            const idToken = await getGoogleIdToken(!!msg.interactive);
            sendResponse({ idToken }); // <-- agora devolve idToken
            return;
        }
        else if (msg?.kind === 'SCHEDULE_ALARM') {
            const when = msg.nextChargeAt - msg.reminderMsBefore;
            await scheduleAlarm(msg.subId, when);
            sendResponse({ ok: true });
        }
        else if (msg?.kind === 'CANCEL_ALARM') {
            await cancelAlarm(msg.subId);
            sendResponse({ ok: true });
        }
    })();
    return true;
});
chrome.alarms.onAlarm.addListener(async (alarm) => {
    const subId = parseAlarmName(alarm.name);
    if (!subId)
        return;
    await notifyChargeSoon(subId, 'Cobrança chegando', 'Uma assinatura está próxima da cobrança.');
});
