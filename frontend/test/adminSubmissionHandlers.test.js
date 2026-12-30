import test from "node:test";
import assert from "node:assert/strict";
import {
    bindExperienceFormSubmission,
    bindProjectFormSubmission,
    bindSkillFormSubmission
} from "../src/admin/submissionHandlers.js";

function createForm() {
    let handler;
    return {
        reportValidity: () => true,
        addEventListener(type, callback) {
            assert.equal(type, "submit");
            handler = callback;
        },
        submit() {
            let prevented = false;
            const pending = handler({ preventDefault() { prevented = true; } });
            return { pending, wasPrevented: () => prevented };
        }
    };
}

function field(value) {
    return { value };
}

function setupFetch() {
    const originalFetch = Object.getOwnPropertyDescriptor(globalThis, "fetch");
    const originalLocalStorage = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
    globalThis.localStorage = { getItem: () => "admin-token" };
    const requests = [];
    let failNext = false;
    let holdNext = false;
    let release;
    globalThis.fetch = async (url, options) => {
        requests.push({ url, options });
        if (holdNext) {
            holdNext = false;
            await new Promise(resolve => { release = resolve; });
        }
        if (failNext) {
            failNext = false;
            return {
                ok: false,
                status: 400,
                headers: { get: () => "application/json" },
                json: async () => ({ message: "Invalid submission" })
            };
        }
        return {
            ok: true,
            headers: { get: () => "application/json" },
            json: async () => ({})
        };
    };
    return {
        requests,
        fail() { failNext = true; },
        hold() { holdNext = true; },
        release() { release(); },
        restore() {
            if (originalFetch) {
                Object.defineProperty(globalThis, "fetch", originalFetch);
            } else {
                delete globalThis.fetch;
            }
            if (originalLocalStorage) {
                Object.defineProperty(globalThis, "localStorage", originalLocalStorage);
            } else {
                delete globalThis.localStorage;
            }
        }
    };
}

function ui() {
    return {
        form: createForm(),
        saveButton: { disabled: false, textContent: "Save" },
        status: { textContent: "" }
    };
}

function requestBody(request) {
    return JSON.parse(request.options.body);
}

test("project submit handler calls create and update endpoints, blocks duplicates and resets its guard", async t => {
    const fetchState = setupFetch();
    t.after(fetchState.restore);
    const view = ui();
    let editingId = null;
    const fields = {
        title: field(" Portfolio "),
        description: field(" A portfolio site "),
        category: field(" Featured "),
        image: field(" /portfolio.png "),
        githubUrl: field(" https://example.com/repo "),
        liveUrl: field(" https://example.com "),
        technologies: field(" JavaScript, CSS "),
        featured: { checked: true }
    };
    bindProjectFormSubmission({
        ...view, fields, getEditingId: () => editingId, onSuccess: async () => {}
    });

    fetchState.hold();
    const first = view.form.submit();
    const duplicate = view.form.submit();
    assert.equal(first.wasPrevented(), true);
    assert.equal(view.saveButton.disabled, true);
    assert.equal(view.saveButton.textContent, "Saving...");
    await duplicate.pending;
    assert.equal(fetchState.requests.length, 1);
    fetchState.release();
    await first.pending;

    assert.equal(fetchState.requests[0].url, "http://localhost:8080/api/projects");
    assert.equal(fetchState.requests[0].options.method, "POST");
    assert.deepEqual(requestBody(fetchState.requests[0]), {
        title: "Portfolio", description: "A portfolio site", category: "Featured",
        image: "/portfolio.png", githubUrl: "https://example.com/repo",
        liveUrl: "https://example.com", technologies: "JavaScript, CSS", featured: true
    });
    assert.equal(view.saveButton.disabled, false);
    assert.equal(view.saveButton.textContent, "Save");

    fetchState.fail();
    await view.form.submit().pending;
    assert.equal(view.status.textContent, "Invalid submission");
    assert.equal(view.saveButton.disabled, false);
    assert.equal(view.saveButton.textContent, "Save");
    await view.form.submit().pending;
    editingId = "project-42";
    await view.form.submit().pending;
    assert.equal(fetchState.requests.length, 4);
    assert.equal(fetchState.requests[3].url, "http://localhost:8080/api/projects/project-42");
    assert.equal(fetchState.requests[3].options.method, "PUT");
    assert.deepEqual(requestBody(fetchState.requests[3]), requestBody(fetchState.requests[0]));
});

