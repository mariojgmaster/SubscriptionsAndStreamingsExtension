// src/background/auth.ts
/// <reference types="chrome" />
const CLIENT_ID_WEB = import.meta?.env?.VITE_GOOGLE_WEB_CLIENT_ID || "749304629099-0lmkv92sqbft66lm8s0i1mhj11fvadgj.apps.googleusercontent.com ";
function nonce(n = 16) { const c = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"; let s = ""; for (let i = 0; i < n; i++)
    s += c[Math.floor(Math.random() * c.length)]; return s; }
export async function getGoogleIdToken(interactive = false) {
    const redirectUri = chrome.identity.getRedirectURL();
    const url = new URL("https://accounts.google.com/o/oauth2/v2/auth"); // v2 endpoint
    url.searchParams.set("client_id", CLIENT_ID_WEB);
    url.searchParams.set("response_type", "id_token"); // ID token p/ Firebase
    url.searchParams.set("redirect_uri", redirectUri);
    url.searchParams.set("scope", "openid email profile");
    url.searchParams.set("prompt", interactive ? "consent" : "none");
    url.searchParams.set("nonce", nonce());
    // Debug útil (remova depois)
    console.log("[DEBUG] using WEB CLIENT:", CLIENT_ID_WEB);
    console.log("[DEBUG] redirect:", redirectUri);
    try {
        const respUrl = await chrome.identity.launchWebAuthFlow({ url: url.toString(), interactive });
        if (!respUrl)
            return null;
        const hash = new URL(respUrl).hash.slice(1);
        const params = new URLSearchParams(hash);
        return params.get("id_token");
    }
    catch (e) {
        console.warn("[Auth] launchWebAuthFlow error:", e);
        return null;
    }
}
