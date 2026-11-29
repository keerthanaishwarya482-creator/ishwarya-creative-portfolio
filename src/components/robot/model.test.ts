import { describe, expect, it } from "vitest";
import { BoxGeometry, Group, Mesh, MeshBasicMaterial } from "three";
import { batchStatic } from "./model";

describe("static geometry batching", () => {
  it("merges sibling meshes without moving independently controlled child groups", () => {
    const group = new Group();
    const material = new MeshBasicMaterial();
    group.add(new Mesh(new BoxGeometry(), material), new Mesh(new BoxGeometry(), material));
    const joint = new Group();
    group.add(joint);

    batchStatic(group);

    expect(group.children).toContain(joint);
    expect(group.children.filter((child) => child instanceof Mesh)).toHaveLength(1);
    group.traverse((object) => { if (object instanceof Mesh) object.geometry.dispose(); });
    material.dispose();
  });
});
