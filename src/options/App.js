import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from "react";
import { listSubs, addSub, updateSub, removeSub, getPrefs, setPrefs } from "../shared/storage";
import { sendMsg } from "../shared/messaging";
import { CreditCard, Plus, CheckCircle2, Trash2, Settings, LayoutGrid } from "lucide-react";
/* ----------------------------- APP ROOT ----------------------------- */
export default function OptionsApp() {
    const [tab, setTab] = React.useState("home");
    const [subs, setSubs] = React.useState([]);
    const [prefs, setPrefsState] = React.useState(null);
    React.useEffect(() => { listSubs().then(setSubs); getPrefs().then(setPrefsState); }, []);
    const handleAdd = async () => {
        const name = prompt("Nome da assinatura")?.trim();
        if (!name)
            return;
        const price = Number(prompt("Preço mensal (ex.: 29.9)") || "0");
        const next = new Date();
        next.setDate(next.getDate() + 5);
        const item = await addSub({
            name, price, currency: prefs?.currency || "BRL",
            billingCycle: "monthly", intervalCount: 1,
            nextChargeDate: next.toISOString(),
            reminderDaysBefore: prefs?.defaultReminderDays ?? 3,
            status: "active",
        });
        setSubs(await listSubs());
        await sendMsg({ kind: "SCHEDULE_ALARM", subId: item.id, nextChargeAt: next.getTime(), reminderMsBefore: (item.reminderDaysBefore ?? 3) * 86400000 });
    };
    const markPaid = async (s) => {
        const cur = new Date(s.nextChargeDate);
        const next = addInterval(cur, s.billingCycle ?? "monthly", s.intervalCount ?? 1);
        await updateSub(s.id, { nextChargeDate: next.toISOString() });
        setSubs(await listSubs());
        await sendMsg({ kind: "SCHEDULE_ALARM", subId: s.id, nextChargeAt: next.getTime(), reminderMsBefore: (s.reminderDaysBefore ?? 3) * 86400000 });
    };
    const del = async (s) => {
        await removeSub(s.id);
        setSubs(await listSubs());
        await sendMsg({ kind: "CANCEL_ALARM", subId: s.id });
    };
    return (_jsxs(PageShell, { title: "Painel de Controle", children: [_jsx(Tabs, { tab: tab, setTab: setTab }), tab === "home" && _jsx(TabHome, { subs: subs }), tab === "subs" && _jsx(TabSubs, { subs: subs, onAdd: handleAdd, onPaid: markPaid, onDelete: del }), tab === "settings" && _jsx(TabSettings, { prefs: prefs, setPrefsState: setPrefsState })] }));
}
/* ----------------------------- SHELL ----------------------------- */
function PageShell({ title, right, children }) {
    return (_jsxs("div", { className: "max-w-5xl mx-auto p-6 space-y-6", children: [_jsxs("header", { className: "flex items-center justify-between", children: [_jsx("h1", { className: "text-3xl font-extrabold", children: title }), _jsx("div", { children: right })] }), children] }));
}
function Tabs({ tab, setTab }) {
    const Item = ({ id, label, icon }) => (_jsxs("button", { className: `px-3 h-10 inline-flex items-center gap-2 ${tab === id ? "text-blue-500" : "text-zinc-400"}`, onClick: () => setTab(id), children: [icon, " ", label] }));
    return (_jsxs("div", { className: "border-b border-zinc-800 flex items-center gap-4", children: [_jsx(Item, { id: "home", label: "Geral", icon: _jsx(LayoutGrid, { className: "size-4" }) }), _jsx(Item, { id: "subs", label: "Assinaturas", icon: _jsx(CreditCard, { className: "size-4" }) }), _jsx(Item, { id: "settings", label: "Config", icon: _jsx(Settings, { className: "size-4" }) })] }));
}
/* ----------------------------- TAB: GERAL ----------------------------- */
function TabHome({ subs }) {
    // Assinaturas Ativas
    const active = subs.length;
    // Total Estimado (R$)
    const total = subs.reduce((t, s) => t + (Number(s.price) || 0), 0);
    // Total Estimado em Assinaturas do Mês Atual (R$ próximos 30 dias)
    const totalCurrentMonth = subs.filter(s => daysUntil(s.nextChargeDate) <= 30).reduce((t, s) => t + (Number(s.price) || 0), 0);
    // Próximas Cobranças Recentes
    const ordered = subs.filter(s => daysUntil(s.nextChargeDate) <= 30);
    return (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "grid lg:grid-cols-2 sm:grid-cols-2 grid-cols-1 gap-4", children: [_jsx(KpiCard, { icon: _jsx(CreditCard, { className: "size-5" }), title: "Assinaturas Ativas", value: active }), _jsx(KpiCard, { icon: _jsx(CreditCard, { className: "size-5" }), title: "Total Pr\u00F3ximos 30d", value: formatMoney(totalCurrentMonth) }), _jsx(KpiCard, { icon: _jsx(CreditCard, { className: "size-5" }), title: "Assinaturas Pr\u00F3ximos 30d", value: ordered.length }), _jsx(KpiCard, { icon: _jsx(CreditCard, { className: "size-5" }), title: "Total Estimado", value: formatMoney(total) })] }), _jsxs("section", { className: "space-y-3", children: [_jsx("h2", { className: "text-xl font-semibold", children: "Pr\u00F3ximas Cobran\u00E7as" }), _jsx("div", { className: "rounded-2xl bg-zinc-900/60 border border-zinc-700/50", children: _jsxs("ul", { className: "divide-y divide-zinc-800", children: [ordered.map((s) => (_jsxs("li", { className: "px-4 py-4 flex items-center justify-between gap-4", children: [_jsxs("div", { className: "min-w-0", children: [_jsx("div", { className: "text-lg font-semibold truncate", children: s.name }), _jsxs("div", { className: "text-xs text-zinc-400", children: [formatDate(s.nextChargeDate), " \u2022 ", daysUntil(s.nextChargeDate), " dias"] })] }), _jsx("div", { className: "text-lg font-bold", children: formatMoney(Number(s.price || 0)) })] }, s.id))), ordered.length === 0 && _jsx("li", { className: "px-4 py-6 text-sm text-zinc-400", children: "Sem cobran\u00E7as pr\u00F3ximas." })] }) })] })] }));
}
function KpiCard({ icon, title, value }) {
    return (_jsxs("div", { className: "rounded-2xl bg-zinc-900/60 border border-zinc-700/50 p-4 flex items-center gap-3", children: [_jsx("div", { className: "w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center", children: icon }), _jsxs("div", { children: [_jsx("div", { className: "text-sm text-zinc-400", children: title }), _jsx("div", { className: "text-2xl font-extrabold", children: value })] })] }));
}
/* ----------------------------- TAB: ASSINATURAS ----------------------------- */
function TabSubs({ subs, onAdd, onPaid, onDelete, }) {
    const ordered = [...subs].sort((a, b) => +new Date(a.nextChargeDate) - +new Date(b.nextChargeDate));
    return (_jsxs("div", { className: "space-y-4", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsx("h2", { className: "text-xl font-semibold", children: "Gerenciar Assinaturas" }), _jsxs("button", { className: "h-11 px-4 rounded-2xl bg-white text-black font-medium inline-flex items-center gap-2", onClick: onAdd, children: [_jsx(Plus, { className: "size-4" }), " Adicionar"] })] }), _jsx("div", { className: "rounded-2xl bg-zinc-900/60 border border-zinc-700/50 overflow-hidden", children: _jsxs("ul", { className: "divide-y divide-zinc-800", children: [ordered.map((s) => (_jsxs("li", { className: "px-4 py-4 grid grid-cols-[1fr_auto_auto] gap-4 items-center", children: [_jsxs("div", { className: "min-w-0", children: [_jsx("div", { className: "text-lg font-semibold truncate", children: s.name }), _jsxs("div", { className: "text-xs text-zinc-400", children: [s.plan || "Individual", " \u2022 ", formatMoney(Number(s.price || 0)), "/m\u00EAs"] })] }), _jsxs("div", { className: "text-right", children: [_jsx("div", { className: "text-lg font-bold", children: formatDate(s.nextChargeDate) }), _jsxs("div", { className: "text-xs text-zinc-400", children: [daysUntil(s.nextChargeDate), " dias"] })] }), _jsxs("div", { className: "flex items-center gap-3", children: [_jsx("button", { className: "text-green-500", title: "Marcar pago", onClick: () => onPaid(s), children: _jsx(CheckCircle2, { className: "size-5" }) }), _jsx("button", { className: "text-red-500", title: "Excluir", onClick: () => onDelete(s), children: _jsx(Trash2, { className: "size-5" }) })] })] }, s.id))), ordered.length === 0 && _jsx("li", { className: "px-4 py-6 text-sm text-zinc-400", children: "Nenhuma assinatura. Clique em \u201CAdicionar\u201D." })] }) })] }));
}
/* ----------------------------- TAB: CONFIG ----------------------------- */
function TabSettings({ prefs, setPrefsState, }) {
    const onChangePrefs = async (patch) => {
        await setPrefs(patch);
        setPrefsState(await getPrefs());
    };
    return (_jsxs("div", { className: "space-y-6", children: [_jsxs("section", { className: "space-y-2", children: [_jsx("h2", { className: "text-xl font-semibold", children: "Prefer\u00EAncias Gerais" }), _jsx("p", { className: "text-sm text-zinc-400", children: "Defina como e quando deseja ser lembrado de cada cobran\u00E7a." }), _jsx("div", { className: "rounded-2xl bg-zinc-900/60 border border-zinc-700/50 p-4 space-y-3", children: _jsxs("div", { children: [_jsx("div", { className: "form-label", children: "Lembrete padr\u00E3o (dias antes)" }), _jsx("input", { type: "number", min: 0, className: "form-input", value: prefs?.defaultReminderDays ?? 3, onChange: e => onChangePrefs({ defaultReminderDays: Number(e.target.value || 0) }) }), _jsx("p", { className: "text-xs text-zinc-500 mt-1", children: "Usado por padr\u00E3o ao criar novas assinaturas (voc\u00EA pode ajustar por item no popup)." })] }) })] }), _jsxs("section", { className: "space-y-2", children: [_jsx("h2", { className: "text-xl font-semibold", children: "Notifica\u00E7\u00F5es" }), _jsx("p", { className: "text-sm text-zinc-400", children: "Voc\u00EA receber\u00E1 alertas no Chrome antes das cobran\u00E7as." }), _jsx("div", { className: "rounded-2xl bg-zinc-900/60 border border-zinc-700/50 p-4 space-y-3 text-sm", children: _jsxs("label", { className: "flex items-center gap-3", children: [_jsx("input", { type: "checkbox", className: "accent-blue-500", checked: !!prefs?.notifEnabled, onChange: e => onChangePrefs({ notifEnabled: e.target.checked }) }), "Notifica\u00E7\u00F5es de cobran\u00E7a"] }) })] })] }));
}
/* ----------------------------- HELPERS ----------------------------- */
function formatMoney(v, currency = "BRL") {
    try {
        return new Intl.NumberFormat("pt-BR", { style: "currency", currency }).format(v);
    }
    catch {
        return `R$ ${v.toFixed(2)}`;
    }
}
function daysUntil(iso) {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const target = new Date(iso);
    target.setHours(0, 0, 0, 0);
    return Math.max(0, Math.round((+target - +now) / 86400000));
}
function addInterval(date, cycle, count = 1) {
    const d = new Date(date);
    if (cycle === "weekly")
        d.setDate(d.getDate() + 7 * count);
    if (cycle === "monthly")
        d.setMonth(d.getMonth() + count);
    if (cycle === "yearly")
        d.setFullYear(d.getFullYear() + count);
    return d;
}
function formatDate(iso) {
    return new Date(iso).toLocaleDateString("pt-BR");
}
