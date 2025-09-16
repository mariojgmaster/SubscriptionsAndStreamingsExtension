/// <reference types="chrome" />
const SUBS_KEY = "subs_v1";
const PREFS_KEY = "prefs_v1";
// ===== Helpers =====
function nowIso() { return new Date().toISOString(); }
function genId() { return crypto.randomUUID(); }
// ===== API =====
export async function listSubs() {
    const data = await chrome.storage.sync.get(SUBS_KEY);
    return data[SUBS_KEY] ?? [];
}
export async function saveSubs(all) {
    await chrome.storage.sync.set({ [SUBS_KEY]: all });
}
export async function addSub(partial) {
    const all = await listSubs();
    const item = {
        id: genId(),
        createdAt: nowIso(),
        updatedAt: nowIso(),
        currency: "BRL",
        billingCycle: "monthly",
        intervalCount: 1,
        reminderDaysBefore: 3,
        status: "active",
        ...partial,
    };
    all.push(item);
    await saveSubs(all);
    return item;
}
export async function updateSub(id, patch) {
    const all = await listSubs();
    const i = all.findIndex(s => s.id === id);
    if (i === -1)
        return;
    all[i] = { ...all[i], ...patch, updatedAt: nowIso() };
    await saveSubs(all);
}
export async function removeSub(id) {
    const all = await listSubs();
    await saveSubs(all.filter(s => s.id !== id));
}
// ===== Preferências =====
export async function getPrefs() {
    const d = await chrome.storage.sync.get(PREFS_KEY);
    return d[PREFS_KEY] ?? {
        currency: "BRL",
        defaultReminderDays: 3,
        notifEnabled: true,
        monthlySummary: false,
    };
}
export async function setPrefs(patch) {
    const cur = await getPrefs();
    await chrome.storage.sync.set({ [PREFS_KEY]: { ...cur, ...patch } });
}
// ===== Eventos (opcional) =====
export function onSubsChanged(cb) {
    const h = (changes, area) => {
        if (area !== "sync")
            return;
        if (changes[SUBS_KEY])
            cb(changes[SUBS_KEY].newValue ?? []);
    };
    chrome.storage.onChanged.addListener(h);
    return () => chrome.storage.onChanged.removeListener(h);
}
