import React from "react"
import { Calendar, CreditCard, ExternalLink, ChevronRight, Plus, Pencil, Trash2 } from "lucide-react"
import { listSubs, addSub, updateSub, removeSub, Subscription } from "../shared/storage"
import { sendMsg } from "../shared/messaging"
import { ProviderIcon } from "../shared/providerIcons"

type Draft = {
    id?: string
    name: string
    price: string
    billingCycle: "weekly" | "monthly" | "yearly"
    nextChargeDate: string
    reminderDaysBefore: string
    plan?: string
}

export default function PopupApp() {
    const [subs, setSubs] = React.useState<Subscription[]>([])
    const [open, setOpen] = React.useState(false)
    const [draft, setDraft] = React.useState<Draft | null>(null)

    React.useEffect(() => {
        listSubs().then(update)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    function update(all: Subscription[]) {
        const ordered = [...all].sort((a, b) => +new Date(a.nextChargeDate) - +new Date(b.nextChargeDate))
        setSubs(ordered)
    }

    // KPIs
    const kpiCount = subs.filter(s => daysUntil(s.nextChargeDate) <= 30).length
    const kpiTotal30d = subs.filter(s => daysUntil(s.nextChargeDate) <= 30).reduce((t, s) => t + (Number(s.price) || 0), 0)
    // const kpiTotal = subs.slice(0, 10).reduce((t, s) => t + (Number(s.price) || 0), 0)

    // Ações
    const onAdd = () => {
        const date = new Date(); date.setDate(date.getDate() + 7)
        setDraft({
            name: "", plan: "", price: "0",
            billingCycle: "monthly",
            nextChargeDate: date.toISOString().slice(0, 10),
            reminderDaysBefore: "3",
        })
        setOpen(true)
    }

    const onEdit = (s: Subscription) => {
        setDraft({
            id: s.id, name: s.name, plan: s.plan, price: String(s.price ?? 0),
            billingCycle: (s.billingCycle ?? "monthly"),
            nextChargeDate: new Date(s.nextChargeDate).toISOString().slice(0, 10),
            reminderDaysBefore: String(s.reminderDaysBefore ?? 3),
        })
        setOpen(true)
    }

    const onDelete = async (s: Subscription) => {
        if (!confirm(`Excluir ${s.name}?`)) return
        await removeSub(s.id)
        update(await listSubs())
        await sendMsg({ kind: "CANCEL_ALARM", subId: s.id })
    }

    const onSave = async () => {
        if (!draft) return
        // validação básica
        if (!draft.name.trim()) { alert("Informe o nome da assinatura."); return }
        const price = Number(draft.price || 0)
        const reminder = Math.max(0, Number(draft.reminderDaysBefore || 0))
        const next = new Date(draft.nextChargeDate + "T00:00:00")

        if (draft.id) {
            await updateSub(draft.id, {
                name: draft.name.trim(),
                plan: draft.plan?.trim(),
                price,
                billingCycle: draft.billingCycle,
                nextChargeDate: next.toISOString(),
                reminderDaysBefore: reminder,
            })
            await sendMsg({ kind: "SCHEDULE_ALARM", subId: draft.id, nextChargeAt: next.getTime(), reminderMsBefore: reminder * 86400000 })
        } else {
            const item = await addSub({
                name: draft.name.trim(),
                plan: draft.plan?.trim(),
                price,
                currency: "BRL",
                billingCycle: draft.billingCycle,
                intervalCount: 1,
                nextChargeDate: next.toISOString(),
                reminderDaysBefore: reminder,
                status: "active",
            })
            await sendMsg({ kind: "SCHEDULE_ALARM", subId: item.id, nextChargeAt: next.getTime(), reminderMsBefore: reminder * 86400000 })
        }
        update(await listSubs())
        setOpen(false)
    }

    const upcoming = subs.slice(0, 10)

    return (
        <div className="w-full h-full p-4 space-y-5 flex flex-col">
            {/* Header */}
            <header className="flex items-center justify-between">
                <h1 className="text-2xl font-extrabold">Assinaturas</h1>
                <div className="flex items-center gap-2">
                    <button onClick={onAdd} className="badge"><Plus className="size-3" /> Novo</button>
                    <a
                        href="../options/index.html" target="_blank" rel="noreferrer"
                        className="text-sm text-blue-500 inline-flex items-center gap-1"
                    >
                        Painel <ExternalLink className="size-4" />
                    </a>
                </div>
            </header>

            {/* KPIs */}
            <div className="grid grid-cols-2 gap-4">
                <Kpi icon={<Calendar className="size-5" />} title="Próximos 30d" value={String(kpiCount)} />
                <Kpi icon={<CreditCard className="size-5" />} title="Total Próximos 30d" value={formatMoney(kpiTotal30d)} />
                {/* <Kpi icon={<CreditCard className="size-5" />} title="Total estimado" value={formatMoney(kpiTotal)} /> */}
            </div>

            {/* Empty state */}
            {subs.length === 0 && (
                <EmptyState onAdd={onAdd} />
            )}

            {/* Lista */}
            {subs.length > 0 && (
                <section className="rounded-2xl bg-zinc-900/60 border border-zinc-700/50 overflow-hidden">
                    <div className="px-4 py-2 text-sm text-zinc-400">Próximas cobranças</div>
                    <ul className="divide-y divide-zinc-800 max-h-[360px] overflow-auto">
                        {upcoming.map((s) => (
                            <li key={s.id} className="px-4 py-3 flex items-center gap-3">
                                <ProviderIcon name={s.name} />
                                <div className="min-w-0 flex-1">
                                    <div className="text-base font-semibold truncate">{s.name}</div>
                                    <div className="text-xs text-zinc-400">
                                        {formatDate(s.nextChargeDate)} • {daysUntil(s.nextChargeDate)} dias
                                    </div>
                                </div>

                                <div className="text-base font-bold">{formatMoney(Number(s.price || 0))}</div>

                                <button title="Editar" onClick={() => onEdit(s)} className="text-zinc-400 hover:text-white">
                                    <Pencil className="size-4" />
                                </button>
                                <button title="Excluir" onClick={() => onDelete(s)} className="text-red-500">
                                    <Trash2 className="size-4" />
                                </button>
                                <ChevronRight className="size-4 text-zinc-500" />
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            {/* Modal */}
            {open && draft && (
                <div className="modal-backdrop" onClick={() => setOpen(false)}>
                    <div className="modal-card" onClick={(e) => e.stopPropagation()}>
                        <h3 className="text-lg font-semibold">{draft.id ? "Editar assinatura" : "Nova assinatura"}</h3>

                        <div className="form-row">
                            <label className="form-label">Nome do serviço</label>
                            <input className="form-input" placeholder="Netflix, Spotify..." autoFocus
                                value={draft.name} onChange={e => setDraft({ ...draft!, name: e.target.value })} />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div className="form-row">
                                <label className="form-label">Preço</label>
                                <input className="form-input" type="number" min="0" step="0.01" placeholder="0,00"
                                    value={draft.price} onChange={e => setDraft({ ...draft!, price: e.target.value })} />
                            </div>
                            <div className="form-row">
                                <label className="form-label">Ciclo</label>
                                <select className="form-select" value={draft.billingCycle}
                                    onChange={e => setDraft({ ...draft!, billingCycle: e.target.value as any })}>
                                    <option value="weekly">Semanal</option>
                                    <option value="monthly">Mensal</option>
                                    <option value="yearly">Anual</option>
                                </select>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div className="form-row">
                                <label className="form-label">Próxima cobrança</label>
                                <input className="form-input" type="date"
                                    value={draft.nextChargeDate} onChange={e => setDraft({ ...draft!, nextChargeDate: e.target.value })} />
                            </div>
                            <div className="form-row">
                                <label className="form-label">Lembrar (dias antes)</label>
                                <input className="form-input" type="number" min="0"
                                    value={draft.reminderDaysBefore} onChange={e => setDraft({ ...draft!, reminderDaysBefore: e.target.value })} />
                            </div>
                        </div>

                        <div className="flex items-center justify-end gap-2 pt-1">
                            <button className="btn-secondary" onClick={() => setOpen(false)}>Cancelar</button>
                            <button className="btn-primary" onClick={onSave}>{draft.id ? "Salvar" : "Adicionar"}</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

function EmptyState({ onAdd }: { onAdd: () => void }) {
    return (
        <div className="rounded-2xl border border-dashed border-zinc-700/60 p-6 text-center space-y-3">
            <p className="text-zinc-300 text-sm">
                Você ainda não adicionou nenhuma assinatura. Clique abaixo para começar.
            </p>
            <button className="btn-primary" onClick={onAdd}><Plus className="size-4 mr-2" />Adicionar assinatura</button>
        </div>
    )
}

function Kpi({ icon, title, value }: { icon: React.ReactNode; title: string; value: string }) {
    return (
        <div className="rounded-2xl bg-zinc-900/60 border border-zinc-700/50 p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center">{icon}</div>
            <div>
                <div className="text-xs text-zinc-400">{title}</div>
                <div className="text-2xl font-extrabold">{value}</div>
            </div>
        </div>
    )
}

function formatMoney(v: number, currency = "BRL") {
    try { return new Intl.NumberFormat("pt-BR", { style: "currency", currency }).format(v) }
    catch { return `R$ ${v.toFixed(2)}` }
}
function formatDate(iso: string) { return new Date(iso).toLocaleDateString("pt-BR") }
function daysUntil(iso: string) {
    const now = new Date(); now.setHours(0, 0, 0, 0)
    const target = new Date(iso); target.setHours(0, 0, 0, 0)
    return Math.max(0, Math.round((+target - +now) / 86400000))
}