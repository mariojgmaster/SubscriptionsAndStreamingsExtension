import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export function BottomTabs({ tab, setTab, }) {
    const Item = ({ keyId, label }) => (_jsx("button", { className: `flex-1 h-12 ${tab === keyId ? "text-blue-600 dark:text-blue-400" : "text-zinc-500"}`, onClick: () => setTab(keyId), "aria-current": tab === keyId, children: _jsx("div", { className: "text-sm", children: label }) }));
    return (_jsx("nav", { className: "fixed bottom-0 left-0 right-0 border-t border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-950/80 backdrop-blur", children: _jsxs("div", { className: "mobile-container flex", children: [_jsx(Item, { keyId: "home", label: "Geral" }), _jsx(Item, { keyId: "subs", label: "Assinaturas" }), _jsx(Item, { keyId: "settings", label: "Config" })] }) }));
}
