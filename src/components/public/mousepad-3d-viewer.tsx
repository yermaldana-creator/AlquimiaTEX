"use client";

import * as React from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RotateCw, RotateCcw, Image as ImageIcon, Box } from "lucide-react";

interface Mousepad3DViewerProps {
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

function buildRubberBumpTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, 128, 128);
    // Textura antideslizante tipo neopreno en espiga/puntos
    for (let y = 0; y < 128; y += 4) {
      for (let x = 0; x < 128; x += 4) {
        const shade = ((x + y) / 4) % 2 === 0 ? 155 : 95;
        ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
        ctx.fillRect(x, y, 3, 3);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 13);
  return tex;
}

function buildContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 28, 128, 128, 120);
    grad.addColorStop(0, "rgba(35, 22, 10, 0.34)");
    grad.addColorStop(0.65, "rgba(35, 22, 10, 0.14)");
    grad.addColorStop(1, "rgba(35, 22, 10, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  return new THREE.CanvasTexture(canvas);
}

export default function Mousepad3DViewer({
  imageUrl,
  alt = "Vista previa 3D de Mousepad",
}: Mousepad3DViewerProps) {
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

    const defaultCamPos = new THREE.Vector3(0.45, 2.35, 3.05);
    const defaultTarget = new THREE.Vector3(0, -0.05, 0);

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 50);
    camera.position.copy(defaultCamPos);
    camera.lookAt(defaultTarget);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enablePan = false;
    controls.minDistance = 2.0;
    controls.maxDistance = 6.2;
    controls.target.copy(defaultTarget);
    controls.update();

    resetViewRef.current = () => {
      camera.position.copy(defaultCamPos);
      controls.target.copy(defaultTarget);
      controls.update();
    };

    // Iluminación limpia de estudio
    scene.add(new THREE.AmbientLight(0xffffff, 0.78));
    scene.add(new THREE.HemisphereLight(0xfffaf0, 0xd8b890, 0.52));

    const keyLight = new THREE.DirectionalLight(0xffffff, 0.85);
    keyLight.position.set(3.2, 5.2, 3.8);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xfff3dc, 0.42);
    rimLight.position.set(-3.5, 2.2, -3.0);
    scene.add(rimLight);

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
    const deskGeo = trackGeo(new THREE.CircleGeometry(4.4, 48));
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
    const shadowGeo = trackGeo(new THREE.PlaneGeometry(3.25, 2.75));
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
    // MOUSEPAD 3D (Proporción real 22 x 18 cm, ~3.5-4 mm de grosor con bisel)
    // =========================================================================
    const padWidth = 2.64;
    const padDepth = 2.16;
    const cornerRadius = 0.16;
    const padThickness = 0.044;
    const bevelSize = 0.012;

    const padGroup = new THREE.Group();
    padGroup.position.y = -0.16;
    scene.add(padGroup);

    const rubberBump = trackTex(buildRubberBumpTexture());
    const rubberMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x16171a,
        roughness: 0.92,
        metalness: 0.04,
        bumpMap: rubberBump,
        bumpScale: 0.008,
      })
    );

    const baseShape = createRoundedRectShape(padWidth, padDepth, cornerRadius);
    const extrudeGeo = trackGeo(
      new THREE.ExtrudeGeometry(baseShape, {
        depth: padThickness,
        bevelEnabled: true,
        bevelThickness: bevelSize,
        bevelSize,
        bevelSegments: 4,
        curveSegments: 16,
      })
    );
    // Girar para que quede plano sobre el eje XZ (grosor hacia +Y)
    extrudeGeo.rotateX(-Math.PI / 2);

    const rubberBody = new THREE.Mesh(extrudeGeo, rubberMat);
    rubberBody.position.y = bevelSize;
    padGroup.add(rubberBody);

    // Cara superior textil mate con mapeo UV limpio 1:1
    const topShape = createRoundedRectShape(padWidth - 0.01, padDepth - 0.01, cornerRadius - 0.005);
    const topGeo = trackGeo(new THREE.ShapeGeometry(topShape, 16));
    normalizeShapeUVs(topGeo, padWidth - 0.01, padDepth - 0.01);
    topGeo.rotateX(-Math.PI / 2);

    const topMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.86,
        metalness: 0.0,
      })
    );
    const topMesh = new THREE.Mesh(topGeo, topMat);
    topMesh.position.y = padThickness + bevelSize * 2 + 0.0015;
    padGroup.add(topMesh);

    // Cargar imagen del cliente preservando proporción (cover) sin deformar
    let cancelled = false;
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (cancelled) return;
      const texCanvas = document.createElement("canvas");
      const cw = 1024;
      const ch = Math.round(cw * (padDepth / padWidth)); // 838px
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

        // Micro-trama textil muy sutil
        ctx.fillStyle = "rgba(0, 0, 0, 0.018)";
        for (let y = 0; y < ch; y += 3) {
          ctx.fillRect(0, y, cw, 1);
        }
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
          <Box className="h-3.5 w-3.5 text-[#EA580C]" />
          <span>Vista previa Mousepad 3D</span>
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
            <RotateCw className="h-3 w-3 text-[#EA580C]" />
            <span>Arrastra para girar 360°</span>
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
        * Vista previa referencial aproximada (22×18 cm, base de goma antideslizante). Los tonos y proporciones pueden variar ligeramente según pantalla y técnica.
      </p>
    </div>
  );
}
