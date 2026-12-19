export function escapeHtml(value = "") {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

export function safeExternalUrl(value) {
    try {
        const url = new URL(String(value));
        return url.protocol === "https:" ? url.href : "";
    } catch {
        return "";
    }
}

export function safeImageUrl(value) {
    const url = String(value || "").trim();
    if (url.startsWith("/") && !url.startsWith("//")) {
        return url;
    }
    return safeExternalUrl(url);
}
