import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { Navbar } from "../src/components/Navbar/navbar.js";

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

test("mobile navigation keeps logo and button on the first row and links wrap onto their own row", async () => {
    const css = await readFile(new URL("../src/styles/navbar.css", import.meta.url), "utf8");

    const mobileBlock = css.match(/@media\(max-width:\s*768px\)[\s\S]*$/)?.[0] || "";
    assert.ok(mobileBlock.length > 0);

    const mobileContainer = mobileBlock.match(/\.nav-container\s*\{([^}]*)\}/)?.[1] || "";
    assert.match(mobileContainer, /flex-wrap:\s*wrap/);

    const mobileLinks = mobileBlock.match(/\.nav-links\s*\{([^}]*)\}/)?.[1] || "";
    assert.match(mobileLinks, /flex:\s*1\s+1\s+100%/);
    assert.match(mobileLinks, /flex-wrap:\s*wrap/);
});

test("mobile navigation has no hamburger toggle and keeps all section links accessible", async () => {
    const css = await readFile(new URL("../src/styles/navbar.css", import.meta.url), "utf8");
    const markup = Navbar();

    assert.doesNotMatch(markup, /nav-toggle/);
    assert.doesNotMatch(markup, /aria-controls="navLinks"/);
    assert.doesNotMatch(markup, /aria-expanded/);
    assert.doesNotMatch(markup, /id="navLinks"/);
    assert.doesNotMatch(css, /\.nav-toggle\s*\{/);
    assert.doesNotMatch(css, /\.nav-links--open\s*\{/);
    for (const target of ["home", "about", "skills", "services", "projects", "experience", "contact"]) {
        assert.ok(markup.includes(`href="#${target}"`));
    }
    assert.ok(markup.includes('class="nav-links"'));
});
