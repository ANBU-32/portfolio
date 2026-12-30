import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { initNavbar, Navbar } from "../src/components/Navbar/navbar.js";

function fakeElement() {
    const listeners = new Map();
    const attributes = new Map();
    const classes = new Set();
    return {
        listeners,
        attributes,
        classes,
        addEventListener(type, handler) {
            listeners.set(type, handler);
        },
        setAttribute(name, value) { attributes.set(name, value); },
        getAttribute(name) { return attributes.get(name) ?? null; },
        focusCount: 0,
        focus() { this.focusCount += 1; },
        classList: {
            add(name) { classes.add(name); },
            remove(name) { classes.delete(name); },
            toggle(name, force) {
                if (force) classes.add(name);
                else classes.delete(name);
                return force;
            },
            contains(name) { return classes.has(name); }
        }
    };
}

test("navbar is full width, static and retains all section links", async () => {
    const css = await readFile(new URL("../src/styles/navbar.css", import.meta.url), "utf8");
    const baseRule = css.match(/\.navbar\s*\{([^}]*)\}/)?.[1] || "";
    const markup = Navbar();

    assert.match(baseRule, /position:\s*static/);
    assert.match(baseRule, /width:\s*100%/);
    assert.doesNotMatch(baseRule, /position:\s*(?:fixed|sticky)/);
    assert.match(css, /@media\s*\(min-width:\s*769px\)[\s\S]*?\.nav-links\s*\{[^}]*flex:\s*1;[^}]*justify-content:\s*center;/);
    const containerRule = css.match(/\.nav-container\s*\{([^}]*)\}/)?.[1] || "";
    assert.match(containerRule, /position:\s*relative/);
    assert.match(css, /gap:\s*clamp\(/);
    for (const target of ["home", "about", "skills", "services", "projects", "experience", "contact"]) {
        assert.ok(markup.includes(`href="#${target}"`));
    }
});

test("mobile navigation toggles, closes on link activation and Escape restores toggle focus", t => {
    const originalDocument = Object.getOwnPropertyDescriptor(globalThis, "document");
    const toggle = fakeElement();
    toggle.setAttribute("aria-expanded", "false");
    const link = fakeElement();
    const links = fakeElement();
    const documentListeners = new Map();
    links.querySelectorAll = selector => {
        assert.equal(selector, "a");
        return [link];
    };
    globalThis.document = {
        getElementById(id) {
            if (id === "navToggle") return toggle;
            if (id === "navLinks") return links;
            return null;
        },
        addEventListener(type, handler) { documentListeners.set(type, handler); }
    };
    t.after(() => {
        if (originalDocument) {
            Object.defineProperty(globalThis, "document", originalDocument);
        } else {
            delete globalThis.document;
        }
    });

    assert.match(Navbar(), /aria-controls="navLinks"/);
    initNavbar();
    assert.equal(toggle.getAttribute("aria-expanded"), "false");

    toggle.listeners.get("click")();
    assert.equal(toggle.getAttribute("aria-expanded"), "true");
    assert.equal(links.classList.contains("nav-links--open"), true);

    link.listeners.get("click")();
    assert.equal(toggle.getAttribute("aria-expanded"), "false");
    assert.equal(links.classList.contains("nav-links--open"), false);

    toggle.listeners.get("click")();
    documentListeners.get("keydown")({ key: "Escape" });
    assert.equal(toggle.getAttribute("aria-expanded"), "false");
    assert.equal(links.classList.contains("nav-links--open"), false);
    assert.equal(toggle.focusCount, 1);
});
