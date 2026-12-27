import { color, font } from "../brand/tokens";
import type { LanguageCode } from "../content/languages";
import { photoExampleLines, type PhotoExampleKind } from "../content/photoExamples";

/** Draws the example as a real image, so it takes the same path through Document AI as a camera photo. */
export async function drawPhotoExample(target: LanguageCode, kind: PhotoExampleKind) {
  const lines = photoExampleLines(target, kind);
  const canvas = document.createElement("canvas");
  canvas.width = 960;
  canvas.height = 640;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas unavailable");
  const family = `"${font[target]}", system-ui, sans-serif`;
  await document.fonts.load(`700 90px "${font[target]}"`, lines.join("")).catch(() => {});

  const board = (fill: string, x: number, y: number, width: number, height: number) => {
    context.fillStyle = fill;
    context.strokeStyle = color.outline;
    context.lineWidth = 14;
    context.beginPath();
    context.roundRect(x, y, width, height, 44);
    context.fill();
    context.stroke();
  };
  const write = (text: string, x: number, y: number, size: number, ink: string, align: CanvasTextAlign = "center", width = 780) => {
    context.font = `700 ${size}px ${family}`;
    context.fillStyle = ink;
    context.textAlign = align;
    context.textBaseline = "middle";
    context.fillText(text, x, y, width);
  };

  if (kind === "Menu") {
    context.fillStyle = color.greenSoft;
    context.fillRect(0, 0, 960, 640);
    board(color.surface, 90, 50, 780, 540);
    write(lines[0], 480, 135, 84, color.greenEdge);
    lines.slice(1).forEach((line, index) => {
      const [name, price] = line.split(" ₹");
      write(name, 160, 270 + index * 115, 76, color.ink, "left", 420);
      write(`₹${price}`, 800, 270 + index * 115, 76, color.ink, "right", 200);
    });
  } else if (kind === "Station sign") {
    context.fillStyle = "#c9eef0";
    context.fillRect(0, 0, 960, 640);
    context.fillStyle = color.outline;
    context.fillRect(220, 470, 26, 170);
    context.fillRect(714, 470, 26, 170);
    board(color.yellow, 70, 100, 820, 380);
    write(lines[0], 480, 220, 100, color.ink);
    write(lines[1], 480, 365, 76, color.ink);
  } else {
    context.fillStyle = color.green;
    context.fillRect(0, 0, 960, 640);
    board(color.ink, 60, 170, 840, 300);
    write(lines[0], 180, 322, 130, color.yellow, "center", 180);
    write(lines[1], 585, 322, 100, color.yellow, "center", 560);
  }
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("Canvas unavailable");
  return new File([blob], "example.png", { type: "image/png" });
}
