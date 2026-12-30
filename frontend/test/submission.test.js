import test from "node:test";
import assert from "node:assert/strict";
import { createSubmissionGuard } from "../src/utils/submission.js";

test("submission guard prevents concurrent invocations", async () => {
    const guard = createSubmissionGuard();
    let release;
    let operationCount = 0;
    const pending = new Promise(resolve => {
        release = resolve;
    });

    const first = guard(async () => {
        operationCount += 1;
        await pending;
    });
    const second = guard(async () => {
        operationCount += 1;
    });

    assert.equal(await second, false);
    assert.equal(operationCount, 1);

    release();
    assert.equal(await first, true);
});

test("submission guard resets after a failed operation", async () => {
    const guard = createSubmissionGuard();
    let operationCount = 0;

    await assert.rejects(
        guard(async () => {
            operationCount += 1;
            throw new Error("failed");
        }),
        /failed/
    );

    assert.equal(await guard(async () => {
        operationCount += 1;
    }), true);
    assert.equal(operationCount, 2);
});
