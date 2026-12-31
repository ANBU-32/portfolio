import test from "node:test";
import assert from "node:assert/strict";
import {
    classifyRoute,
    createRouteHandler
} from "../src/routes.js";
import { guardAdminRoute } from "../src/admin/adminRoute.js";

test("admin-login and admin-dashboard classify as admin routes", () => {
    assert.deepEqual(classifyRoute("#admin-login"), {
        kind: "admin",
        target: "login",
        legacy: false
    });
    assert.deepEqual(classifyRoute("#admin-dashboard"), {
        kind: "admin",
        target: "dashboard",
        legacy: false
    });
});

test("admin-login is not a protected route and is never redirected away", () => {
    const location = { hash: "#admin-login" };
    const storage = { getItem: () => null };

    assert.equal(guardAdminRoute("#admin-login", storage, location), true);
    assert.equal(location.hash, "#admin-login");

    const authedStorage = { getItem: () => "token" };
    assert.equal(guardAdminRoute("#admin-login", authedStorage, location), true);
    assert.equal(location.hash, "#admin-login");
});

test("route handler renders admin-login without first rendering public content", () => {
    const location = { hash: "#admin-login" };
    const rendered = [];
    const handler = createRouteHandler({
        location,
        storage: { getItem: () => null },
        guardAdminRoute: () => true,
        renderPublicPage: () => rendered.push("public"),
        renderAdmin: target => rendered.push(target)
    });

    handler();
    assert.deepEqual(rendered, ["login"]);
});

test("route handler redirects unauthenticated dashboard to admin-login and does not render admin", () => {
    const location = { hash: "#admin-dashboard" };
    const rendered = [];
    const handler = createRouteHandler({
        location,
        storage: { getItem: () => null },
        guardAdminRoute: (route, storage, loc) => {
            if (route === "#admin-dashboard" && !storage.getItem("token")) {
                loc.hash = "#admin-login";
                return false;
            }
            return true;
        },
        renderPublicPage: () => rendered.push("public"),
        renderAdmin: target => rendered.push(target)
    });

    handler();
    assert.equal(location.hash, "#admin-login");
    assert.deepEqual(rendered, []);
});

test("route handler renders dashboard when token is present", () => {
    const location = { hash: "#admin-dashboard" };
    const rendered = [];
    const handler = createRouteHandler({
        location,
        storage: { getItem: () => "token" },
        guardAdminRoute: () => true,
        renderPublicPage: () => rendered.push("public"),
        renderAdmin: target => rendered.push(target)
    });

    handler();
    assert.deepEqual(rendered, ["dashboard"]);
});

test("public routes still render public after admin transitions", () => {
    const location = { hash: "#admin-dashboard" };
    const rendered = [];
    const handler = createRouteHandler({
        location,
        storage: { getItem: () => null },
        guardAdminRoute: (route, storage, loc) => {
            if (route === "#admin-dashboard" && !storage.getItem("token")) {
                loc.hash = "#admin-login";
                return false;
            }
            return true;
        },
        renderPublicPage: () => rendered.push("public"),
        renderAdmin: target => rendered.push(target)
    });

    handler();
    assert.equal(location.hash, "#admin-login");
    assert.deepEqual(rendered, []);

    location.hash = "#about";
    handler();
    assert.deepEqual(rendered, ["public"]);
});

test("guardAdminRoute protects all protected admin routes and allows login", () => {
    const protectedRoutes = [
        "#admin-dashboard",
        "#admin-projects",
        "#admin-skills",
        "#admin-experience",
        "#admin-messages",
        "#dashboard"
    ];

    for (const route of protectedRoutes) {
        const location = { hash: route };
        assert.equal(
            guardAdminRoute(route, { getItem: () => null }, location),
            false,
            `${route} should redirect unauthenticated users`
        );
        assert.equal(location.hash, "#admin-login", `${route} should set hash to admin-login`);
    }

    const loginLocation = { hash: "#admin-login" };
    assert.equal(
        guardAdminRoute("#admin-login", { getItem: () => null }, loginLocation),
        true,
        "#admin-login should never redirect"
    );
    assert.equal(loginLocation.hash, "#admin-login");
});

test("legacy #login and #dashboard route through admin with correct targets", () => {
    assert.deepEqual(classifyRoute("#login"), {
        kind: "admin",
        target: "login",
        legacy: true
    });
    assert.deepEqual(classifyRoute("#dashboard"), {
        kind: "admin",
        target: "dashboard",
        legacy: true
    });
});

test("all public hash routes remain public (no regression)", () => {
    for (const route of [
        "#home",
        "#about",
        "#skills",
        "#services",
        "#projects",
        "#experience",
        "#contact"
    ]) {
        assert.equal(classifyRoute(route).kind, "public");
    }
});
