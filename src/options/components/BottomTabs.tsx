// src/options/components/BottomTabs.tsx
import React from "react"

type Tab = "home" | "subs" | "settings"

export function BottomTabs({
    tab,
    setTab,
}: {
    tab: Tab
    setTab: React.Dispatch<React.SetStateAction<Tab>>
}) {
    const Item = ({ keyId, label }: { keyId: Tab; label: string }) => (
        <button
            className={`flex-1 h-12 ${tab === keyId ? "text-blue-600 dark:text-blue-400" : "text-zinc-500"}`}
            onClick={() => setTab(keyId)}
            aria-current={tab === keyId}
        >
            <div className="text-sm">{label}</div>
        </button>
    )

    return (
        <nav className="fixed bottom-0 left-0 right-0 border-t border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-950/80 backdrop-blur">
            <div className="mobile-container flex">
                <Item keyId="home" label="Geral" />
                <Item keyId="subs" label="Assinaturas" />
                <Item keyId="settings" label="Config" />
            </div>
        </nav>
    )
}
