export const PUBLIC_ROUTES = new Set([
    "#home",
    "#about",
    "#skills",
    "#services",
    "#projects",
    "#experience",
    "#contact"
]);

export const ADMIN_ROUTES = new Map([
    ["#admin-login", "login"],
    ["#admin-dashboard", "dashboard"],
    ["#admin-projects", "projects"],
    ["#admin-skills", "skills"],
    ["#admin-experience", "experience"],
    ["#admin-messages", "messages"],
    ["#login", "login"],
    ["#dashboard", "dashboard"]
]);

export function classifyRoute(hash) {
    const normalized = hash || "#home";

    if (PUBLIC_ROUTES.has(normalized)) {
        return { kind: "public", target: normalized.slice(1) };
    }

    if (ADMIN_ROUTES.has(normalized)) {
        return {
            kind: "admin",
            target: ADMIN_ROUTES.get(normalized),
            legacy: normalized === "#login" || normalized === "#dashboard"
        };
    }

    return { kind: "invalid", target: null };
}

export function createLatestPageLoader(loaders) {
    let latestRequest = 0;

    return async target => {
        const request = ++latestRequest;
        const load = loaders[target];
        if (!load) {
            return { page: null, isLatest: () => false };
        }

        const page = await load();
        return {
            page,
            isLatest: () => request === latestRequest
        };
    };
}

export function createRouteHandler({
    location,
    storage,
    guardAdminRoute,
    renderPublicPage,
    renderAdmin,
    scrollPublicTarget = () => {}
}) {
    let publicPageActive = false;

    return () => {
        const route = classifyRoute(location.hash);

        if (route.kind === "invalid") {
            location.hash = "#home";
            return;
        }

        if (route.kind === "public") {
            if (!publicPageActive) {
                renderPublicPage();
                publicPageActive = true;
            }
            if (location.hash) {
                scrollPublicTarget(route.target);
            }
            return;
        }

        if (!guardAdminRoute(location.hash, storage, location)) {
            return;
        }

        publicPageActive = false;
        renderAdmin(route.target);
    };
}
