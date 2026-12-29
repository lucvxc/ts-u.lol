import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CylinderGeometry,
  Group,
  type Material,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  SphereGeometry,
  TorusGeometry,
} from "three";
import { chrome, dark, drawn, paint } from "@/lib/materials";

type Spot = [number, number, number];
type Range = [number, number];
type Curve = number | ((x: number) => number);

const axles = [1.62, -1.52];
const arch = 0.505;
const axleHeight = 0.43;
const belt = 1.2;

const black = paint("#040406", 0.2);
const silver = paint("#d3d6dd", 0.55, 0.32);
const glass = new MeshPhysicalMaterial({ color: "#020304", roughness: 0.03, clearcoat: 1 });
const rubber = new MeshStandardMaterial({ color: "#0a0a0b", roughness: 0.9 });
const lamp = new MeshStandardMaterial({ color: "#fff", emissive: "#e6efff", emissiveIntensity: 3 });
const tail = new MeshStandardMaterial({ color: "#5a0000", emissive: "#ff0a0a", emissiveIntensity: 1.6 });

silver.onBeforeCompile = (shader) => {
  shader.vertexShader = shader.vertexShader
    .replace("#include <common>", "#include <common>\nvarying vec3 vSpot;")
    .replace("#include <begin_vertex>", "#include <begin_vertex>\nvSpot = position;");
  shader.fragmentShader = shader.fragmentShader
    .replace("#include <common>", "#include <common>\nvarying vec3 vSpot;")
    .replace(
      "#include <clipping_planes_fragment>",
      axles
        .map((x) => `if (distance(vSpot.xy, vec2(${x.toFixed(3)}, ${axleHeight})) < ${arch}) discard;`)
        .join("\n"),
    );
};

for (const material of [glass, lamp, tail]) material.side = black.side;

const mix = (from: number, to: number, amount: number) => from + (to - from) * amount;
const smooth = (from: number, to: number, x: number) => {
  const amount = Math.min(Math.max((x - from) / (to - from), 0), 1);
  return amount * amount * (3 - 2 * amount);
};
const at = (curve: Curve, x: number) => (typeof curve === "number" ? curve : curve(x));

function sheet(columns: number, rows: number, spot: (across: number, up: number) => Spot, material: Material) {
  const points: number[] = [];
  const faces: number[] = [];
  for (let row = 0; row <= rows; row++) {
    for (let column = 0; column <= columns; column++) {
      points.push(...spot(column / columns, row / rows));
      if (row === rows || column === columns) continue;
      const corner = row * (columns + 1) + column;
      const above = corner + columns + 1;
      faces.push(corner, corner + 1, above, corner + 1, above + 1, above);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(points), 3));
  geometry.setIndex(faces);
  geometry.computeVertexNormals();
  return new Mesh(geometry, material);
}

const flare = (x: number, y: number) =>
  axles.reduce((sum, axle) => sum + Math.exp(-((Math.hypot(x - axle, y - axleHeight) - arch) ** 2) / 0.012), 0) * 0.03;

const shoulder = (x: number) => mix(belt, 1.08, smooth(0.9, 2.6, x)) - 0.03 * smooth(-1.8, -2.7, x);

function wall(angle: number, y: number, out = 0): Spot {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const lean = 0.05 * smooth(0.75, 1.2, y) + 0.07 * smooth(0.5, 0.25, y);
  const x = -0.05 + Math.sign(cos) * Math.abs(cos) ** 0.2 * (2.62 - lean + out);
  const crease = 0.018 * Math.exp(-((y - 0.95) ** 2) / 0.004);
  const wide = 0.97 - 0.05 * smooth(0.95, 1.22, y) - 0.05 * smooth(0.5, 0.25, y) + crease + flare(x, y);
  return [x, y, Math.sign(sin) * Math.abs(sin) ** 0.62 * (wide + out)];
}

function flank(x: number, y: number, side: number, out = 0): Spot {
  const reach = Math.min(Math.abs(x + 0.05) / 2.6, 0.999);
  const angle = Math.acos(Math.sign(x + 0.05) * reach ** 5);
  return [x, y, side * wall(angle, y, out)[2]];
}

