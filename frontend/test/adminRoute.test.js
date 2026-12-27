import test from "node:test";
import assert from "node:assert/strict";
import { guardAdminRoute } from "../src/admin/adminRoute.js";

const routes = [
    "#dashboard",
    "#projects",
    "#skills",
    "#experience",
    "#messages"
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
        assert.equal(location.hash, "#login");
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
