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
        return "first-result";
    });
    const second = guard(async () => {
        operationCount += 1;
        return "second-result";
    });

    assert.equal(await second, false);
    assert.equal(operationCount, 1);

    release();
    assert.equal(await first, "first-result");
});

test("submission guard returns the operation result on success", async () => {
    const guard = createSubmissionGuard();

    const result = await guard(async () => {
        return { messages: [{ id: "1", name: "Ada" }] };
    });

    assert.deepEqual(result, { messages: [{ id: "1", name: "Ada" }] });
});

test("submission guard returns false when another operation is in flight", async () => {
    const guard = createSubmissionGuard();
    let release;
    const pending = new Promise(resolve => {
        release = resolve;
    });

    const first = guard(async () => {
        await pending;
        return "first-result";
    });
    const second = guard(async () => {
        return "should-not-run";
    });

    assert.equal(await second, false);
    release();
    assert.equal(await first, "first-result");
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

    const result = await guard(async () => {
        operationCount += 1;
        return "recovered";
    });

    assert.equal(result, "recovered");
    assert.equal(operationCount, 2);
});
