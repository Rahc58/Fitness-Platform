const test = require("node:test");
const assert = require("node:assert/strict");
const { createApp } = require("../dist/app.js");
const {
  addTrainingSetSchema,
  updateTrainingStageSchema,
} = require("../dist/validators/training-session.validator.js");

test("training set validation accepts rep and timed sets", () => {
  assert.equal(
    addTrainingSetSchema.safeParse({
      exerciseId: "core-plank",
      exerciseName: "Forearm Plank",
      muscleGroup: "Core",
      setNumber: 1,
      reps: 0,
      durationSeconds: 30,
    }).success,
    true,
  );
});

test("training set validation rejects empty sets", () => {
  assert.equal(
    addTrainingSetSchema.safeParse({
      exerciseId: "core-plank",
      exerciseName: "Forearm Plank",
      muscleGroup: "Core",
      setNumber: 1,
      reps: 0,
      durationSeconds: 0,
    }).success,
    false,
  );
});

test("training journey stage accepts only supported states", () => {
  assert.equal(updateTrainingStageSchema.safeParse({ stage: "warmup" }).success, true);
  assert.equal(updateTrainingStageSchema.safeParse({ stage: "living-room" }).success, false);
});

test("training session routes require authentication", async () => {
  const server = createApp().listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  const address = server.address();
  assert.ok(address && typeof address !== "string");

  try {
    const response = await fetch(
      `http://127.0.0.1:${address.port}/api/v1/training-sessions`,
      { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" },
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
