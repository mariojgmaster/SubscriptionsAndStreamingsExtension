/// <reference types="chrome" />

// ===== Tipos =====
export type BillingCycle = "weekly" | "monthly" | "yearly"
export type Subscription = {
    id: string
    name: string
    plan?: string
    price: number
    currency?: string
    billingCycle?: BillingCycle
    intervalCount?: number
    nextChargeDate: string // ISO
    reminderDaysBefore?: number
    status?: "active" | "paused" | "canceled"
    createdAt?: string
    updatedAt?: string
}

export type UserPrefs = {
    currency: string
    defaultReminderDays: number
    notifEnabled: boolean
    monthlySummary: boolean
}

const SUBS_KEY = "subs_v1"
const PREFS_KEY = "prefs_v1"

// ===== Helpers =====
function nowIso() { return new Date().toISOString() }
function genId() { return crypto.randomUUID() }

// ===== API =====
export async function listSubs(): Promise<Subscription[]> {
    const data = await chrome.storage.sync.get(SUBS_KEY)
    return (data[SUBS_KEY] as Subscription[] | undefined) ?? []
}

export async function saveSubs(all: Subscription[]) {
    await chrome.storage.sync.set({ [SUBS_KEY]: all })
}

export async function addSub(partial: Omit<Subscription, "id" | "createdAt" | "updatedAt">) {
    const all = await listSubs()
    const item: Subscription = {
        id: genId(),
        createdAt: nowIso(),
        updatedAt: nowIso(),
        currency: "BRL",
        billingCycle: "monthly",
        intervalCount: 1,
        reminderDaysBefore: 3,
        status: "active",
        ...partial,
    }
    all.push(item)
    await saveSubs(all)
    return item
}

export async function updateSub(id: string, patch: Partial<Subscription>) {
    const all = await listSubs()
    const i = all.findIndex(s => s.id === id)
    if (i === -1) return
    all[i] = { ...all[i], ...patch, updatedAt: nowIso() }
    await saveSubs(all)
}

export async function removeSub(id: string) {
    const all = await listSubs()
    await saveSubs(all.filter(s => s.id !== id))
}

// ===== Preferências =====
export async function getPrefs(): Promise<UserPrefs> {
    const d = await chrome.storage.sync.get(PREFS_KEY)
    return (d[PREFS_KEY] as UserPrefs) ?? {
        currency: "BRL",
        defaultReminderDays: 3,
        notifEnabled: true,
        monthlySummary: false,
    }
}

export async function setPrefs(patch: Partial<UserPrefs>) {
    const cur = await getPrefs()
    await chrome.storage.sync.set({ [PREFS_KEY]: { ...cur, ...patch } })
}

// ===== Eventos (opcional) =====
export function onSubsChanged(cb: (subs: Subscription[]) => void) {
    const h = (changes: { [k: string]: chrome.storage.StorageChange }, area: string) => {
        if (area !== "sync") return
        if (changes[SUBS_KEY]) cb((changes[SUBS_KEY].newValue as Subscription[]) ?? [])
    }
    chrome.storage.onChanged.addListener(h)
    return () => chrome.storage.onChanged.removeListener(h)
}