const base = "w-5 h-5 rounded-sm"

export function ProviderIcon({ name }: { name?: string }) {
    const n = (name || "").toLowerCase()
    if (n.includes("netflix")) return <div style={{ borderRadius: "100%" }} className={`${base} bg-[#E50914]`} />
    if (n.includes("spotify")) return <div style={{ borderRadius: "100%" }} className={`${base} bg-[#1DB954]`} />
    if (n.includes("youtube")) return <div style={{ borderRadius: "100%" }} className={`${base} bg-[#FF0033]`} />
    if (n.includes("prime") || n.includes("amazon")) return <div style={{ borderRadius: "100%" }} className={`${base} bg-[#00A8E1]`} />
    if (n.includes("disney")) return <div style={{ borderRadius: "100%" }} className={`${base} bg-[#113CCF]`} />
    if (n.includes("hbo") || n.includes("max")) return <div style={{ borderRadius: "100%" }} className={`${base} bg-[#5A3FDB]`} />
    if (n.includes("apple") || n.includes("google")) return <div style={{ borderRadius: "100%" }} className={`${base} bg-[#A3AAAE]`} />
    if (n.includes("crunchy")) return <div style={{ borderRadius: "100%" }} className={`${base} bg-[#F47521]`} />
    return <div style={{ borderRadius: "100%" }} className={`${base} bg-zinc-700`} />  // genérico
}