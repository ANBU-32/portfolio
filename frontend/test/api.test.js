import test from "node:test";
import assert from "node:assert/strict";
import {
    getProjects,
    addProject,
    updateProject,
    deleteProject,
    addSkill,
    updateSkill,
    deleteSkill,
    addExperience,
    updateExperience,
    deleteExperience,
    sendMessage,
    deleteMessage,
    getApiErrorMessage
} from "../src/api/api.js";

function mockStorage(token) {
    return {
        getItem(key) {
            assert.equal(key, "token");
            return token;
        }
    };
}

function setGlobal(t, name, value) {
    const descriptor = Object.getOwnPropertyDescriptor(globalThis, name);
    Object.defineProperty(globalThis, name, {
        configurable: true,
        writable: true,
        value
    });
    t.after(() => {
        if (descriptor) Object.defineProperty(globalThis, name, descriptor);
        else delete globalThis[name];
    });
}

function mockFetch(t, captured) {
    setGlobal(t, "fetch", async (url, options) => {
        captured.url = url;
        captured.options = options;
        return {
            ok: true,
            headers: {
                get: () => "application/json"
            },
            json: async () => []
        };
    });
}

test("public API requests omit Authorization for missing tokens", async t => {
    setGlobal(t, "localStorage", mockStorage(null));
    const captured = {};
    mockFetch(t, captured);

    await getProjects();

    assert.equal(captured.options.headers.Authorization, undefined);
});

test("public API requests omit Authorization for null-like tokens", async t => {
    setGlobal(t, "localStorage", mockStorage(undefined));
    const captured = {};
    mockFetch(t, captured);

    await getProjects();

    assert.equal(captured.options.headers.Authorization, undefined);
});

test("public API requests omit Authorization for empty tokens", async t => {
    setGlobal(t, "localStorage", mockStorage("   "));
    const captured = {};
    mockFetch(t, captured);

    await getProjects();

    assert.equal(captured.options.headers.Authorization, undefined);
});

test("authenticated API requests send a trimmed Bearer token", async t => {
    setGlobal(t, "localStorage", mockStorage("  valid-token  "));
    const captured = {};
    mockFetch(t, captured);

    await getProjects();

    assert.equal(
        captured.options.headers.Authorization,
        "Bearer valid-token"
    );
});

test("project CRUD requests send expected endpoints and payloads", async t => {
    setGlobal(t, "localStorage", mockStorage("token"));
    const requests = [];
    setGlobal(t, "fetch", async (url, options) => {
        requests.push({ url, options });
        return {
            ok: true,
            headers: { get: () => "application/json" },
            json: async () => ({})
        };
    });

    const project = {
        title: "Portfolio",
        description: "A portfolio",
        category: "Featured Project",
        image: "/portfolio.png",
        githubUrl: "https://example.com/github",
        liveUrl: "https://example.com/live",
        technologies: "JavaScript",
        featured: true
    };

    await addProject(project);
    await updateProject("project-1", project);
    await deleteProject("project-1");

    assert.equal(requests[0].url, "http://localhost:8080/api/projects");
    assert.equal(requests[0].options.method, "POST");
    assert.deepEqual(JSON.parse(requests[0].options.body), project);
    assert.equal(
        requests[1].url,
        "http://localhost:8080/api/projects/project-1"
    );
    assert.equal(requests[1].options.method, "PUT");
    assert.deepEqual(JSON.parse(requests[1].options.body), project);
    assert.equal(requests[2].options.method, "DELETE");
});

test("skill CRUD requests submit numeric proficiency", async t => {
    setGlobal(t, "localStorage", mockStorage("token"));
    const requests = [];
    setGlobal(t, "fetch", async (url, options) => {
        requests.push({ url, options });
        return {
            ok: true,
            headers: { get: () => "application/json" },
            json: async () => ({})
        };
    });

    const skill = {
        name: "JavaScript",
        category: "Frontend",
        level: "Advanced",
        proficiency: 90,
        icon: "/javascript.svg"
    };

    await addSkill(skill);
    await updateSkill("skill-1", skill);
    await deleteSkill("skill-1");

    assert.deepEqual(JSON.parse(requests[0].options.body), skill);
    assert.equal(requests[0].options.method, "POST");
    assert.equal(requests[1].options.method, "PUT");
    assert.equal(requests[2].options.method, "DELETE");
    assert.equal(
        requests[1].url,
        "http://localhost:8080/api/skills/skill-1"
    );
});