const cabin = (up: number) => {
  const front = mix(1.14, 0.2, up ** 0.92);
  const back = mix(-2.6, -2.2, up ** 1.5);
  return { middle: (front + back) / 2, long: (front - back) / 2, wide: mix(0.9, 0.7, up ** 1.15) };
};
const rise = (x: number, up: number) => belt - 0.02 + up * (0.58 - 0.05 * smooth(-0.6, -2.4, x));

function house(angle: number, up: number, out = 0): Spot {
  const { middle, long, wide } = cabin(up);
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const x = middle + Math.sign(cos) * Math.abs(cos) ** 0.3 * (long + out);
  return [x, rise(x, up), Math.sign(sin) * Math.abs(sin) ** 0.6 * (wide + out)];
}

function pane(x: number, up: number, side: number, out: number): Spot {
  const { middle, long, wide } = cabin(up);
  const reach = Math.min(Math.abs(x - middle) / long, 1);
  return [x, rise(x, up), side * ((1 - reach ** (2 / 0.3)) ** 0.3 * wide + out)];
}

const lid = (edge: (angle: number) => Spot, crown: number, power: number, material: Material) =>
  sheet(
    160,
    48,
    (across, over) => {
      const [x, y, z] = edge(across * Math.PI);
      const side = Math.cos(over * Math.PI);
      const round = Math.sqrt(1 - Math.abs(side) ** power);
      return [x, y + crown * round * Math.min(Math.abs(z) * 1.6, 1), z * side];
    },
    material,
  );

const strip = (xs: Range, low: Curve, high: Curve, side: number, out: number, material: Material) =>
  sheet(
    40,
    6,
    (across, up) => {
      const x = mix(...xs, across);
      return flank(x, mix(at(low, x), at(high, x), up), side, out);
    },
    material,
  );

const window = (xs: Range, low: Curve, high: Curve, side: number, out: number, material: Material) =>
  sheet(
    40,
    10,
    (across, rows) => {
      const x = mix(...xs, across);
      return pane(x, mix(at(low, x), at(high, x), rows), side, out);
    },
    material,
  );

const wrap = (angles: Range, ys: Range, out: number, material: Material) =>
  sheet(48, 4, (across, up) => wall(mix(...angles, across), mix(...ys, up), out), material);

function box(size: Spot, spot: Spot, material: Material) {
  const mesh = new Mesh(new BoxGeometry(...size), material);
  mesh.position.set(...spot);
  return mesh;
}

function shell() {
  const group = new Group();
  const edge = (angle: number) => {
    const [x] = wall(angle, 1.1);
    return wall(angle, shoulder(x));
  };
  group.add(
    sheet(
      360,
      40,
      (across, up) => {
        const angle = (across * 2 - 1) * Math.PI;
        const [x] = wall(angle, 1);
        return wall(angle, mix(0.27, shoulder(x), up));
      },
      silver,
    ),
    lid(edge, 0.09, 5, black),
    sheet(320, 36, (across, up) => house((across * 2 - 1) * Math.PI, up), black),
    lid((angle) => house(angle, 1), 0.055, 4, black),
    box([4.5, 0.1, 1.5], [0, 0.32, 0], dark),
    box([4.6, 0.75, 1.24], [0, 0.72, 0], dark),
  );
  return group;
}

