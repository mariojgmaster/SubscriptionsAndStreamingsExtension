import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from "react";
import { Calendar, CreditCard, ExternalLink, ChevronRight, Plus, Pencil, Trash2 } from "lucide-react";
import { listSubs, addSub, updateSub, removeSub } from "../shared/storage";
import { sendMsg } from "../shared/messaging";
import { ProviderIcon } from "../shared/providerIcons";
export default function PopupApp() {
    const [subs, setSubs] = React.useState([]);
    const [open, setOpen] = React.useState(false);
    const [draft, setDraft] = React.useState(null);
    React.useEffect(() => {
        listSubs().then(update);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    function update(all) {
        const ordered = [...all].sort((a, b) => +new Date(a.nextChargeDate) - +new Date(b.nextChargeDate));
        setSubs(ordered);
    }
    // KPIs
    const kpiCount = subs.filter(s => daysUntil(s.nextChargeDate) <= 30).length;
    const kpiTotal30d = subs.filter(s => daysUntil(s.nextChargeDate) <= 30).reduce((t, s) => t + (Number(s.price) || 0), 0);
    // const kpiTotal = subs.slice(0, 10).reduce((t, s) => t + (Number(s.price) || 0), 0)
    // Ações
    const onAdd = () => {
        const date = new Date();
        date.setDate(date.getDate() + 7);
        setDraft({
            name: "", plan: "", price: "0",
            billingCycle: "monthly",
            nextChargeDate: date.toISOString().slice(0, 10),
            reminderDaysBefore: "3",
        });
        setOpen(true);
    };
    const onEdit = (s) => {
        setDraft({
            id: s.id, name: s.name, plan: s.plan, price: String(s.price ?? 0),
            billingCycle: (s.billingCycle ?? "monthly"),
            nextChargeDate: new Date(s.nextChargeDate).toISOString().slice(0, 10),
            reminderDaysBefore: String(s.reminderDaysBefore ?? 3),
        });
        setOpen(true);
    };
    const onDelete = async (s) => {
        if (!confirm(`Excluir ${s.name}?`))
            return;
        await removeSub(s.id);
        update(await listSubs());
        await sendMsg({ kind: "CANCEL_ALARM", subId: s.id });
    };
    const onSave = async () => {
        if (!draft)
            return;
        // validação básica
        if (!draft.name.trim()) {
            alert("Informe o nome da assinatura.");
            return;
        }
        const price = Number(draft.price || 0);
        const reminder = Math.max(0, Number(draft.reminderDaysBefore || 0));
        const next = new Date(draft.nextChargeDate + "T00:00:00");
        if (draft.id) {
            await updateSub(draft.id, {
                name: draft.name.trim(),
                plan: draft.plan?.trim(),
                price,
                billingCycle: draft.billingCycle,
                nextChargeDate: next.toISOString(),
                reminderDaysBefore: reminder,
            });
            await sendMsg({ kind: "SCHEDULE_ALARM", subId: draft.id, nextChargeAt: next.getTime(), reminderMsBefore: reminder * 86400000 });
        }
        else {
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
            });
            await sendMsg({ kind: "SCHEDULE_ALARM", subId: item.id, nextChargeAt: next.getTime(), reminderMsBefore: reminder * 86400000 });
        }
        update(await listSubs());
        setOpen(false);
    };
    const upcoming = subs.slice(0, 10);
    return (_jsxs("div", { className: "w-full h-full p-4 space-y-5 flex flex-col", children: [_jsxs("header", { className: "flex items-center justify-between", children: [_jsx("h1", { className: "text-2xl font-extrabold", children: "Assinaturas" }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsxs("button", { onClick: onAdd, className: "badge", children: [_jsx(Plus, { className: "size-3" }), " Novo"] }), _jsxs("a", { href: "../options/index.html", target: "_blank", rel: "noreferrer", className: "text-sm text-blue-500 inline-flex items-center gap-1", children: ["Painel ", _jsx(ExternalLink, { className: "size-4" })] })] })] }), _jsxs("div", { className: "grid grid-cols-2 gap-4", children: [_jsx(Kpi, { icon: _jsx(Calendar, { className: "size-5" }), title: "Pr\u00F3ximos 30d", value: String(kpiCount) }), _jsx(Kpi, { icon: _jsx(CreditCard, { className: "size-5" }), title: "Total Pr\u00F3ximos 30d", value: formatMoney(kpiTotal30d) })] }), subs.length === 0 && (_jsx(EmptyState, { onAdd: onAdd })), subs.length > 0 && (_jsxs("section", { className: "rounded-2xl bg-zinc-900/60 border border-zinc-700/50 overflow-hidden", children: [_jsx("div", { className: "px-4 py-2 text-sm text-zinc-400", children: "Pr\u00F3ximas cobran\u00E7as" }), _jsx("ul", { className: "divide-y divide-zinc-800 max-h-[360px] overflow-auto", children: upcoming.map((s) => (_jsxs("li", { className: "px-4 py-3 flex items-center gap-3", children: [_jsx(ProviderIcon, { name: s.name }), _jsxs("div", { className: "min-w-0 flex-1", children: [_jsx("div", { className: "text-base font-semibold truncate", children: s.name }), _jsxs("div", { className: "text-xs text-zinc-400", children: [formatDate(s.nextChargeDate), " \u2022 ", daysUntil(s.nextChargeDate), " dias"] })] }), _jsx("div", { className: "text-base font-bold", children: formatMoney(Number(s.price || 0)) }), _jsx("button", { title: "Editar", onClick: () => onEdit(s), className: "text-zinc-400 hover:text-white", children: _jsx(Pencil, { className: "size-4" }) }), _jsx("button", { title: "Excluir", onClick: () => onDelete(s), className: "text-red-500", children: _jsx(Trash2, { className: "size-4" }) }), _jsx(ChevronRight, { className: "size-4 text-zinc-500" })] }, s.id))) })] })), open && draft && (_jsx("div", { className: "modal-backdrop", onClick: () => setOpen(false), children: _jsxs("div", { className: "modal-card", onClick: (e) => e.stopPropagation(), children: [_jsx("h3", { className: "text-lg font-semibold", children: draft.id ? "Editar assinatura" : "Nova assinatura" }), _jsxs("div", { className: "form-row", children: [_jsx("label", { className: "form-label", children: "Nome do servi\u00E7o" }), _jsx("input", { className: "form-input", placeholder: "Netflix, Spotify...", autoFocus: true, value: draft.name, onChange: e => setDraft({ ...draft, name: e.target.value }) })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3", children: [_jsxs("div", { className: "form-row", children: [_jsx("label", { className: "form-label", children: "Pre\u00E7o" }), _jsx("input", { className: "form-input", type: "number", min: "0", step: "0.01", placeholder: "0,00", value: draft.price, onChange: e => setDraft({ ...draft, price: e.target.value }) })] }), _jsxs("div", { className: "form-row", children: [_jsx("label", { className: "form-label", children: "Ciclo" }), _jsxs("select", { className: "form-select", value: draft.billingCycle, onChange: e => setDraft({ ...draft, billingCycle: e.target.value }), children: [_jsx("option", { value: "weekly", children: "Semanal" }), _jsx("option", { value: "monthly", children: "Mensal" }), _jsx("option", { value: "yearly", children: "Anual" })] })] })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3", children: [_jsxs("div", { className: "form-row", children: [_jsx("label", { className: "form-label", children: "Pr\u00F3xima cobran\u00E7a" }), _jsx("input", { className: "form-input", type: "date", value: draft.nextChargeDate, onChange: e => setDraft({ ...draft, nextChargeDate: e.target.value }) })] }), _jsxs("div", { className: "form-row", children: [_jsx("label", { className: "form-label", children: "Lembrar (dias antes)" }), _jsx("input", { className: "form-input", type: "number", min: "0", value: draft.reminderDaysBefore, onChange: e => setDraft({ ...draft, reminderDaysBefore: e.target.value }) })] })] }), _jsxs("div", { className: "flex items-center justify-end gap-2 pt-1", children: [_jsx("button", { className: "btn-secondary", onClick: () => setOpen(false), children: "Cancelar" }), _jsx("button", { className: "btn-primary", onClick: onSave, children: draft.id ? "Salvar" : "Adicionar" })] })] }) }))] }));
}
function EmptyState({ onAdd }) {
    return (_jsxs("div", { className: "rounded-2xl border border-dashed border-zinc-700/60 p-6 text-center space-y-3", children: [_jsx("p", { className: "text-zinc-300 text-sm", children: "Voc\u00EA ainda n\u00E3o adicionou nenhuma assinatura. Clique abaixo para come\u00E7ar." }), _jsxs("button", { className: "btn-primary", onClick: onAdd, children: [_jsx(Plus, { className: "size-4 mr-2" }), "Adicionar assinatura"] })] }));
}
function Kpi({ icon, title, value }) {
    return (_jsxs("div", { className: "rounded-2xl bg-zinc-900/60 border border-zinc-700/50 p-4 flex items-center gap-3", children: [_jsx("div", { className: "w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center", children: icon }), _jsxs("div", { children: [_jsx("div", { className: "text-xs text-zinc-400", children: title }), _jsx("div", { className: "text-2xl font-extrabold", children: value })] })] }));
}
function formatMoney(v, currency = "BRL") {
    try {
        return new Intl.NumberFormat("pt-BR", { style: "currency", currency }).format(v);
    }
    catch {
        return `R$ ${v.toFixed(2)}`;
    }
}
function formatDate(iso) { return new Date(iso).toLocaleDateString("pt-BR"); }
function daysUntil(iso) {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const target = new Date(iso);
    target.setHours(0, 0, 0, 0);
    return Math.max(0, Math.round((+target - +now) / 86400000));
}
