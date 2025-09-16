export function sendMsg(msg) {
    return chrome.runtime.sendMessage(msg);
}
