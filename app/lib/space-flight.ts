import {
  BufferGeometry,
  Float32BufferAttribute,
  PerspectiveCamera,
  Points,
  PointsMaterial,
  Scene,
  WebGLRenderer,
} from "three";

export function createSpaceFlight(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("webgl2", {
    alpha: true,
    powerPreference: "low-power",
    failIfMajorPerformanceCaveat: true,
  });
  if (!context) return;
  const renderer = new WebGLRenderer({ canvas, context, alpha: true });

  const scene = new Scene();
  const camera = new PerspectiveCamera(52, 1, 0.1, 140);
  const geometry = new BufferGeometry();
  const coordinates: number[] = [];
  const step = 2.399963;
  for (let index = 0; index < 360; index++) {
    const radius = 3 + (index % 31) * 0.72;
    coordinates.push(Math.cos(index * step) * radius, Math.sin(index * step) * radius, -4 - (index % 91));
  }
  geometry.setAttribute("position", new Float32BufferAttribute(coordinates, 3));
  const material = new PointsMaterial({ size: 0.13, color: 0xffdbcc, transparent: true, opacity: 0.75 });
  const stars = new Points(geometry, material);
  scene.add(stars);
  let progress = 0;

  function resize() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    // Tiny points stay crisp at CSS size with a smaller drawing buffer.
    const scale = Math.min(1, 960 / width);
    renderer.setSize(Math.round(width * scale), Math.round(height * scale), false);
    update(progress);
  }

  function update(position: number) {
    progress = position;
    camera.position.z = 10 - position * 13;
    camera.position.x = position * 1.7;
    stars.rotation.z = position * 0.14;
    renderer.render(scene, camera);
  }

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  canvas.dataset.spaceReady = "";

  return {
    update,
    destroy() {
      observer.disconnect();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      delete canvas.dataset.spaceReady;
    },
  };
}
