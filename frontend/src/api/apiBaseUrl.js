const DEVELOPMENT_API_BASE_URL = "http://localhost:8080/api";

export function resolveApiBaseUrl(environment = {}) {
    const isProduction = environment.PROD === true || environment.MODE === "production";
    const configuredUrl = environment.VITE_API_BASE_URL;

    if (!isProduction && (configuredUrl === undefined || configuredUrl === null || configuredUrl === "")) {
        return DEVELOPMENT_API_BASE_URL;
    }

    if (typeof configuredUrl !== "string" || configuredUrl.trim() === "") {
        throw new Error("VITE_API_BASE_URL must be configured for production builds.");
    }

    let parsedUrl;
    try {
        parsedUrl = new URL(configuredUrl.trim());
    } catch {
        throw new Error("VITE_API_BASE_URL must be a valid absolute URL.");
    }

    if (!parsedUrl.hostname || parsedUrl.username || parsedUrl.password) {
        throw new Error("VITE_API_BASE_URL must be a valid URL without credentials.");
    }

    if (isProduction) {
        const hostname = parsedUrl.hostname.toLowerCase().replace(/^\[|\]$/g, "");
        const isLocalhost = hostname === "localhost"
            || hostname.endsWith(".localhost")
            || hostname === "::1"
            || /^127\./.test(hostname);

        if (isLocalhost) {
            throw new Error("VITE_API_BASE_URL cannot point to localhost in production.");
        }
        if (parsedUrl.protocol !== "https:") {
            throw new Error("VITE_API_BASE_URL must use HTTPS in production.");
        }
    }

    return configuredUrl.trim().replace(/\/+$/, "");
}
