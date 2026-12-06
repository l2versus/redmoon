export type Atlas = {
  directory: string;
  width: number;
  height: number;
  frames: number;
};

const columns = 2;
const framesPerSheet = 6;

export function bindAtlas(canvas: HTMLCanvasElement, atlas: Atlas) {
  const context = canvas.getContext("2d", { alpha: false });
  if (!context) return;

  const { directory, width, height, frames } = atlas;
  const lastSheet = Math.ceil(frames / framesPerSheet) - 1;
  const sheets = new Map<number, { image: HTMLImageElement; ready: boolean }>();
  let desiredFrame = 0;
  let drawnPosition = -1;
  let activeSheet = -1;

  function paint(frame: number, opacity: number) {
    if (!context) return false;
    const sheet = sheets.get(Math.floor(frame / framesPerSheet));
    if (!sheet?.ready) return false;
    const cell = frame % framesPerSheet;
    const x = (cell % columns) * width;
    const y = Math.floor(cell / columns) * height;
    context.globalAlpha = opacity;
    context.drawImage(sheet.image, x, y, width, height, 0, 0, width, height);
    return true;
  }

  function draw() {
    const first = Math.floor(desiredFrame);
    const second = Math.min(frames - 1, first + 1);
    const blend = Math.round((desiredFrame - first) * 16) / 16;
    const nextReady = sheets.get(Math.floor(second / framesPerSheet))?.ready;
    const position = nextReady ? first + blend : first;
    if (position === drawnPosition) return;
    if (!paint(first, 1)) return;
    if (blend && nextReady && second !== first) paint(second, blend);
    drawnPosition = position;
    canvas.dataset.frame = String(Math.round(position));
  }

  function load(index: number) {
    if (index < 0 || index > lastSheet || sheets.has(index)) return;
    const image = new Image();
    const sheet = { image, ready: false };
    image.decoding = "async";
    sheets.set(index, sheet);
    image.src = `${directory}/${String(index).padStart(2, "0")}.webp`;
    void image.decode().then(() => {
      if (sheets.get(index) !== sheet) return;
      sheet.ready = true;
      draw();
    }).catch(() => { if (sheets.get(index) === sheet) sheets.delete(index); });
  }

  function update(progress: number) {
    const nextFrame = Math.min(frames - 1, Math.max(0, progress * (frames - 1)));
    const direction = nextFrame < desiredFrame ? -1 : 1;
    desiredFrame = nextFrame;
    const target = Math.floor(desiredFrame / framesPerSheet);
    if (activeSheet !== target) {
      activeSheet = target;
      load(target);
      load(target + direction);
      load(target - direction);
      if (target > 0) load(target + 2 * direction);
      for (const index of sheets.keys()) if (Math.abs(index - target) > 2) sheets.delete(index);
    }
    draw();
  }

  return {
    update,
    destroy() {
      sheets.clear();
      delete canvas.dataset.frame;
    },
  };
}
