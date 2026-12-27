import test from "node:test";
import assert from "node:assert/strict";
import { getProjects } from "../src/api/api.js";

function mockStorage(token) {
    return {
        getItem(key) {
            assert.equal(key, "token");
            return token;
        }
    };
}

function mockFetch(captured) {
    globalThis.fetch = async (url, options) => {
        captured.url = url;
        captured.options = options;
        return {
            ok: true,
            headers: {
                get: () => "application/json"
            },
            json: async () => []
        };
    };
}

test("public API requests omit Authorization for missing tokens", async () => {
    globalThis.localStorage = mockStorage(null);
    const captured = {};
    mockFetch(captured);

    await getProjects();

    assert.equal(captured.options.headers.Authorization, undefined);
});

test("public API requests omit Authorization for null-like tokens", async () => {
    globalThis.localStorage = mockStorage(undefined);
    const captured = {};
    mockFetch(captured);

    await getProjects();

    assert.equal(captured.options.headers.Authorization, undefined);
});

test("public API requests omit Authorization for empty tokens", async () => {
    globalThis.localStorage = mockStorage("   ");
    const captured = {};
    mockFetch(captured);

    await getProjects();

    assert.equal(captured.options.headers.Authorization, undefined);
});

test("authenticated API requests send a trimmed Bearer token", async () => {
    globalThis.localStorage = mockStorage("  valid-token  ");
    const captured = {};
    mockFetch(captured);

    await getProjects();

    assert.equal(
        captured.options.headers.Authorization,
        "Bearer valid-token"
    );
});
