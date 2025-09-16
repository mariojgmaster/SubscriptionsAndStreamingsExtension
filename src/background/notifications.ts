export async function notifyChargeSoon(subId: string, title: string, message: string) {
    await chrome.notifications.create(subId, {
        type: 'basic',
        title,
        message,
        iconUrl: 'public/icon128.png'
    })
}