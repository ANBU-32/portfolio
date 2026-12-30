import test from "node:test";
import assert from "node:assert/strict";
import { initTiltCards } from "../src/scripts/utils.js";
import { initParticles } from "../src/scripts/particles.js";
import { initLenis } from "../src/scripts/lenis.js";
import { startVisibilityFrameLoop } from "../src/scripts/visibilityFrameLoop.js";

function saveGlobal(t, name, value) {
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

test("tilt cards measure layout once per pointer entry and schedule one update per frame", t => {
    let rectReads = 0;
    let nextFrame = 1;
    const frames = new Map();
    const listeners = new Map();
    const card = {
        style: {},
        addEventListener(type, callback, options) {
            listeners.set(type, { callback, options });
        },
        getBoundingClientRect() {
            rectReads += 1;
            return { left: 10, top: 20, width: 200, height: 100 };
        }
    };
    saveGlobal(t, "window", {
        matchMedia: () => ({ matches: false, addEventListener() {} })
    });
    saveGlobal(t, "document", { querySelectorAll: () => [card] });
    saveGlobal(t, "requestAnimationFrame", callback => {
        const id = nextFrame++;
        frames.set(id, callback);
        return id;
    });
    saveGlobal(t, "cancelAnimationFrame", id => frames.delete(id));

    const cleanup = initTiltCards();
    listeners.get("pointerenter").callback();
    listeners.get("pointermove").callback({ clientX: 30, clientY: 40 });
    listeners.get("pointermove").callback({ clientX: 210, clientY: 120 });
    assert.equal(rectReads, 1);
    assert.equal(frames.size, 1);

    const [frameId, callback] = frames.entries().next().value;
    frames.delete(frameId);
    callback();
    assert.match(card.style.transform, /rotateY\(10deg\)/);
    assert.match(card.style.transform, /rotateX\(-10deg\)/);

    cleanup();
    assert.equal(listeners.get("pointermove").options.signal.aborted, true);
});

test("reduced motion skips tilt, Three.js, and Lenis initialization", async t => {
    saveGlobal(t, "window", { matchMedia: () => ({ matches: true }) });
    saveGlobal(t, "document", { hidden: false });
    let queried = false;
    document.querySelectorAll = () => {
        queried = true;
        return [];
    };

    const tiltCleanup = initTiltCards();
    const particlesCleanup = await initParticles();
    const lenisCleanup = await initLenis();
    tiltCleanup();
    particlesCleanup();
    lenisCleanup();
    assert.equal(queried, false);
});

test("visibility frame loop pauses while hidden and cleans up listeners", () => {
    const listeners = new Set();
    const target = {
        hidden: false,
        addEventListener(type, listener) {
            assert.equal(type, "visibilitychange");
            listeners.add(listener);
        },
        removeEventListener(type, listener) {
            assert.equal(type, "visibilitychange");
            listeners.delete(listener);
        }
    };
    const frames = new Map();
    let nextFrameId = 1;
    let steps = 0;
    let pauses = 0;
    let resumes = 0;
    const stop = startVisibilityFrameLoop(() => { steps += 1; }, {
        target,
        requestFrame(callback) {
            const id = nextFrameId++;
            frames.set(id, callback);
            return id;
        },
        cancelFrame(id) { frames.delete(id); },
        onPause() { pauses += 1; },
        onResume() { resumes += 1; }
    });

    assert.equal(frames.size, 1);
    const [firstFrameId, firstFrame] = frames.entries().next().value;
    frames.delete(firstFrameId);
    firstFrame(16);
    assert.equal(steps, 1);
    assert.equal(frames.size, 1);

    target.hidden = true;
    for (const listener of listeners) listener();
    assert.equal(frames.size, 0);
    assert.equal(pauses, 1);

    target.hidden = false;
    for (const listener of listeners) listener();
    assert.equal(frames.size, 1);
    assert.equal(resumes, 1);

    stop();
    assert.equal(frames.size, 0);
    assert.equal(listeners.size, 0);
});
