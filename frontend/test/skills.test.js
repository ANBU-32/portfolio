import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { Skills } from "../src/components/Skills/skills.js";

test("skills section renders the five existing skills and three backend skills", () => {
    const markup = Skills();
    assert.equal((markup.match(/class="skill-card"/g) || []).length, 8);
    for (const [name, proficiency, icon] of [
        ["Node.js", "80", "nodedotjs/339933"],
        ["Express.js", "75", "express/ffffff"],
        ["MongoDB", "70", "mongodb/47A248"]
    ]) {
        assert.match(markup, new RegExp(`<h3>${name.replace(".", "\\.")}</h3>`));
        assert.match(markup, new RegExp(`<p>${proficiency}%</p>`));
        assert.ok(markup.includes(icon));
    }
});

test("Tech Stack heading scales and wraps within narrow mobile widths", async () => {
    const css = await readFile(new URL("../src/styles/skills.css", import.meta.url), "utf8");
    assert.match(css, /\.section-title\s*\{[^}]*text-align:\s*center/s);
    assert.match(css, /font-size:\s*clamp\(1\.75rem,\s*8vw,\s*3\.8rem\)/);
    assert.match(css, /max-width:\s*100%/);
    assert.match(css, /text-wrap:\s*balance/);
    assert.match(css, /grid-template-columns:\s*repeat\(4,\s*minmax\(0,\s*1fr\)\)/);
    assert.match(css, /@media\s*\(max-width:\s*768px\)[\s\S]*?grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)/);
    assert.match(css, /width:\s*clamp\(84px,\s*24vw,\s*110px\)/);

    for (const width of [320, 375, 390, 430]) {
        const fontSize = Math.min(60.8, Math.max(28, width * 0.08));
        const sectionContentWidth = width - 32;
        const gridGap = Math.min(16, Math.max(12, width * 0.04));
        const cardWidth = (sectionContentWidth - gridGap) / 2;
        const circleSize = Math.min(110, Math.max(84, width * 0.24));
        assert.ok(fontSize <= sectionContentWidth, `${width}px heading remains within its section`);
        assert.ok(circleSize <= cardWidth - 20, `${width}px progress circle fits its card`);
    }
});