function sides(side: number) {
  const group = new Group();
  const roof = (x: number) => 0.87 - 0.75 * smooth(0.0, 1.02, x) ** 1.1 - 0.3 * smooth(-1.75, -2.5, x);
  const ends: Range = [-2.3, 0.86];
  group.add(
    window(ends, 0.07, roof, side, 0.004, glass),
    window(ends, 0.045, 0.085, side, 0.012, chrome),
    window(ends, (x) => roof(x) - 0.015, (x) => roof(x) + 0.03, side, 0.012, chrome),
    window([-0.36, -0.25], 0.07, roof, side, 0.01, chrome),
    window([-1.5, -1.38], 0.07, roof, side, 0.01, black),
    window([0.5, 0.53], 0.07, roof, side, 0.01, black),
    strip([-2.4, 2.1], (x) => shoulder(x) - 0.012, (x) => shoulder(x) + 0.008, side, 0.012, chrome),
    strip([-0.96, 1.06], 0.3, 0.345, side, 0.012, chrome),
  );
  for (const x of [0.98, -0.3]) group.add(strip([x, x + 0.009], 0.32, shoulder, side, 0.003, dark));
  group.add(
    strip([-1.32, -1.31], 0.92, shoulder, side, 0.003, dark),
    box([1.95, 0.045, 0.2], [0.05, 0.25, side * 0.98], chrome),
  );
  for (const x of [-0.12, -1.14]) {
    const handle = new Mesh(new SphereGeometry(0.12, 24, 12), chrome);
    handle.scale.set(1, 0.14, 0.2);
    handle.position.set(...flank(x, 1.06, side, 0.015));
    group.add(handle);
  }
  const mirror = new Mesh(new SphereGeometry(0.13, 32, 20), black);
  mirror.scale.set(0.7, 0.72, 1.05);
  mirror.position.set(0.72, 1.33, side * 1.03);
  group.add(mirror, box([0.06, 0.03, 0.16], [0.74, 1.24, side * 0.93], black));
  const rail = new Mesh(new CylinderGeometry(0.016, 0.016, 2.1, 12), chrome);
  rail.rotation.z = Math.PI / 2;
  rail.position.set(-0.95, 1.8, side * 0.64);
  group.add(rail);
  for (const x of axles) {
    const lip = new Mesh(new TorusGeometry(arch, 0.014, 10, 60, Math.PI * 1.1), silver.clone());
    lip.position.set(x, axleHeight, side * 0.985);
    lip.rotation.z = -0.05 * Math.PI;
    group.add(lip);
  }
  return group;
}

function star(size: number) {
  const group = new Group();
  group.add(new Mesh(new TorusGeometry(size, size * 0.1, 12, 40), chrome));
  for (let point = 0; point < 3; point++) {
    const spoke = new Mesh(new CylinderGeometry(size * 0.02, size * 0.14, size, 8), chrome);
    spoke.geometry.translate(0, size / 2, 0);
    spoke.rotation.z = (point * Math.PI * 2) / 3;
    group.add(spoke);
  }
  group.rotation.y = Math.PI / 2;
  return group;
}

const label = (text: string, size: [number, number], color: string, back?: string) =>
  drawn(size, [512, Math.round((512 * size[1]) / size[0])], (context) => {
    const { width, height } = context.canvas;
    if (back) {
      context.fillStyle = back;
      context.fillRect(0, 0, width, height);
    }
    context.fillStyle = color;
    context.font = `800 ${height * 0.72}px Arial`;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(text, width / 2, height * 0.54, width * 0.92);
  }).mesh;

