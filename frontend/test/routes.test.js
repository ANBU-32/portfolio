import test from "node:test";
import assert from "node:assert/strict";
import {
    classifyRoute,
    createRouteHandler
} from "../src/routes.js";

test("public hash routes remain public", () => {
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

test("admin routes are namespaced", () => {
    for (const route of [
        "#admin-login",
        "#admin-dashboard",
        "#admin-projects",
        "#admin-skills",
        "#admin-experience",
        "#admin-messages"
    ]) {
        assert.equal(classifyRoute(route).kind, "admin");
    }
});

test("legacy login and dashboard hashes are admin routes", () => {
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

test("empty hash uses the home route", () => {
    assert.deepEqual(classifyRoute(""), {
        kind: "public",
        target: "home"
    });
});

test("invalid hashes are identified", () => {
    assert.deepEqual(classifyRoute("#hero"), {
        kind: "invalid",
        target: null
    });
});

test("route handler separates public and admin behavior", () => {
    const location = { hash: "#home" };
    const rendered = [];
    const handler = createRouteHandler({
        location,
        storage: { getItem: () => "token" },
        guardAdminRoute: () => true,
        renderPublicPage: () => rendered.push("public"),
        renderAdmin: target => rendered.push(target)
    });

    handler();
    location.hash = "#admin-projects";
    handler();
    location.hash = "#contact";
    handler();

    assert.deepEqual(rendered, ["public", "projects", "public"]);
});

test("initial admin hash renders admin without first rendering public content", () => {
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

test("invalid hash fallback is handled by the route handler", () => {
    const location = { hash: "#hero" };
    const handler = createRouteHandler({
        location,
        storage: { getItem: () => null },
        guardAdminRoute: () => true,
        renderPublicPage: () => {},
        renderAdmin: () => {}
    });

    handler();

    assert.equal(location.hash, "#home");
});

test("hashchange-style back and forward transitions use current hashes", () => {
    const location = { hash: "#home" };
    const rendered = [];
    const handler = createRouteHandler({
        location,
        storage: { getItem: () => "token" },
        guardAdminRoute: () => true,
        renderPublicPage: () => rendered.push("public"),
        renderAdmin: target => rendered.push(target)
    });

    location.hash = "#admin-dashboard";
    handler();
    location.hash = "#home";
    handler();
    location.hash = "#admin-dashboard";
    handler();

    assert.deepEqual(rendered, ["dashboard", "public", "dashboard"]);
});

test("direct public hashes scroll after rendering and later hashes target their sections", () => {
    const location = { hash: "#skills" };
    const events = [];
    const handler = createRouteHandler({
        location,
        storage: { getItem: () => "token" },
        guardAdminRoute: () => true,
        renderPublicPage: () => events.push("render"),
        renderAdmin: () => {},
        scrollPublicTarget: target => events.push(`scroll:${target}`)
    });

    handler();
    location.hash = "#contact";
    handler();

    assert.deepEqual(events, ["render", "scroll:skills", "scroll:contact"]);
});
