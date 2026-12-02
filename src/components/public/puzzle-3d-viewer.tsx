"use client";

import * as React from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RotateCw, RotateCcw, Image as ImageIcon, Box } from "lucide-react";

interface Puzzle3DViewerProps {
  imageUrl: string;
  alt?: string;
}

function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  const r = Math.min(radius, width / 2, height / 2);

  shape.moveTo(x + r, y);
  shape.lineTo(x + width - r, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + r);
  shape.lineTo(x + width, y + height - r);
  shape.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  shape.lineTo(x + r, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);
  return shape;
}

function normalizeShapeUVs(geometry: THREE.BufferGeometry, width: number, height: number) {
  const pos = geometry.attributes.position;
  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    uvs[i * 2] = (x + width / 2) / width;
    uvs[i * 2 + 1] = (y + height / 2) / height;
  }
  geometry.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
}

function buildWoodDeskTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#e6cfa8";
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 42; i++) {
      const y = (i / 42) * 256;
      ctx.fillStyle = i % 2 === 0 ? "rgba(176,132,78,0.11)" : "rgba(255,244,224,0.12)";
      ctx.fillRect(0, y, 256, 4 + (i % 4));
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

function buildKraftCardboardTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#c7a77b";
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 900; i++) {
      const x = (i * 73) % 256;
      const y = (i * 137) % 256;
      ctx.fillStyle = i % 3 === 0 ? "rgba(110,78,42,0.16)" : "rgba(245,228,200,0.14)";
      ctx.fillRect(x, y, 2 + (i % 3), 1);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

function buildContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 30, 128, 128, 120);
    grad.addColorStop(0, "rgba(35, 22, 10, 0.34)");
    grad.addColorStop(0.68, "rgba(35, 22, 10, 0.13)");
    grad.addColorStop(1, "rgba(35, 22, 10, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  return new THREE.CanvasTexture(canvas);
}

/**
 * Dibuja la cuadrícula clásica de cortes de rompecabezas (con pestañas curvas entrelazadas)
 * tanto para el bumpMap de relieve como para las líneas sutiles sobre el diseño.
 */
function drawJigsawPattern(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  cols: number,
  rows: number,
  strokeStyle: string,
  lineWidth: number
) {
  const cellW = width / cols;
  const cellH = height / rows;
  const tabSizeH = cellH * 0.22;
  const tabSizeW = cellW * 0.22;

  ctx.save();
  ctx.strokeStyle = strokeStyle;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Líneas horizontales internas con pestañas alternas
  for (let r = 1; r < rows; r++) {
    const y = r * cellH;
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let c = 0; c < cols; c++) {
      const x0 = c * cellW;
      const x1 = x0 + cellW;
      const dir = (r + c) % 2 === 0 ? 1 : -1;
      const mid = x0 + cellW * 0.5;
      const neck = cellW * 0.12;
      const head = cellW * 0.19;

      ctx.lineTo(mid - neck, y);
      ctx.bezierCurveTo(
        mid - head,
        y + dir * tabSizeH * 0.18,
        mid - head,
        y + dir * tabSizeH,
        mid,
        y + dir * tabSizeH
      );
      ctx.bezierCurveTo(
        mid + head,
        y + dir * tabSizeH,
        mid + head,
        y + dir * tabSizeH * 0.18,
        mid + neck,
        y
      );
      ctx.lineTo(x1, y);
    }
    ctx.stroke();
  }

  // Líneas verticales internas con pestañas alternas
  for (let c = 1; c < cols; c++) {
    const x = c * cellW;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    for (let r = 0; r < rows; r++) {
      const y0 = r * cellH;
      const y1 = y0 + cellH;
      const dir = (r + c) % 2 === 0 ? 1 : -1;
      const mid = y0 + cellH * 0.5;
      const neck = cellH * 0.12;
      const head = cellH * 0.19;

      ctx.lineTo(x, mid - neck);
      ctx.bezierCurveTo(
        x + dir * tabSizeW * 0.18,
        mid - head,
        x + dir * tabSizeW,
        mid - head,
        x + dir * tabSizeW,
        mid
      );
      ctx.bezierCurveTo(
        x + dir * tabSizeW,
        mid + head,
        x + dir * tabSizeW * 0.18,
        mid + head,
        x,
        mid + neck
      );
      ctx.lineTo(x, y1);
    }
    ctx.stroke();
  }

  ctx.restore();
}

