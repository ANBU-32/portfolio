const PROTECTED_ADMIN_ROUTES = new Set([
    "#admin-dashboard",
    "#admin-projects",
    "#admin-skills",
    "#admin-experience",
    "#admin-messages",
    "#dashboard"
]);

export function hasAdminToken(storage) {
    const token = storage.getItem("token");
    return typeof token === "string" && token.trim().length > 0;
}

export function guardAdminRoute(route, storage, location) {
    if (!PROTECTED_ADMIN_ROUTES.has(route)) {
        return true;
    }

    if (!hasAdminToken(storage)) {
        location.hash = "#admin-login";
        return false;
    }

    return true;
}
