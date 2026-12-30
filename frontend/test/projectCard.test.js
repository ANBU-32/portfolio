import test from "node:test";
import assert from "node:assert/strict";
import { createProjectCard } from "../src/admin/projectCard.js";
import {
    safeExternalUrl,
    safeImageUrl
} from "../src/utils/url.js";

class FakeElement {
    constructor(tagName) {
        this.tagName = tagName;
        this.children = [];
        this.dataset = {};
        this.className = "";
        this.textContent = "";
        this.attributes = {};
        this.nodeType = 1;
    }

    appendChild(child) {
        this.children.push(child);
        return child;
    }

    set href(value) {
        this.attributes.href = value;
    }

    get href() {
        return this.attributes.href;
    }

    set src(value) {
        this.attributes.src = value;
    }

    get src() {
        return this.attributes.src;
    }

    set alt(value) {
        this.attributes.alt = value;
    }

    get alt() {
        return this.attributes.alt;
    }

    set target(value) {
        this.attributes.target = value;
    }

    get target() {
        return this.attributes.target;
    }

    set rel(value) {
        this.attributes.rel = value;
    }

    get rel() {
        return this.attributes.rel;
    }

    appendChild(child) {
        this.children.push(child);
        return child;
    }
}

class FakeTextNode {
    constructor(text) {
        this.textContent = text;
        this.nodeType = 3;
    }
}

const documentRef = {
    createElement(tagName) {
        return new FakeElement(tagName);
    },
    createTextNode(text) {
        return new FakeTextNode(text);
    }
};

test("project fields are rendered as harmless text", () => {
    const payload = '<img src=x onerror="alert(1)">';
    const card = createProjectCard({
        id: "1",
        title: payload,
        description: payload,
        image: "javascript:alert(1)",
        githubUrl: "javascript:alert(1)",
        liveUrl: "javascript:alert(1)"
    }, documentRef);

    assert.equal(card.children[1].textContent, payload);
    assert.equal(card.children[3].textContent, payload);
    assert.equal(card.children[0].src, undefined);
    assert.equal(card.children[0].loading, "lazy");
    assert.equal(card.children[0].decoding, "async");
    assert.equal(card.children[2].children[0].tagName, "strong");
    assert.equal(card.children[2].children[0].textContent, "Project");
});

test("safe image and external link URLs are accepted", () => {
    assert.equal(
        safeImageUrl("https://example.com/project.png"),
        "https://example.com/project.png"
    );
    assert.equal(safeImageUrl("/project.png"), "/project.png");
    assert.equal(
        safeExternalUrl("https://example.com"),
        "https://example.com"
    );

    const card = createProjectCard({
        id: "1",
        title: "Project",
        image: "/project.png",
        githubUrl: "https://example.com/github",
        liveUrl: "https://example.com/live"
    }, documentRef);
    const actions = card.children[6];

    assert.equal(actions.children[0].href,
        "https://example.com/github");
    assert.equal(actions.children[0].target, "_blank");
    assert.equal(actions.children[0].rel, "noopener noreferrer");
    assert.equal(card.children[4].children[0].tagName, "strong");
    assert.equal(card.children[4].children[0].textContent, "Tech:");
    assert.equal(card.children[5].children[0].tagName, "strong");
    assert.equal(card.children[5].children[0].textContent, "Featured:");
});

test("unsafe image and external link protocols are rejected", () => {
    assert.equal(safeImageUrl("javascript:alert(1)"), null);
    assert.equal(safeImageUrl("data:image/svg+xml,test"), null);
    assert.equal(safeExternalUrl("javascript:alert(1)"), null);
    assert.equal(safeExternalUrl("mailto:test@example.com"), null);
});
