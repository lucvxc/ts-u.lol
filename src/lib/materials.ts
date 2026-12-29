import {
  CanvasTexture,
  DoubleSide,
  type Material,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  SRGBColorSpace,
} from "three";

export const chrome = new MeshStandardMaterial({ color: "#f1f3f7", metalness: 1, roughness: 0.12, side: DoubleSide });
export const dark = new MeshStandardMaterial({ color: "#030304", roughness: 0.7, side: DoubleSide });

export const paint = (color: string, metalness: number, roughness = 0.3) =>
  new MeshPhysicalMaterial({ color, metalness, roughness, clearcoat: 1, clearcoatRoughness: 0.03, side: DoubleSide });

export function drawn(
  [width, height]: [number, number],
  [pixelsX, pixelsY]: [number, number],
  draw: (context: CanvasRenderingContext2D) => void,
) {
  const canvas = document.createElement("canvas");
  canvas.width = pixelsX;
  canvas.height = pixelsY;
  const context = canvas.getContext("2d")!;
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 8;
  const redraw = (next = draw) => {
    context.clearRect(0, 0, pixelsX, pixelsY);
    next(context);
    map.needsUpdate = true;
  };
  redraw();
  const material: Material = new MeshBasicMaterial({ map, transparent: true, toneMapped: false });
  return { mesh: new Mesh(new PlaneGeometry(width, height), material), redraw };
}
