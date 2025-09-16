import React from "react"
import {
    listSubs, addSub, updateSub, removeSub,
    getPrefs, setPrefs, Subscription
} from "../shared/storage"
import { sendMsg } from "../shared/messaging"
import { CreditCard, Plus, CheckCircle2, Trash2, Settings, LayoutGrid } from "lucide-react"

type Tab = "home" | "subs" | "settings"

/* ----------------------------- APP ROOT ----------------------------- */
export default function OptionsApp() {
    const [tab, setTab] = React.useState<Tab>("home")
    const [subs, setSubs] = React.useState<Subscription[]>([])
    const [prefs, setPrefsState] = React.useState<{ currency: string; defaultReminderDays: number; notifEnabled: boolean; monthlySummary: boolean } | null>(null)

    React.useEffect(() => { listSubs().then(setSubs); getPrefs().then(setPrefsState) }, [])

    const handleAdd = async () => {
        const name = prompt("Nome da assinatura")?.trim(); if (!name) return
        const price = Number(prompt("Preço mensal (ex.: 29.9)") || "0")
        const next = new Date(); next.setDate(next.getDate() + 5)
        const item = await addSub({
            name, price, currency: prefs?.currency || "BRL",
            billingCycle: "monthly", intervalCount: 1,
            nextChargeDate: next.toISOString(),
            reminderDaysBefore: prefs?.defaultReminderDays ?? 3,
            status: "active",
        })
        setSubs(await listSubs())
        await sendMsg({ kind: "SCHEDULE_ALARM", subId: item.id, nextChargeAt: next.getTime(), reminderMsBefore: (item.reminderDaysBefore ?? 3) * 86400000 })
    }

    const markPaid = async (s: Subscription) => {
        const cur = new Date(s.nextChargeDate)
        const next = addInterval(cur, s.billingCycle ?? "monthly", s.intervalCount ?? 1)
        await updateSub(s.id, { nextChargeDate: next.toISOString() })
        setSubs(await listSubs())
        await sendMsg({ kind: "SCHEDULE_ALARM", subId: s.id, nextChargeAt: next.getTime(), reminderMsBefore: (s.reminderDaysBefore ?? 3) * 86400000 })
    }

    const del = async (s: Subscription) => {
        await removeSub(s.id)
        setSubs(await listSubs())
        await sendMsg({ kind: "CANCEL_ALARM", subId: s.id })
    }

    return (
        <PageShell title="Painel de Controle">
            <Tabs tab={tab} setTab={setTab} />
            {tab === "home" && <TabHome subs={subs} />}
            {tab === "subs" && <TabSubs subs={subs} onAdd={handleAdd} onPaid={markPaid} onDelete={del} />}
            {tab === "settings" && <TabSettings prefs={prefs} setPrefsState={setPrefsState} />}
        </PageShell>
    )
}

/* ----------------------------- SHELL ----------------------------- */
function PageShell({ title, right, children }: { title: string; right?: React.ReactNode; children: React.ReactNode }) {
    return (
        <div className="max-w-5xl mx-auto p-6 space-y-6">
            <header className="flex items-center justify-between">
                <h1 className="text-3xl font-extrabold">{title}</h1>
                <div>{right}</div>
            </header>
            {children}
        </div>
    )
}

function Tabs({ tab, setTab }: { tab: Tab; setTab: React.Dispatch<React.SetStateAction<Tab>> }) {
    const Item = ({ id, label, icon }: { id: Tab; label: string; icon: React.ReactNode }) => (
        <button
            className={`px-3 h-10 inline-flex items-center gap-2 ${tab === id ? "text-blue-500" : "text-zinc-400"}`}
            onClick={() => setTab(id)}
        >
            {icon} {label}
        </button>
    )
    return (
        <div className="border-b border-zinc-800 flex items-center gap-4">
            <Item id="home" label="Geral" icon={<LayoutGrid className="size-4" />} />
            <Item id="subs" label="Assinaturas" icon={<CreditCard className="size-4" />} />
            <Item id="settings" label="Config" icon={<Settings className="size-4" />} />
        </div>
    )
}

