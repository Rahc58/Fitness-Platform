const test = require("node:test");
const assert = require("node:assert/strict");
const { createApp } = require("../dist/app.js");
const { syncStepsSchema } = require("../dist/validators/health.validator.js");
const {
  requestEmailVerificationSchema,
  verifyEmailSchema,
} = require("../dist/validators/email-verification.validator.js");

test("GET /api/v1/health returns success", async () => {
  const server = createApp().listen(0);

  await new Promise((resolve) => server.once("listening", resolve));

  const address = server.address();
  assert.ok(address && typeof address !== "string");

  try {
    const response = await fetch(`http://127.0.0.1:${address.port}/api/v1/health`);
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.data.status, "ok");
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  }
});

test("step sync accepts local-day ranges and rejects duplicate or oversized input", () => {
  const day = {
    date: "2026-12-06",
    startTimeMillis: Date.UTC(2026, 11, 6),
    endTimeMillis: Date.UTC(2026, 11, 7),
  };
  assert.equal(syncStepsSchema.safeParse({ days: [day] }).success, true);
  assert.equal(syncStepsSchema.safeParse({ days: [day, day] }).success, false);
  assert.equal(
    syncStepsSchema.safeParse({
      days: Array.from({ length: 8 }, (_, index) => ({
        ...day,
        date: `2026-12-${String(index + 1).padStart(2, "0")}`,
      })),
    }).success,
    false,
  );
});

test("email verification validates normalized addresses and six-digit codes", () => {
  assert.equal(
    requestEmailVerificationSchema.safeParse({ email: "ATHLETE@example.com" }).data.email,
    "athlete@example.com",
  );
  assert.equal(
    verifyEmailSchema.safeParse({ email: "athlete@example.com", code: "123456" }).success,
    true,
  );
  assert.equal(
    verifyEmailSchema.safeParse({ email: "athlete@example.com", code: "12345x" }).success,
    false,
  );
});

test("Google Fit step sync requires authentication", async () => {
  const server = createApp().listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  const address = server.address();
  assert.ok(address && typeof address !== "string");

  try {
    const response = await fetch(
      `http://127.0.0.1:${address.port}/api/v1/health/steps/sync`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ days: [] }),
      },
    );
    const body = await response.json();

    assert.equal(response.status, 401);
    assert.equal(body.error.code, "AUTH_REQUIRED");
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  }
});
