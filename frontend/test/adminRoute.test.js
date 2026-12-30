import test from "node:test";
import assert from "node:assert/strict";
import { guardAdminRoute } from "../src/admin/adminRoute.js";

const routes = [
    "#admin-dashboard",
    "#admin-projects",
    "#admin-skills",
    "#admin-experience",
    "#admin-messages"
];

for (const route of routes) {
    test(`redirects unauthenticated users from ${route}`, () => {
        const location = { hash: route };
        const storage = {
            getItem: () => null
        };

        assert.equal(
            guardAdminRoute(route, storage, location),
            false
        );
        assert.equal(location.hash, "#admin-login");
    });

    test(`allows a present token through ${route}`, () => {
        const location = { hash: route };
        const storage = {
            getItem: () => "token"
        };

        assert.equal(
            guardAdminRoute(route, storage, location),
            true
        );
        assert.equal(location.hash, route);
    });
}

test("protected legacy dashboard redirects unauthenticated users", () => {
    const location = { hash: "#dashboard" };
    const storage = {
        getItem: () => null
    };

    assert.equal(
        guardAdminRoute("#dashboard", storage, location),
        false
    );
    assert.equal(location.hash, "#admin-login");
});

test("protected legacy dashboard allows a present token", () => {
    const location = { hash: "#dashboard" };
    const storage = {
        getItem: () => "token"
    };

    assert.equal(
        guardAdminRoute("#dashboard", storage, location),
        true
    );
    assert.equal(location.hash, "#dashboard");
});

test("treats whitespace-only tokens as unauthenticated", () => {
    const location = { hash: "#admin-projects" };
    assert.equal(
        guardAdminRoute("#admin-projects", { getItem: () => "  \t " }, location),
        false
    );
    assert.equal(location.hash, "#admin-login");
});

test("does not redirect public routes", () => {
    const location = { hash: "#projects" };
    assert.equal(guardAdminRoute("#projects", { getItem: () => null }, location), true);
    assert.equal(location.hash, "#projects");
});