/* ----------------------------- TAB: GERAL ----------------------------- */
function TabHome({ subs }: { subs: Subscription[] }) {
    // Assinaturas Ativas
    const active = subs.length
    // Total Estimado (R$)
    const total = subs.reduce((t, s) => t + (Number(s.price) || 0), 0)
    // Total Estimado em Assinaturas do Mês Atual (R$ próximos 30 dias)
    const totalCurrentMonth = subs.filter(s => daysUntil(s.nextChargeDate) <= 30).reduce((t, s) => t + (Number(s.price) || 0), 0)
    // Próximas Cobranças Recentes
    const ordered = subs.filter(s => daysUntil(s.nextChargeDate) <= 30)

    return (
        <div className="space-y-6">
            <div className="grid lg:grid-cols-2 sm:grid-cols-2 grid-cols-1 gap-4">
                <KpiCard icon={<CreditCard className="size-5" />} title="Assinaturas Ativas" value={active} />
                <KpiCard icon={<CreditCard className="size-5" />} title="Total Próximos 30d" value={formatMoney(totalCurrentMonth)} />
                <KpiCard icon={<CreditCard className="size-5" />} title="Assinaturas Próximos 30d" value={ordered.length} />
                <KpiCard icon={<CreditCard className="size-5" />} title="Total Estimado" value={formatMoney(total)} />
            </div>
            <section className="space-y-3">
                <h2 className="text-xl font-semibold">Próximas Cobranças</h2>
                <div className="rounded-2xl bg-zinc-900/60 border border-zinc-700/50">
                    <ul className="divide-y divide-zinc-800">
                        {ordered.map((s) => (
                            <li key={s.id} className="px-4 py-4 flex items-center justify-between gap-4">
                                <div className="min-w-0">
                                    <div className="text-lg font-semibold truncate">{s.name}</div>
                                    <div className="text-xs text-zinc-400">
                                        {formatDate(s.nextChargeDate)} • {daysUntil(s.nextChargeDate)} dias
                                    </div>
                                </div>
                                <div className="text-lg font-bold">{formatMoney(Number(s.price || 0))}</div>
                            </li>
                        ))}
                        {ordered.length === 0 && <li className="px-4 py-6 text-sm text-zinc-400">Sem cobranças próximas.</li>}
                    </ul>
                </div>
            </section>
        </div>
    )
}

function KpiCard({ icon, title, value }: { icon: React.ReactNode; title: string; value: React.ReactNode }) {
    return (
        <div className="rounded-2xl bg-zinc-900/60 border border-zinc-700/50 p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center">{icon}</div>
            <div>
                <div className="text-sm text-zinc-400">{title}</div>
                <div className="text-2xl font-extrabold">{value}</div>
            </div>
        </div>
    )
}

/* ----------------------------- TAB: ASSINATURAS ----------------------------- */
function TabSubs({
    subs, onAdd, onPaid, onDelete,
}: {
    subs: Subscription[]; onAdd: () => void; onPaid: (s: Subscription) => void; onDelete: (s: Subscription) => void
}) {
    const ordered = [...subs].sort((a, b) => +new Date(a.nextChargeDate) - +new Date(b.nextChargeDate))
    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold">Gerenciar Assinaturas</h2>
                <button className="h-11 px-4 rounded-2xl bg-white text-black font-medium inline-flex items-center gap-2" onClick={onAdd}>
                    <Plus className="size-4" /> Adicionar
                </button>
            </div>
            <div className="rounded-2xl bg-zinc-900/60 border border-zinc-700/50 overflow-hidden">
                <ul className="divide-y divide-zinc-800">
                    {ordered.map((s) => (
                        <li key={s.id} className="px-4 py-4 grid grid-cols-[1fr_auto_auto] gap-4 items-center">
                            <div className="min-w-0">
                                <div className="text-lg font-semibold truncate">{s.name}</div>
                                <div className="text-xs text-zinc-400">
                                    {s.plan || "Individual"} • {formatMoney(Number(s.price || 0))}/mês
                                </div>
                            </div>
                            <div className="text-right">
                                <div className="text-lg font-bold">{formatDate(s.nextChargeDate)}</div>
                                <div className="text-xs text-zinc-400">{daysUntil(s.nextChargeDate)} dias</div>
                            </div>
                            <div className="flex items-center gap-3">
                                <button className="text-green-500" title="Marcar pago" onClick={() => onPaid(s)}>
                                    <CheckCircle2 className="size-5" />
                                </button>
                                <button className="text-red-500" title="Excluir" onClick={() => onDelete(s)}>
                                    <Trash2 className="size-5" />
                                </button>
                            </div>
                        </li>
                    ))}
                    {ordered.length === 0 && <li className="px-4 py-6 text-sm text-zinc-400">Nenhuma assinatura. Clique em “Adicionar”.</li>}
                </ul>
            </div>
        </div>
    )
}

