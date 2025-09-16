import { jsx as _jsx } from "react/jsx-runtime";
const base = "w-5 h-5 rounded-sm";
export function ProviderIcon({ name }) {
    const n = (name || "").toLowerCase();
    if (n.includes("netflix"))
        return _jsx("div", { style: { borderRadius: "100%" }, className: `${base} bg-[#E50914]` });
    if (n.includes("spotify"))
        return _jsx("div", { style: { borderRadius: "100%" }, className: `${base} bg-[#1DB954]` });
    if (n.includes("youtube"))
        return _jsx("div", { style: { borderRadius: "100%" }, className: `${base} bg-[#FF0033]` });
    if (n.includes("prime") || n.includes("amazon"))
        return _jsx("div", { style: { borderRadius: "100%" }, className: `${base} bg-[#00A8E1]` });
    if (n.includes("disney"))
        return _jsx("div", { style: { borderRadius: "100%" }, className: `${base} bg-[#113CCF]` });
    if (n.includes("hbo") || n.includes("max"))
        return _jsx("div", { style: { borderRadius: "100%" }, className: `${base} bg-[#5A3FDB]` });
    if (n.includes("apple") || n.includes("google"))
        return _jsx("div", { style: { borderRadius: "100%" }, className: `${base} bg-[#A3AAAE]` });
    if (n.includes("crunchy"))
        return _jsx("div", { style: { borderRadius: "100%" }, className: `${base} bg-[#F47521]` });
    return _jsx("div", { style: { borderRadius: "100%" }, className: `${base} bg-zinc-700` }); // genérico
}
