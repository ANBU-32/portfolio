import test from "node:test";
import assert from "node:assert/strict";
import { resolveApiBaseUrl } from "../src/api/apiBaseUrl.js";

test("uses the local API URL when development configuration is missing", () => {
    assert.equal(resolveApiBaseUrl({ MODE: "development" }), "http://localhost:8080/api");
    assert.equal(resolveApiBaseUrl({}), "http://localhost:8080/api");
});

test("uses and normalizes an explicit development API URL", () => {
    assert.equal(
        resolveApiBaseUrl({ MODE: "development", VITE_API_BASE_URL: "http://127.0.0.1:9000/api///" }),
        "http://127.0.0.1:9000/api"
    );
});

test("accepts an HTTPS production API URL and removes trailing slashes", () => {
    assert.equal(
        resolveApiBaseUrl({ PROD: true, VITE_API_BASE_URL: "https://example.invalid/api///" }),
        "https://example.invalid/api"
    );
});

test("rejects a missing, empty, or whitespace production API URL", () => {
    for (const environment of [
        { PROD: true },
        { PROD: true, VITE_API_BASE_URL: "" },
        { PROD: true, VITE_API_BASE_URL: "   " }
    ]) {
        assert.throws(() => resolveApiBaseUrl(environment), /VITE_API_BASE_URL/);
    }
});

test("rejects malformed and relative API URLs", () => {
    for (const url of ["not a URL", "/api", "https://"]) {
        assert.throws(
            () => resolveApiBaseUrl({ PROD: true, VITE_API_BASE_URL: url }),
            /valid absolute URL/
        );
    }
});

test("rejects production localhost, loopback, and non-HTTPS URLs", () => {
    for (const url of [
        "https://localhost/api",
        "https://api.localhost/api",
        "https://127.0.0.1/api",
        "https://[::1]/api",
        "http://api.example.invalid/api"
    ]) {
        assert.throws(
            () => resolveApiBaseUrl({ MODE: "production", VITE_API_BASE_URL: url }),
            /localhost|HTTPS/
        );
    }
});

test("rejects URLs containing embedded credentials", () => {
    assert.throws(
        () => resolveApiBaseUrl({ PROD: true, VITE_API_BASE_URL: "https://user:secret@example.invalid/api" }),
        /without credentials/
    );
});