/* ----------------------------- TAB: CONFIG ----------------------------- */
function TabSettings({
    prefs, setPrefsState,
}: {
    prefs: { currency: string; defaultReminderDays: number; notifEnabled: boolean; monthlySummary: boolean } | null
    setPrefsState: (p: any) => void
}) {
    const onChangePrefs = async (patch: any) => {
        await setPrefs(patch)
        setPrefsState(await getPrefs())
    }

    return (
        <div className="space-y-6">
            <section className="space-y-2">
                <h2 className="text-xl font-semibold">Preferências Gerais</h2>
                <p className="text-sm text-zinc-400">
                    {/* Defina como quer ver valores e quando deseja ser lembrado de cada cobrança. */}
                    Defina como e quando deseja ser lembrado de cada cobrança.
                </p>
                <div className="rounded-2xl bg-zinc-900/60 border border-zinc-700/50 p-4 space-y-3">
                    {/* <div>
                        <div className="form-label">Moeda Padrão</div>
                        <select className="form-select"
                            value={prefs?.currency ?? "BRL"}
                            onChange={e => onChangePrefs({ currency: e.target.value })}>
                            <option value="BRL">Real Brasileiro (BRL)</option>
                            <option value="USD">Dólar (USD)</option>
                            <option value="EUR">Euro (EUR)</option>
                        </select>
                    </div> */}
                    <div>
                        <div className="form-label">Lembrete padrão (dias antes)</div>
                        <input type="number" min={0} className="form-input"
                            value={prefs?.defaultReminderDays ?? 3}
                            onChange={e => onChangePrefs({ defaultReminderDays: Number(e.target.value || 0) })} />
                        <p className="text-xs text-zinc-500 mt-1">
                            Usado por padrão ao criar novas assinaturas (você pode ajustar por item no popup).
                        </p>
                    </div>
                </div>
            </section>

            <section className="space-y-2">
                <h2 className="text-xl font-semibold">Notificações</h2>
                <p className="text-sm text-zinc-400">Você receberá alertas no Chrome antes das cobranças.</p>
                <div className="rounded-2xl bg-zinc-900/60 border border-zinc-700/50 p-4 space-y-3 text-sm">
                    <label className="flex items-center gap-3">
                        <input type="checkbox" className="accent-blue-500" checked={!!prefs?.notifEnabled}
                            onChange={e => onChangePrefs({ notifEnabled: e.target.checked })} />
                        Notificações de cobrança
                    </label>
                    {/* <label className="flex items-center gap-3">
                        <input type="checkbox" className="accent-blue-500" checked={!!prefs?.monthlySummary}
                            onChange={e => onChangePrefs({ monthlySummary: e.target.checked })} />
                        Resumo mensal
                    </label> */}
                </div>
            </section>
        </div>
    )
}

/* ----------------------------- HELPERS ----------------------------- */
function formatMoney(v: number, currency = "BRL") {
    try { return new Intl.NumberFormat("pt-BR", { style: "currency", currency }).format(v) }
    catch { return `R$ ${v.toFixed(2)}` }
}
function daysUntil(iso: string) {
    const now = new Date(); now.setHours(0, 0, 0, 0)
    const target = new Date(iso); target.setHours(0, 0, 0, 0)
    return Math.max(0, Math.round((+target - +now) / 86400000))
}
function addInterval(date: Date, cycle: "weekly" | "monthly" | "yearly", count = 1) {
    const d = new Date(date)
    if (cycle === "weekly") d.setDate(d.getDate() + 7 * count)
    if (cycle === "monthly") d.setMonth(d.getMonth() + count)
    if (cycle === "yearly") d.setFullYear(d.getFullYear() + count)
    return d
}
function formatDate(iso: string) {
    return new Date(iso).toLocaleDateString("pt-BR")
}