export async function notifyChargeSoon(subId, title, message) {
    await chrome.notifications.create(subId, {
        type: 'basic',
        title,
        message,
        iconUrl: 'public/icon128.png'
    });
}
