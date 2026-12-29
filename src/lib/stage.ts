import {
  ACESFilmicToneMapping,
  BackSide,
  BoxGeometry,
  Color,
  DirectionalLight,
  Mesh,
  MeshBasicMaterial,
  type Object3D,
  PerspectiveCamera,
  PMREMGenerator,
  Raycaster,
  Scene,
  Vector2,
  WebGLRenderer,
} from "three";

const lights: [number, number, number, number, number, number, number, string][] = [
  [0, 7, 0, 9, 0.1, 1.6, 9, "#ffffff"],
  [0, 5.5, 6, 11, 0.7, 0.1, 7, "#ffffff"],
  [0, 5.5, -6, 11, 0.7, 0.1, 7, "#dbe6ff"],
  [8, 2.6, 0, 0.1, 1.2, 7, 5, "#ffffff"],
  [-8, 2.6, 0, 0.1, 1.2, 7, 5, "#ffffff"],
  [0, 1.2, 9, 12, 0.9, 0.1, 4, "#ffffff"],
  [0, 1.2, -9, 12, 0.9, 0.1, 4, "#ffffff"],
];

function studio() {
  const scene = new Scene();
  const room = new Mesh(new BoxGeometry(24, 18, 24), new MeshBasicMaterial({ color: "#4a4e58", side: BackSide }));
  scene.add(room);
  for (const [x, y, z, width, height, depth, power, color] of lights) {
    const material = new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power) });
    const light = new Mesh(new BoxGeometry(width, height, depth), material);
    light.position.set(x, y, z);
    scene.add(light);
  }
  return scene;
}

type Stage = {
  object: Object3D;
  eye: [number, number];
  look: number;
  turn: number;
  spin?: number;
  update: (seconds: number, now: number) => void;
  tap: (hit: Object3D) => void;
};

export function stage(canvas: HTMLCanvasElement, { object, eye, look, turn, spin = 0, update, tap }: Stage) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = ACESFilmicToneMapping;

  const scene = new Scene();
  const generator = new PMREMGenerator(renderer);
  scene.environment = generator.fromScene(studio(), 0.015).texture;
  const sun = new DirectionalLight("#fff", 2);
  sun.position.set(3, 6, 8);
  scene.add(object, sun);

  const camera = new PerspectiveCamera(24, 1, 0.1, 60);
  camera.position.set(0, ...eye);
  camera.lookAt(0, look, 0);

  const isStill = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const events = new AbortController();
  const { signal } = events;
  const raycaster = new Raycaster();
  let isHeld = false;
  let travel = 0;
  let idle = 9;
  let speedX = 0;
  let last = performance.now();
  object.rotation.y = turn;

  canvas.addEventListener(
    "pointerdown",
    ({ pointerId }) => {
      canvas.setPointerCapture(pointerId);
      isHeld = true;
      travel = 0;
    },
    { signal },
  );
  canvas.addEventListener(
    "pointermove",
    ({ movementX, movementY }) => {
      if (!isHeld) return;
      travel += Math.abs(movementX) + Math.abs(movementY);
      idle = 0;
      speedX = movementX * 0.6;
      object.rotation.y += movementX * 0.01;
      object.rotation.x = Math.min(Math.max(object.rotation.x + movementY * 0.005, -0.15), 0.6);
    },
    { signal },
  );
  canvas.addEventListener(
    "pointerup",
    ({ clientX, clientY }) => {
      isHeld = false;
      if (travel > 6) return;
      const { left, top, width, height } = canvas.getBoundingClientRect();
      const point = new Vector2(((clientX - left) / width) * 2 - 1, 1 - ((clientY - top) / height) * 2);
      raycaster.setFromCamera(point, camera);
      const [hit] = raycaster.intersectObject(object);
      if (hit) tap(hit.object);
    },
    { signal },
  );
  canvas.addEventListener("pointercancel", () => (isHeld = false), { signal });

  renderer.setAnimationLoop((now) => {
    const { clientWidth, clientHeight } = canvas;
    const size = renderer.getSize(new Vector2());
    if (size.x !== clientWidth || size.y !== clientHeight) {
      renderer.setSize(clientWidth, clientHeight, false);
      camera.aspect = clientWidth / clientHeight;
      camera.updateProjectionMatrix();
    }
    const seconds = Math.min((now - last) / 1000, 0.04);
    last = now;
    if (!isHeld) {
      idle += seconds;
      object.rotation.y += speedX * seconds;
      speedX *= Math.exp(-seconds * 2.5);
      if (idle > 1.5) {
        const ease = Math.min(seconds * 2, 1);
        object.rotation.x -= object.rotation.x * ease;
        if (spin) object.rotation.y += isStill ? 0 : spin * seconds;
        else {
          const away = object.rotation.y - turn;
          object.rotation.y -= (away - Math.round(away / (Math.PI * 2)) * Math.PI * 2) * ease;
        }
      }
    }
    if (!isStill) update(seconds, now);
    renderer.render(scene, camera);
  });

  return () => {
    events.abort();
    renderer.setAnimationLoop(null);
    generator.dispose();
    renderer.dispose();
  };
}
