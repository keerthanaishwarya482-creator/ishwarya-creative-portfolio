import { describe, expect, it } from "vitest";
import { Color, Mesh } from "three";
import { createRobot } from "./model";

describe("articulated portfolio robot", () => {
  it("retains independently controllable head, eyes, and both arm chains after batching", () => {
    const color = new Color();
    const robot = createRobot({ armor: color, metal: color, dark: color, blue: color, cyan: color, violet: color });
    expect(robot.head.parent).toBe(robot.body);
    expect(robot.eyes.parent).toBe(robot.head);
    expect(robot.shoulders).toHaveLength(2);
    expect(robot.elbows).toHaveLength(2);
    expect(robot.wrists).toHaveLength(2);
    for (let i = 0; i < 2; i++) {
      expect(robot.elbows[i]?.parent).toBe(robot.shoulders[i]);
      expect(robot.wrists[i]?.parent).toBe(robot.elbows[i]);
    }
    let meshes = 0;
    robot.root.traverse((object) => {
      if (object instanceof Mesh) {
        meshes++;
        expect(object.geometry.getAttribute("position").count).toBeGreaterThan(0);
        object.geometry.dispose();
      }
    });
    expect(meshes).toBeGreaterThan(20);
    expect(meshes).toBeLessThan(45);
    robot.textures.forEach((texture) => texture.dispose());
  });
});