import { describe, expect, it } from "vitest";
import { robotPose } from "./motion";

describe("humanoid movement", () => {
  it("limits neck movement even when the pointer leaves the scene", () => {
    expect(robotPose(0, 8, -8, 0, 0).headYaw).toBe(0.3);
    expect(robotPose(0, 8, -8, 0, 0).headPitch).toBe(0.14);
  });
  it("closes and reopens the sensor shutters without overshooting", () => {
    expect(robotPose(5.04, 0, 0, 0, 0).blink).toBe(0.06);
    expect(robotPose(5.2, 0, 0, 0, 0).blink).toBe(1);
    for (let i = 0; i < 600; i++) {
      const pose = robotPose(i / 100, 0, 0, 0, 0);
      expect(pose.blink).toBeGreaterThanOrEqual(0.06);
      expect(pose.blink).toBeLessThanOrEqual(1);
    }
  });
  it("raises the shoulder and bends the elbow for a greeting", () => {
    const rest = robotPose(0, 0, 0, 0, 0);
    const greeting = robotPose(0, 0, 0, 1, 0.25);
    expect(greeting.shoulder - rest.shoulder).toBeCloseTo(1.85);
    expect(greeting.elbow).toBeCloseTo(-1.08);
    expect(greeting.wrist).toBeCloseTo(-0.26);
  });
});