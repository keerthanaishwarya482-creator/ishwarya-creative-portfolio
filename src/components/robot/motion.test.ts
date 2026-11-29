import { describe, expect, it } from "vitest";
import { ROBOT_MOTION, robotPose, speechJaw } from "./motion";

describe("realistic robot movement", () => {
  it("limits neck movement even when the pointer leaves the scene", () => {
    expect(robotPose(8, -8).headYaw).toBe(0.18);
    expect(robotPose(8, -8).headPitch).toBe(0.09);
  });
  it("keeps the faceplate still when silent or reduced motion is requested", () => {
    expect(speechJaw(1, false, false)).toBe(0);
    expect(speechJaw(1, true, true)).toBe(0);
  });
  it("keeps speech articulation within its mechanical limit", () => {
    for (let i = 0; i < 100; i++) expect(speechJaw(i / 10, true, false)).toBeLessThanOrEqual(ROBOT_MOTION.jaw);
  });
});
