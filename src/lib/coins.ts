const size = 192;
const middle = size / 2;

const bitcoin =
  "M23.638 14.904c-1.602 6.43-8.113 10.34-14.542 8.736C2.67 22.05-1.244 15.525.362 9.105 1.962 2.67 8.475-1.243 14.9.358c6.43 1.605 10.342 8.115 8.738 14.548v-.002zm-6.35-4.613c.24-1.59-.974-2.45-2.64-3.03l.54-2.153-1.315-.33-.525 2.107c-.345-.087-.705-.167-1.064-.25l.526-2.127-1.32-.33-.54 2.165c-.285-.067-.565-.132-.84-.2l-1.815-.45-.35 1.407s.975.225.955.236c.535.136.63.486.615.766l-1.477 5.92c-.075.166-.24.406-.614.314.015.02-.96-.24-.96-.24l-.66 1.51 1.71.426.93.242-.54 2.19 1.32.327.54-2.17c.36.1.705.19 1.05.273l-.51 2.154 1.32.33.545-2.19c2.24.427 3.93.257 4.64-1.774.57-1.637-.03-2.58-1.217-3.196.854-.193 1.5-.76 1.68-1.93h.01zm-3.01 4.22c-.404 1.64-3.157.75-4.05.53l.72-2.9c.896.23 3.757.67 3.33 2.37zm.41-4.24c-.37 1.49-2.662.735-3.405.55l.654-2.64c.744.18 3.137.524 2.75 2.084v.006z";
const moneroTop =
  "M12 0C5.365 0 0 5.373 0 12.015c0 1.335.228 2.607.618 3.81h3.577V5.729L12 13.545l7.805-7.815v10.095h3.577c.389-1.203.618-2.475.618-3.81C24 5.375 18.635 0 12 0z";
const moneroBottom =
  "M10.212 15.307l-3.417-3.421v6.351H1.758C3.87 21.689 7.678 24 12 24s8.162-2.311 10.245-5.764h-5.04v-6.351l-3.386 3.421-1.788 1.79-1.814-1.79z";
const solana =
  "m23.8764 18.0313-3.962 4.1393a.9201.9201 0 0 1-.306.2106.9407.9407 0 0 1-.367.0742H.4599a.4689.4689 0 0 1-.2522-.0733.4513.4513 0 0 1-.1696-.1962.4375.4375 0 0 1-.0314-.2545.4438.4438 0 0 1 .117-.2298l3.9649-4.1393a.92.92 0 0 1 .3052-.2102.9407.9407 0 0 1 .3658-.0746H23.54a.4692.4692 0 0 1 .2523.0734.4531.4531 0 0 1 .1697.196.438.438 0 0 1 .0313.2547.4442.4442 0 0 1-.1169.2297zm-3.962-8.3355a.9202.9202 0 0 0-.306-.2106.941.941 0 0 0-.367-.0742H.4599a.4687.4687 0 0 0-.2522.0734.4513.4513 0 0 0-.1696.1961.4376.4376 0 0 0-.0314.2546.444.444 0 0 0 .117.2297l3.9649 4.1394a.9204.9204 0 0 0 .3052.2102c.1154.049.24.0744.3658.0746H23.54a.469.469 0 0 0 .2523-.0734.453.453 0 0 0 .1697-.1961.4382.4382 0 0 0 .0313-.2546.4444.4444 0 0 0-.1169-.2297zM.46 6.7225h18.7815a.9411.9411 0 0 0 .367-.0742.9202.9202 0 0 0 .306-.2106l3.962-4.1394a.4442.4442 0 0 0 .117-.2297.4378.4378 0 0 0-.0314-.2546.453.453 0 0 0-.1697-.196.469.469 0 0 0-.2523-.0734H4.7596a.941.941 0 0 0-.3658.0745.9203.9203 0 0 0-.3052.2102L.1246 5.9687a.4438.4438 0 0 0-.1169.2295.4375.4375 0 0 0 .0312.2544.4512.4512 0 0 0 .1692.196.4689.4689 0 0 0 .2518.0739z";

type Context = CanvasRenderingContext2D;

function logo(context: Context, path: string, fill: string | CanvasGradient, scale: number) {
  context.save();
  context.translate(middle, middle);
  context.scale(scale, scale);
  context.translate(-12, -12);
  context.fillStyle = fill;
  context.fill(new Path2D(path));
  context.restore();
}

function disc(context: Context, fill: string) {
  context.fillStyle = fill;
  context.beginPath();
  context.arc(middle, middle, middle - 1, 0, Math.PI * 2);
  context.fill();
}

const kinds = [
  {
    edge: "#a85c00",
    paint(context: Context) {
      disc(context, "#fff");
      logo(context, bitcoin, "#f7931a", 7.95);
    },
  },
  {
    edge: "#a33f00",
    paint(context: Context) {
      disc(context, "#fff");
      logo(context, moneroTop, "#ff6600", 7.95);
      logo(context, moneroBottom, "#4c4c4c", 7.95);
    },
  },
  {
    edge: "#3b2a66",
    paint(context: Context) {
      disc(context, "#0b0b12");
      const gradient = context.createLinearGradient(2, 22, 22, 2);
      gradient.addColorStop(0, "#9945ff");
      gradient.addColorStop(0.5, "#5497d5");
      gradient.addColorStop(1, "#14f195");
      logo(context, solana, gradient, 4.4);
    },
  },
];

function shine(context: Context) {
  const light = context.createLinearGradient(0, 0, size, size);
  light.addColorStop(0, "#ffffff70");
  light.addColorStop(0.4, "#ffffff00");
  light.addColorStop(1, "#00000070");
  context.globalCompositeOperation = "source-atop";
  context.fillStyle = light;
  context.fillRect(0, 0, size, size);
  context.lineWidth = 7;
  context.strokeStyle = "#ffffff45";
  context.beginPath();
  context.arc(middle, middle, middle - 5, 0, Math.PI * 2);
  context.stroke();
}

export const mint = () =>
  kinds.map(({ edge, paint }) => {
    const face = document.createElement("canvas");
    face.width = face.height = size;
    const context = face.getContext("2d")!;
    paint(context);
    shine(context);
    return { face, edge };
  });