test("skill submit handler calls create and update endpoints with numeric proficiency and resets its guard", async t => {
    const fetchState = setupFetch();
    t.after(fetchState.restore);
    const view = ui();
    let editingId = null;
    const fields = {
        name: field(" JavaScript "), category: field(" Frontend "),
        level: field(" Advanced "), proficiency: field("92"), icon: field(" /js.svg ")
    };
    bindSkillFormSubmission({
        ...view, fields, getEditingId: () => editingId, onSuccess: async () => {}
    });

    fetchState.hold();
    const first = view.form.submit();
    const duplicate = view.form.submit();
    assert.equal(view.saveButton.disabled, true);
    assert.equal(view.saveButton.textContent, "Saving...");
    await duplicate.pending;
    assert.equal(fetchState.requests.length, 1);
    fetchState.release();
    await first.pending;

    assert.equal(fetchState.requests[0].url, "http://localhost:8080/api/skills");
    assert.equal(fetchState.requests[0].options.method, "POST");
    assert.deepEqual(requestBody(fetchState.requests[0]), {
        name: "JavaScript", category: "Frontend", level: "Advanced",
        proficiency: 92, icon: "/js.svg"
    });
    assert.equal(typeof requestBody(fetchState.requests[0]).proficiency, "number");

    fetchState.fail();
    await view.form.submit().pending;
    assert.equal(view.status.textContent, "Invalid submission");
    assert.equal(view.saveButton.disabled, false);
    assert.equal(view.saveButton.textContent, "Save");
    await view.form.submit().pending;
    editingId = "skill-42";
    await view.form.submit().pending;
    assert.equal(fetchState.requests.length, 4);
    assert.equal(fetchState.requests[3].url, "http://localhost:8080/api/skills/skill-42");
    assert.equal(fetchState.requests[3].options.method, "PUT");
    assert.deepEqual(requestBody(fetchState.requests[3]), requestBody(fetchState.requests[0]));
});

test("experience submit handler calls create and update endpoints, blocks duplicates and resets its guard", async t => {
    const fetchState = setupFetch();
    t.after(fetchState.restore);
    const view = ui();
    let editingId = null;
    const fields = {
        role: field(" Engineer "), company: field(" Example Inc. "),
        duration: field("2024-present"), location: field(" Chennai "),
        description: field(" Built services "),
        technologies: field(" Java, Spring Boot ")
    };
    bindExperienceFormSubmission({
        ...view, fields, getEditingId: () => editingId, onSuccess: async () => {}
    });

    fetchState.hold();
    const first = view.form.submit();
    const duplicate = view.form.submit();
    assert.equal(view.saveButton.disabled, true);
    assert.equal(view.saveButton.textContent, "Saving...");
    await duplicate.pending;
    assert.equal(fetchState.requests.length, 1);
    fetchState.release();
    await first.pending;

    assert.equal(fetchState.requests[0].url, "http://localhost:8080/api/experience");
    assert.equal(fetchState.requests[0].options.method, "POST");
    assert.deepEqual(requestBody(fetchState.requests[0]), {
        role: "Engineer", company: "Example Inc.", duration: "2024-present",
        location: "Chennai", description: "Built services",
        technologies: "Java, Spring Boot"
    });

    fetchState.fail();
    await view.form.submit().pending;
    assert.equal(view.status.textContent, "Invalid submission");
    assert.equal(view.saveButton.disabled, false);
    assert.equal(view.saveButton.textContent, "Save");
    await view.form.submit().pending;
    editingId = "experience-42";
    await view.form.submit().pending;
    assert.equal(fetchState.requests.length, 4);
    assert.equal(fetchState.requests[3].url, "http://localhost:8080/api/experience/experience-42");
    assert.equal(fetchState.requests[3].options.method, "PUT");
    assert.deepEqual(requestBody(fetchState.requests[3]), requestBody(fetchState.requests[0]));
});
