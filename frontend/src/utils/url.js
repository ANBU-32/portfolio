export function safeImageUrl(value) {
    if (typeof value !== "string") {
        return null;
    }

    const url = value.trim();

    if (!url || url.startsWith("#")) {
        return null;
    }

    if (url.startsWith("/")) {
        return url;
    }

    try {
        const parsed = new URL(url);
        return parsed.protocol === "http:" || parsed.protocol === "https:"
            ? url
            : null;
    } catch {
        return null;
    }
}

export function safeExternalUrl(value) {
    if (typeof value !== "string") {
        return null;
    }

    const url = value.trim();

    if (!url) {
        return null;
    }

    try {
        const parsed = new URL(url);
        return parsed.protocol === "http:" || parsed.protocol === "https:"
            ? url
            : null;
    } catch {
        return null;
    }
}