function face() {
  const group = new Group();
  const nose = 2.545;
  group.add(
    box([0.05, 0.5, 1.06], [nose, 0.83, 0], chrome),
    box([0.055, 0.42, 0.98], [nose + 0.004, 0.83, 0], dark),
    box([0.05, 0.13, 1.3], [nose, 0.42, 0], dark),
    box([0.06, 0.025, 1.36], [nose + 0.004, 0.5, 0], chrome),
    box([0.06, 0.03, 1.2], [nose, 0.32, 0], chrome),
  );
  for (let bar = 0; bar < 23; bar++) {
    const rod = new Mesh(new CylinderGeometry(0.008, 0.008, 0.42, 10), chrome);
    rod.position.set(nose + 0.032, 0.83, (bar - 11) * 0.0435);
    group.add(rod);
  }
  const badge = star(0.075);
  badge.position.set(2.38, 1.27, 0);
  const front = label("TS U HOF", [0.52, 0.13], "#0a0a0a", "#f4f4f4");
  front.position.set(nose + 0.04, 0.42, 0);
  front.rotation.y = Math.PI / 2;
  group.add(badge, front, box([0.015, 0.09, 0.015], [2.38, 1.16, 0], chrome));

  for (const side of [1, -1]) {
    group.add(
      wrap([side * 0.42, side * 1.12], [0.85, 1.04], 0.006, dark),
      wrap([side * 0.44, side * 1.08], [1.0, 1.025], 0.014, lamp),
      wrap([side * 0.46, side * 0.6], [0.89, 0.96], 0.014, lamp),
      wrap([side * 0.68, side * 0.82], [0.89, 0.96], 0.014, lamp),
      wrap([side * 0.62, side * 1.05], [0.34, 0.5], 0.006, dark),
      wrap([side * 0.62, side * 1.05], [0.41, 0.43], 0.014, chrome),
      wrap([side * (Math.PI - 0.32), side * (Math.PI - 1.12)], [0.88, 1.04], 0.008, tail),
      wrap([side * (Math.PI - 0.5), side * (Math.PI - 0.95)], [0.32, 0.4], 0.012, chrome),
    );
  }
  const rear = label("TS U HOF", [0.52, 0.13], "#0a0a0a", "#f4f4f4");
  rear.position.set(-2.69, 0.72, 0);
  rear.rotation.y = -Math.PI / 2;
  const name = label("MAYBACH", [0.6, 0.075], "#e8eaf0");
  name.position.set(-2.68, 0.94, 0);
  name.rotation.y = -Math.PI / 2;
  const mark = star(0.07);
  mark.position.set(-2.67, 1.07, 0);
  group.add(rear, name, mark, wrap([Math.PI - 0.9, Math.PI + 0.9], [0.28, 0.44], 0.004, dark));
  return group;
}

function wheel(side: number) {
  const group = new Group();
  const tread = new Mesh(new CylinderGeometry(0.4, 0.4, 0.29, 72), rubber);
  const bulge = new Mesh(new TorusGeometry(0.375, 0.05, 16, 72), rubber);
  bulge.rotation.x = Math.PI / 2;
  bulge.position.y = 0.11;
  const well = new Mesh(new CylinderGeometry(0.335, 0.335, 0.292, 72), dark);
  const lip = new Mesh(new TorusGeometry(0.33, 0.014, 14, 72), chrome);
  lip.rotation.x = Math.PI / 2;
  lip.position.y = 0.15;
  const hub = new Mesh(new CylinderGeometry(0.07, 0.09, 0.03, 40), chrome);
  hub.position.y = 0.16;
  group.add(tread, bulge, well, lip, hub);
  for (let spoke = 0; spoke < 22; spoke++) {
    const arm = new Mesh(new BoxGeometry(0.02, 0.022, 0.27), chrome);
    arm.geometry.translate(0, 0.153, 0.195);
    arm.rotation.y = (spoke / 22) * Math.PI * 2;
    group.add(arm);
  }
  group.rotation.x = (side * Math.PI) / 2;
  return group;
}

function glow() {
  const { mesh } = drawn([7.6, 4.4], [512, 296], (context) => {
    context.scale(1, 296 / 512);
    for (const [size, inner] of [
      [256, "#2f6bffcc"],
      [170, "#000000f2"],
    ] as const) {
      const light = context.createRadialGradient(256, 256, size * 0.35, 256, 256, size);
      light.addColorStop(0, inner);
      light.addColorStop(1, `${inner.slice(0, 7)}00`);
      context.fillStyle = light;
      context.fillRect(0, 0, 512, 512);
    }
  });
  mesh.rotation.x = -Math.PI / 2;
  mesh.renderOrder = -1;
  return mesh;
}

export function buildMaybach() {
  const car = new Group();
  const body = new Group();
  const light = glow();
  body.add(shell(), sides(1), sides(-1), face());
  car.add(body, light);
  for (const x of axles) {
    for (const side of [1, -1]) {
      const mesh = wheel(side);
      mesh.position.set(x, 0.425, side * 0.82);
      car.add(mesh);
    }
  }
  return { car, body, light };
}