function buildPuzzleBumpTexture(cols: number, rows: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 704;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // Halo suave de bisel en cada corte + surco oscuro central para relieve nítido
    drawJigsawPattern(ctx, canvas.width, canvas.height, cols, rows, "#a0a0a0", 5.5);
    drawJigsawPattern(ctx, canvas.width, canvas.height, cols, rows, "#181818", 2.4);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export default function Puzzle3DViewer({
  imageUrl,
  alt = "Vista previa 3D de Rompecabezas",
}: Puzzle3DViewerProps) {
  const mountRef = React.useRef<HTMLDivElement | null>(null);
  const resetViewRef = React.useRef<(() => void) | null>(null);
  const [viewMode, setViewMode] = React.useState<"3d" | "2d">("3d");
  const [webglFailed, setWebglFailed] = React.useState(false);

  React.useEffect(() => {
    if (viewMode !== "3d" || webglFailed) return;
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "low-power",
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = container.clientWidth || 300;
    const height = container.clientHeight || 275;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const defaultCamPos = new THREE.Vector3(0.5, 2.35, 3.25);
    const defaultTarget = new THREE.Vector3(0, -0.05, 0);

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 50);
    camera.position.copy(defaultCamPos);
    camera.lookAt(defaultTarget);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enablePan = false;
    controls.minDistance = 2.1;
    controls.maxDistance = 6.5;
    controls.target.copy(defaultTarget);
    controls.update();

    resetViewRef.current = () => {
      camera.position.copy(defaultCamPos);
      controls.target.copy(defaultTarget);
      controls.update();
    };

    // Iluminación de estudio pensada para lucir el brillo clearcoat y el bumpMap de piezas
    scene.add(new THREE.AmbientLight(0xffffff, 0.72));
    scene.add(new THREE.HemisphereLight(0xfffaf0, 0xd8b890, 0.48));

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.05);
    keyLight.position.set(3.4, 5.4, 3.6);
    scene.add(keyLight);

    const specLight = new THREE.DirectionalLight(0xfff6e5, 0.55);
    specLight.position.set(-3.2, 3.2, -2.6);
    scene.add(specLight);

    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const textures: THREE.Texture[] = [];
    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      materials.push(m);
      return m;
    };
    const trackTex = <T extends THREE.Texture>(t: T): T => {
      textures.push(t);
      return t;
    };

    // Mesa de estudio de madera clara
    const deskTex = trackTex(buildWoodDeskTexture());
    const deskGeo = trackGeo(new THREE.CircleGeometry(4.6, 48));
    const deskMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: deskTex,
        roughness: 0.88,
        metalness: 0.0,
      })
    );
    const deskMesh = new THREE.Mesh(deskGeo, deskMat);
    deskMesh.rotation.x = -Math.PI / 2;
    deskMesh.position.y = -0.18;
    scene.add(deskMesh);

    // Sombra de contacto suave
    const shadowTex = trackTex(buildContactShadowTexture());
    const shadowGeo = trackGeo(new THREE.PlaneGeometry(3.45, 2.55));
    const shadowMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
      })
    );
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.y = -0.175;
    scene.add(shadowMesh);

    // =========================================================================
    // ROMPECABEZAS 3D A4 (29 x 20 cm, ~2.5-3 mm de grosor, cartón kraft + brillo)
    // =========================================================================
    const puzzleWidth = 2.9;
    const puzzleDepth = 2.0;
    const cornerRadius = 0.05;
    const puzzleThickness = 0.03;
    const bevelSize = 0.005;
    const gridCols = 12;
    const gridRows = 8;

    const puzzleGroup = new THREE.Group();
    puzzleGroup.position.y = -0.16;
    scene.add(puzzleGroup);

    const kraftTex = trackTex(buildKraftCardboardTexture());
    const kraftMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: kraftTex,
        roughness: 0.92,
        metalness: 0.0,
      })
    );

    const baseShape = createRoundedRectShape(puzzleWidth, puzzleDepth, cornerRadius);
    const extrudeGeo = trackGeo(
      new THREE.ExtrudeGeometry(baseShape, {
        depth: puzzleThickness,
        bevelEnabled: true,
        bevelThickness: bevelSize,
        bevelSize,
        bevelSegments: 2,
        curveSegments: 12,
      })
    );
    extrudeGeo.rotateX(-Math.PI / 2);

    const cardboardBody = new THREE.Mesh(extrudeGeo, kraftMat);
    cardboardBody.position.y = bevelSize;
    puzzleGroup.add(cardboardBody);

    // Cara superior brillante con bumpMap de cortes de piezas
    const topShape = createRoundedRectShape(
      puzzleWidth - 0.008,
      puzzleDepth - 0.008,
      cornerRadius - 0.003
    );
    const topGeo = trackGeo(new THREE.ShapeGeometry(topShape, 12));
    normalizeShapeUVs(topGeo, puzzleWidth - 0.008, puzzleDepth - 0.008);
    topGeo.rotateX(-Math.PI / 2);

    const bumpTex = trackTex(buildPuzzleBumpTexture(gridCols, gridRows));

    const topMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        roughness: 0.18,
        metalness: 0.02,
        clearcoat: 0.92,
        clearcoatRoughness: 0.1,
        bumpMap: bumpTex,
        bumpScale: 0.026,
      })
    );
    const topMesh = new THREE.Mesh(topGeo, topMat);
    topMesh.position.y = puzzleThickness + bevelSize * 2 + 0.0012;
    puzzleGroup.add(topMesh);

    // Cargar imagen del cliente + líneas sutiles de troquel en el map
    let cancelled = false;
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (cancelled) return;
      const texCanvas = document.createElement("canvas");
      const cw = 1024;
      const ch = 704;
      texCanvas.width = cw;
      texCanvas.height = ch;
      const ctx = texCanvas.getContext("2d");
      if (ctx) {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, cw, ch);

        const imgAspect = img.naturalWidth / Math.max(1, img.naturalHeight);
        const targetAspect = cw / ch;
        let sx = 0;
        let sy = 0;
        let sw = img.naturalWidth;
        let sh = img.naturalHeight;

        if (imgAspect > targetAspect) {
          sw = img.naturalHeight * targetAspect;
          sx = (img.naturalWidth - sw) / 2;
        } else {
          sh = img.naturalWidth / targetAspect;
          sy = (img.naturalHeight - sh) / 2;
        }

        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, cw, ch);

        // Líneas sutiles de troquelado sobre el arte (sombra + ligero brillo)
        drawJigsawPattern(ctx, cw, ch, gridCols, gridRows, "rgba(0, 0, 0, 0.24)", 1.9);
        ctx.save();
        ctx.translate(1.2, 1.2);
        drawJigsawPattern(ctx, cw, ch, gridCols, gridRows, "rgba(255, 255, 255, 0.18)", 1.1);
        ctx.restore();
      }

      const artTex = trackTex(new THREE.CanvasTexture(texCanvas));
      artTex.colorSpace = THREE.SRGBColorSpace;
      artTex.anisotropy = Math.min(4, renderer?.capabilities.getMaxAnisotropy() || 1);
      artTex.needsUpdate = true;
      topMat.map = artTex;
      topMat.needsUpdate = true;
    };
    img.src = imageUrl;

    const handleResize = () => {
      if (!container || !renderer) return;
      const w = container.clientWidth || 300;
      const h = container.clientHeight || 275;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    let rafId = 0;
    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      controls.update();
      renderer?.render(scene, camera);
    };
    animate();

    const domElem = renderer.domElement;

    return () => {
      cancelled = true;
      resetViewRef.current = null;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      controls.dispose();
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      renderer?.dispose();
      if (container.contains(domElem)) {
        container.removeChild(domElem);
      }
    };
  }, [imageUrl, viewMode, webglFailed]);

  return (
    <div className="rounded-xl border-2 border-black bg-[#FAF7F0] p-3 space-y-2.5 shadow-[3px_3px_0px_#0A0A0A]">
      {/* Cabecera */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <span className="font-mono text-[10px] font-black uppercase text-[#0A0A0A] flex items-center gap-1.5">
          <Box className="h-3.5 w-3.5 text-[#9333EA]" />
          <span>Vista previa Rompecabezas 3D</span>
        </span>

        <div className="flex items-center gap-1.5">
          {viewMode === "3d" && !webglFailed && (
            <button
              type="button"
              onClick={() => resetViewRef.current?.()}
              className="inline-flex items-center gap-1 rounded-lg border border-black bg-white hover:bg-[#FACC15] px-2 py-0.5 font-mono text-[10px] font-bold text-[#0A0A0A] transition-colors"
              title="Volver a la cámara inicial"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Restablecer vista</span>
            </button>
          )}

          {!webglFailed && (
            <div className="inline-flex rounded-lg border border-black bg-white p-0.5 font-mono text-[10px] font-bold">
              <button
                type="button"
                onClick={() => setViewMode("3d")}
                className={`px-2 py-0.5 rounded-md transition-colors flex items-center gap-1 ${
                  viewMode === "3d"
                    ? "bg-black text-[#FACC15]"
                    : "text-slate-700 hover:text-black"
                }`}
              >
                <Box className="h-3 w-3" />
                <span>3D</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("2d")}
                className={`px-2 py-0.5 rounded-md transition-colors flex items-center gap-1 ${
                  viewMode === "2d"
                    ? "bg-black text-[#FACC15]"
                    : "text-slate-700 hover:text-black"
                }`}
              >
                <ImageIcon className="h-3 w-3" />
                <span>Plana</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Área 3D o respaldo 2D */}
      {viewMode === "3d" && !webglFailed ? (
        <div
          className="relative h-[265px] sm:h-[290px] w-full rounded-lg border-2 border-black/20 overflow-hidden"
          style={{
            background:
              "radial-gradient(circle at 50% 32%, #FFFDF7 0%, #FDECC8 55%, #F3D4A0 100%)",
          }}
        >
          <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />
          <div className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 inline-flex items-center gap-1 rounded-full border border-black/30 bg-white/90 px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#0A0A0A] shadow-xs whitespace-nowrap">
            <RotateCw className="h-3 w-3 text-[#9333EA]" />
            <span>Arrastra para ver el relieve 360°</span>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-center rounded-lg border-2 border-black/20 bg-white p-3 h-[220px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageUrl}
            alt={alt}
            className="max-h-full w-auto object-contain rounded"
          />
        </div>
      )}

      <p className="text-[10px] text-slate-600 text-center leading-snug">
        * Vista previa referencial aproximada (A4 ~120 piezas, acabado brillante). El troquelado y los tonos pueden variar ligeramente según pantalla y producción.
      </p>
    </div>
  );
}
