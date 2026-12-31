import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { bindContactFormSubmission, normalizeContactName } from "../src/data/contact.js";

function createForm(valid = true) {
    let submitHandler;
    return {
        reportValidity: () => valid,
        resetCount: 0,
        reset() { this.resetCount += 1; },
        addEventListener(type, handler) {
            assert.equal(type, "submit");
            submitHandler = handler;
        },
        submit() {
            let prevented = false;
            const pending = submitHandler({
                preventDefault() { prevented = true; }
            });
            return { pending, wasPrevented: () => prevented };
        }
    };
}

function createUi() {
    const classes = [];
    return {
        form: createForm(),
        status: {
            textContent: "",
            className: "",
            classList: { add: name => classes.push(name) },
            classes
        },
        button: { disabled: false },
        buttonText: { textContent: "Send Message" }
    };
}

const contactData = {
    name: " Ada Lovelace ",
    email: "ada@example.com",
    subject: "Hello",
    message: "A message"
};

test("contact submit handler sends form data, shows loading and success", async () => {
    const ui = createUi();
    const calls = [];
    bindContactFormSubmission({
        ...ui,
        formDataFactory: () => Object.entries(contactData),
        sendMessageFn: async data => calls.push(data)
    });

    const submission = ui.form.submit();
    assert.equal(submission.wasPrevented(), true);
    assert.equal(ui.button.disabled, true);
    assert.equal(ui.buttonText.textContent, "Sending...");
    await submission.pending;

    assert.deepEqual(calls, [{ ...contactData, name: "Ada Lovelace" }]);
    assert.equal(ui.form.resetCount, 1);
    assert.equal(ui.status.textContent, "Your message has been sent successfully.");
    assert.deepEqual(ui.status.classes, ["contact-status--success"]);
    assert.equal(ui.button.disabled, false);
    assert.equal(ui.buttonText.textContent, "Send Message");
});

test("contact submit handler suppresses duplicate submits and restores after failure", async () => {
    const ui = createUi();
    let calls = 0;
    let fail = true;
    let release;
    let hold = new Promise(resolve => { release = resolve; });
    bindContactFormSubmission({
        ...ui,
        formDataFactory: () => Object.entries(contactData),
        sendMessageFn: async () => {
            calls += 1;
            if (fail) {
                await hold;
                throw Object.assign(new Error("Please check the submitted fields."), { status: 400 });
            }
        }
    });

    const first = ui.form.submit();
    const duplicate = ui.form.submit();
    await duplicate.pending;
    assert.equal(calls, 1);
    release();
    await first.pending;

    assert.equal(ui.status.textContent, "Please check the submitted fields.");
    assert.deepEqual(ui.status.classes, ["contact-status--error"]);
    assert.equal(ui.form.resetCount, 0);
    assert.equal(ui.button.disabled, false);
    assert.equal(ui.buttonText.textContent, "Send Message");

    fail = false;
    hold = Promise.resolve();
    await ui.form.submit().pending;
    assert.equal(calls, 2);
    assert.equal(ui.form.resetCount, 1);
});

test("contact submit handler skips invalid forms", async () => {
    const ui = createUi();
    ui.form = createForm(false);
    let calls = 0;
    bindContactFormSubmission({
        ...ui,
        formDataFactory: () => [],
        sendMessageFn: async () => { calls += 1; }
    });

    await ui.form.submit().pending;
    assert.equal(calls, 0);
});

test("contact submit handler requires and submits a Turnstile token when configured", async () => {
    const ui = createUi();
    let calls = [];
    bindContactFormSubmission({
        ...ui,
        formDataFactory: () => Object.entries(contactData),
        getTurnstileToken: () => "turnstile-response",
        sendMessageFn: async data => calls.push(data)
    });

    await ui.form.submit().pending;
    assert.equal(calls[0].turnstileToken, "turnstile-response");

    const incomplete = createUi();
    calls = [];
    bindContactFormSubmission({
        ...incomplete,
        formDataFactory: () => Object.entries(contactData),
        getTurnstileToken: () => false,
        sendMessageFn: async data => calls.push(data)
    });

    await incomplete.form.submit().pending;
    assert.equal(calls.length, 0);
    assert.equal(incomplete.status.textContent, "Please complete the spam verification.");
    assert.deepEqual(incomplete.status.classes, ["contact-status--error"]);
});

test("contact form labels float above inputs and never overlap placeholders", async () => {
    const css = await readFile(new URL("../src/styles/contact.css", import.meta.url), "utf8");

    const labelRule = css.match(/\.input-group label\s*\{([^}]*)\}/)?.[1] || "";

    assert.match(labelRule, /top:\s*-10px/);
    assert.match(labelRule, /left:\s*14px/);
    assert.match(labelRule, /padding:\s*0\s*8px/);
    assert.match(labelRule, /background:\s*#0b0b14/);
    assert.match(labelRule, /font-size:\s*12px/);
    assert.doesNotMatch(labelRule, /top:\s*16px/);

    assert.match(css, /\.input-group input:focus\s*\+\s*label/);
    assert.match(css, /\.input-group textarea:focus\s*\+\s*label/);
});

test("contact names are trimmed and accept letters, spaces, hyphens and apostrophes", () => {
    assert.equal(normalizeContactName("  Ada Lovelace  "), "Ada Lovelace");
    assert.equal(normalizeContactName("Anne-Marie O’Neill"), "Anne-Marie O’Neill");
    assert.equal(normalizeContactName("D'Arcy"), "D'Arcy");
});

test("contact names require alphabetic characters and reasonable name formatting", () => {
    assert.equal(normalizeContactName("12345"), null);
    assert.equal(normalizeContactName("   "), null);
    assert.equal(normalizeContactName("Ada 123"), null);
    assert.equal(normalizeContactName("Ada @ Lovelace"), null);
});

test("invalid contact name displays a message and prevents API submission", async () => {
    const ui = createUi();
    let calls = 0;
    bindContactFormSubmission({
        ...ui,
        formDataFactory: () => Object.entries({ ...contactData, name: "12345" }),
        sendMessageFn: async () => { calls += 1; }
    });

    await ui.form.submit().pending;
    assert.equal(calls, 0);
    assert.equal(ui.status.textContent, "Please enter a valid name using letters and reasonable name characters.");
    assert.deepEqual(ui.status.classes, ["contact-status--error"]);
});
