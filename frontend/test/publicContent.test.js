import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { About } from "../src/components/About/about.js";
import { Hero } from "../src/components/Hero/hero.js";
import { Skills } from "../src/components/Skills/skills.js";
import { Services } from "../src/components/Services/services.js";
import { Experience } from "../src/components/Experience/Experience.js";
import { renderProjectLinks } from "../src/components/Projects/projectLinks.js";
import { Footer } from "../src/data/footer.js";

test("public page has a skip link and one main landmark around its sections", async () => {
    const main = await readFile(new URL("../src/main.js", import.meta.url), "utf8");

    assert.match(main, /class="skip-link" href="#main-content"/);
    assert.match(main, /<main id="main-content" tabindex="-1">[\s\S]*\$\{Contact\(\)\}[\s\S]*<\/main>/);
    assert.match(main, /<\/main>\s*\$\{Footer\(\)\}/);
});

test("approved copy keeps established facts and removes unsupported filler", () => {
    const hero = Hero();
    const about = About();
    const skills = Skills();
    const experience = Experience();
    const footer = Footer();

    assert.match(hero, /GitHub|Node\.js/);
    assert.match(hero, /backend APIs/);
    assert.match(about, /Bachelor of Engineering in Computer Science and Engineering/);
    assert.match(about, /<h2>/);
    assert.doesNotMatch(about, /<h1|<h4>/);
    assert.doesNotMatch(about, /100%|Dedication/);
    assert.match(skills, /frontend[\s\S]*backend[\s\S]*databases/i);
    assert.doesNotMatch(experience, /Your Company Name/);
    assert.doesNotMatch(experience, /<h4>\s*\n\s*<\/h4>/);
    assert.match(footer, /&copy; 2026 Anbuselvan V/);
    assert.match(footer, /PostgreSQL/);
    assert.equal(footer.includes(String.fromCharCode(0x00a9)), false);
    assert.doesNotMatch(footer, /Â©|MySQL/);
});

test("project data contains no placeholder link URLs and MBBS links are valid", async () => {
    const source = await readFile(new URL("../src/components/Projects/projects.js", import.meta.url), "utf8");
    assert.doesNotMatch(source, /github:\s*"#"/);
    assert.doesNotMatch(source, /live:\s*"#"/);
    assert.match(source, /github:\s*"https:\/\/github\.com\/ANBU-32\/mbbs-iuk"/);
    assert.match(source, /live:\s*"https:\/\/online-webpage\.vercel\.app\/"/);
});

test("project links hide missing and placeholder URLs and retain valid external links", () => {
    assert.equal(renderProjectLinks({ github: "#", live: "" }), "");
    assert.equal(renderProjectLinks({}), "");
    assert.equal(
        renderProjectLinks({ github: "javascript:alert(1)", live: null }),
        ""
    );

    const markup = renderProjectLinks({
        github: "https://github.com/example/project",
        live: "#"
    });
    assert.match(markup, /GitHub/);
    assert.doesNotMatch(markup, /Live Demo|href="#"/);
    assert.match(markup, /rel="noopener noreferrer"/);
});

test("service cards use descriptive headings and the public shell metadata points to real assets", async () => {
    const services = Services();
    const html = await readFile(new URL("../index.html", import.meta.url), "utf8");

    assert.match(services, /<h2>[\s\S]*What I Build[\s\S]*<\/h2>/);
    assert.match(services, /<h3>/);
    assert.match(services, /class="service-icon" aria-hidden="true"/);
    assert.match(html, /href="\/favicon\.svg"/);
    assert.doesNotMatch(html, /favicon\.ico/);
    assert.match(html, /property="og:title"/);
    assert.match(html, /name="twitter:card"/);
});

test("About spacing and profile sizing adapt at tablet and mobile widths", async () => {
    const css = await readFile(new URL("../src/styles/about.css", import.meta.url), "utf8");

    assert.match(css, /@media\s*\(max-width:\s*900px\)/);
    assert.match(css, /grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)/);
    assert.match(css, /padding:\s*clamp\(/);
    assert.match(css, /@media\s*\(max-width:\s*520px\)/);
});
