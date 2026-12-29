import { CylinderGeometry, ExtrudeGeometry, Group, type Material, Mesh, MeshStandardMaterial, Path, Shape } from "three";
import { chrome, drawn, paint } from "@/lib/materials";

const long = 7.2;
const tall = 1.86;
const deep = 0.8;
const pivot = long / 2 - tall / 2;

const plastic = new MeshStandardMaterial({ color: "#1d1f25", roughness: 0.42, metalness: 0.1 });
const key = paint("#30323a", 0.3, 0.3);

const screens = [
  ["Bitcoin", "$320,000"],
  ["Send", "nah"],
  ["Recovery phrase", "nice try"],
];

function pill(height: number, hole?: number) {
  const shape = new Shape();
  const radius = height / 2;
  shape.moveTo(-long / 2 + 0.25, -radius);
  shape.lineTo(pivot, -radius);
  shape.absarc(pivot, 0, radius, -Math.PI / 2, Math.PI / 2, false);
  shape.lineTo(-long / 2 + 0.25, radius);
  shape.absarc(-long / 2 + 0.25, radius - 0.25, 0.25, Math.PI / 2, Math.PI, false);
  shape.absarc(-long / 2 + 0.25, -radius + 0.25, 0.25, Math.PI, Math.PI * 1.5, false);
  if (hole) {
    const ring = new Path();
    ring.absarc(pivot, 0, hole, 0, Math.PI * 2, true);
    shape.holes.push(ring);
  }
  return shape;
}

function slab(shape: Shape, depth: number, z: number, material: Material, bevel: number) {
  const geometry = new ExtrudeGeometry(shape, {
    depth: depth - bevel * 2,
    bevelSize: bevel,
    bevelOffset: -bevel,
    bevelThickness: bevel,
    bevelSegments: 6,
    curveSegments: 48,
  });
  geometry.translate(0, 0, z + bevel);
  return new Mesh(geometry, material);
}

export function buildLedger() {
  const wallet = new Group();
  const cover = new Group();
  const front = deep / 2;
  let page = 0;

  const show = (context: CanvasRenderingContext2D) => {
    const [title, value] = screens[page];
    context.fillStyle = "#020203";
    context.beginPath();
    context.roundRect(0, 0, 768, 288, 28);
    context.fill();
    context.fillStyle = "#fff";
    context.textAlign = "center";
    context.font = "500 50px Arial";
    context.fillText(title, 384, 98);
    context.font = "700 104px Arial";
    context.fillText(value, 384, 212);
    screens.forEach((_, index) => {
      context.globalAlpha = index === page ? 1 : 0.3;
      context.fillRect(324 + index * 44, 246, 32, 6);
    });
    context.globalAlpha = 1;
  };
  const display = drawn([3.1, 1.16], [768, 288], show);
  display.mesh.position.set(-0.05, 0, front + 0.006);

  const button = (x: number, step: number) => {
    const mesh = new Mesh(new CylinderGeometry(0.42, 0.45, 0.12, 48), key);
    mesh.rotation.x = Math.PI / 2;
    mesh.position.set(x, 0, front + 0.03);
    mesh.userData.step = step;
    return mesh;
  };
  const buttons = [button(-2.55, -1), button(pivot, 1)];

  const name = drawn([2.5, 0.5], [640, 128], (context) => {
    context.fillStyle = "#3d4048";
    context.font = "700 92px Arial";
    context.textAlign = "center";
    context.fillText("LEDGER", 320, 96);
  }).mesh;
  name.position.set(-0.8, 0, front + 0.121);

  const plate = pill(tall + 0.06, 0.6);
  cover.add(
    slab(plate, 0.07, front + 0.045, chrome, 0.015),
    slab(pill(tall + 0.06), 0.07, -front - 0.115, chrome, 0.015),
    name,
  );
  cover.children.forEach((child) => (child.position.x -= pivot));
  cover.position.x = pivot;

  wallet.add(slab(pill(tall), deep, -front, plastic, 0.1), display.mesh, ...buttons, cover);
  return {
    wallet,
    cover,
    buttons,
    flip(step: number) {
      page = (page + step + screens.length) % screens.length;
      display.redraw(show);
    },
  };
}
