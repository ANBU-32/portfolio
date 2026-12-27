const ADMIN_ROUTES = new Set([
    "#dashboard",
    "#projects",
    "#skills",
    "#experience",
    "#messages"
]);

export function hasAdminToken(storage) {
    const token = storage.getItem("token");
    return typeof token === "string" && token.trim().length > 0;
}

export function guardAdminRoute(route, storage, location) {
    if (!ADMIN_ROUTES.has(route)) {
        return true;
    }

    if (!hasAdminToken(storage)) {
        location.hash = "#login";
        return false;
    }

    return true;
}