test("experience CRUD requests send expected payload", async t => {
    setGlobal(t, "localStorage", mockStorage("token"));
    const requests = [];
    setGlobal(t, "fetch", async (url, options) => {
        requests.push({ url, options });
        return {
            ok: true,
            headers: { get: () => "application/json" },
            json: async () => ({})
        };
    });

    const experience = {
        role: "Developer",
        company: "Example",
        duration: "2025-present",
        location: "Chennai",
        description: "Built applications",
        technologies: "JavaScript, Spring Boot"
    };

    await addExperience(experience);
    await updateExperience("experience-1", experience);
    await deleteExperience("experience-1");

    assert.deepEqual(JSON.parse(requests[0].options.body), experience);
    assert.equal(requests[0].options.method, "POST");
    assert.equal(requests[1].options.method, "PUT");
    assert.equal(requests[2].options.method, "DELETE");
    assert.equal(
        requests[1].url,
        "http://localhost:8080/api/experience/experience-1"
    );
});

test("contact API posts the submitted message to the contact endpoint", async t => {
    setGlobal(t, "localStorage", mockStorage(null));
    const requests = [];
    setGlobal(t, "fetch", async (url, options) => {
        requests.push({ url, options });
        return {
            ok: true,
            headers: { get: () => "application/json" },
            json: async () => ({ id: "message-1" })
        };
    });

    const message = {
        name: "Ada",
        email: "ada@example.com",
        subject: "Hello",
        message: "A message"
    };
    await sendMessage(message);

    assert.equal(requests[0].url, "http://localhost:8080/api/contact");
    assert.equal(requests[0].options.method, "POST");
    assert.deepEqual(JSON.parse(requests[0].options.body), message);
    assert.equal(requests[0].options.headers.Authorization, undefined);
});

test("API errors preserve status and server message", async t => {
    setGlobal(t, "localStorage", mockStorage(null));
    setGlobal(t, "fetch", async () => ({
        ok: false,
        status: 400,
        headers: { get: () => "application/json" },
        json: async () => ({ message: "Invalid project" })
    }));

    await assert.rejects(
        addProject({ title: "" }),
        error => error.status === 400 &&
            error.message === "Invalid project"
    );
});

test("API errors handle text bodies and map common statuses to safe messages", async t => {
    setGlobal(t, "localStorage", mockStorage(null));
    setGlobal(t, "fetch", async () => ({
        ok: false,
        status: 503,
        headers: { get: () => "text/plain" },
        text: async () => "upstream database details"
    }));

    await assert.rejects(
        getProjects(),
        error => error.status === 503 && error.message === "upstream database details"
    );
    assert.equal(
        getApiErrorMessage({ status: 503, message: "internal detail" }, "fallback"),
        "The server is unavailable. Please try again."
    );
    assert.equal(getApiErrorMessage({ status: 401 }, "fallback"), "Your session has expired. Please log in again.");
    assert.equal(getApiErrorMessage({ status: 403 }, "fallback"), "You do not have permission to perform this action.");
    assert.equal(getApiErrorMessage({ status: 404 }, "fallback"), "The requested resource was not found.");
    assert.equal(getApiErrorMessage({ status: 429 }, "fallback"), "Too many requests. Please wait and try again.");
});

test("network failures reject without being rewritten as HTTP errors", async t => {
    setGlobal(t, "localStorage", mockStorage(null));
    const networkError = new TypeError("Failed to fetch");
    setGlobal(t, "fetch", async () => { throw networkError; });

    await assert.rejects(getProjects(), error => error === networkError);
});

test("empty successful text responses are accepted", async t => {
    setGlobal(t, "localStorage", mockStorage(null));
    setGlobal(t, "fetch", async () => ({
        ok: true,
        status: 204,
        headers: { get: () => "text/plain" },
        text: async () => ""
    }));

    await assert.doesNotReject(deleteProject("project-1"));
});

test("contact message delete sends DELETE to contact endpoint with auth token", async t => {
    setGlobal(t, "localStorage", mockStorage("admin-token"));
    const requests = [];
    setGlobal(t, "fetch", async (url, options) => {
        requests.push({ url, options });
        return {
            ok: true,
            headers: { get: () => "application/json" },
            json: async () => ({})
        };
    });

    await deleteMessage("message-1");

    assert.equal(requests[0].url, "http://localhost:8080/api/contact/message-1");
    assert.equal(requests[0].options.method, "DELETE");
    assert.equal(
        requests[0].options.headers.Authorization,
        "Bearer admin-token"
    );
});
