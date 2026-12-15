import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Box, Hand, Pause, Play, RotateCw } from 'lucide-react';
import { GARMENT_COLORS, brandStyle } from '../data/theme';
import { GARMENTS, type GarmentDef, type GarmentId } from '../data/garments';

type ViewId = 'frente' | 'tres' | 'perfil' | 'reverso';

const VIEWS: { id: ViewId; label: string; yaw: number }[] = [
  { id: 'frente', label: 'Frente', yaw: 0 },
  { id: 'tres', label: '3/4', yaw: 0.62 },
  { id: 'perfil', label: 'Perfil', yaw: Math.PI / 2 },
  { id: 'reverso', label: 'Reverso', yaw: Math.PI },
];

/* ------------------------------------------------------------------ */
/* Geometría de las prendas                                            */
/* ------------------------------------------------------------------ */

function extrude(shape: THREE.Shape, depth: number) {
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.24,
    bevelSize: 0.26,
    bevelOffset: 0,
    bevelSegments: 4,
    curveSegments: 16,
  });
  geometry.center();
  geometry.computeVertexNormals();
  return geometry;
}

function shapeCamiseta() {
  const s = new THREE.Shape();
  s.moveTo(-1.12, 2.46);
  s.quadraticCurveTo(0, 1.96, 1.12, 2.46);
  s.lineTo(2.1, 2.4);
  s.quadraticCurveTo(2.74, 2.06, 3.06, 1.34);
  s.lineTo(2.5, 0.4);
  s.quadraticCurveTo(2.08, 0.72, 1.74, 1.0);
  s.lineTo(1.6, -2.55);
  s.lineTo(-1.6, -2.55);
  s.lineTo(-1.74, 1.0);
  s.quadraticCurveTo(-2.08, 0.72, -2.5, 0.4);
  s.lineTo(-3.06, 1.34);
  s.quadraticCurveTo(-2.74, 2.06, -2.1, 2.4);
  s.closePath();
  return s;
}

function shapeHoodie() {
  const s = new THREE.Shape();
  s.moveTo(-1.0, 2.6);
  s.quadraticCurveTo(0, 2.3, 1.0, 2.6);
  s.lineTo(2.14, 2.5);
  s.quadraticCurveTo(2.98, 2.18, 3.3, 1.06);
  s.lineTo(3.0, -0.6);
  s.quadraticCurveTo(2.4, -0.24, 1.9, 0.56);
  s.lineTo(1.8, -3.25);
  s.lineTo(-1.8, -3.25);
  s.lineTo(-1.9, 0.56);
  s.quadraticCurveTo(-2.4, -0.24, -3.0, -0.6);
  s.lineTo(-3.3, 1.06);
  s.quadraticCurveTo(-2.98, 2.18, -2.14, 2.5);
  s.closePath();
  return s;
}

function shapeTank() {
  const s = new THREE.Shape();
  s.moveTo(-1.0, 2.62);
  s.quadraticCurveTo(0, 2.04, 1.0, 2.62);
  s.lineTo(1.5, 2.74);
  s.quadraticCurveTo(2.16, 1.7, 1.66, 0.6);
  s.lineTo(1.56, -2.6);
  s.lineTo(-1.56, -2.6);
  s.lineTo(-1.66, 0.6);
  s.quadraticCurveTo(-2.16, 1.7, -1.5, 2.74);
  s.closePath();
  return s;
}

function shapeLeggings() {
  const s = new THREE.Shape();
  s.moveTo(-1.45, 2.85);
  s.lineTo(1.45, 2.85);
  s.quadraticCurveTo(1.74, 1.9, 1.62, 1.1);
  s.lineTo(1.2, -2.95);
  s.lineTo(0.42, -2.95);
  s.quadraticCurveTo(0.3, -1.1, 0, -0.14);
  s.quadraticCurveTo(-0.3, -1.1, -0.42, -2.95);
  s.lineTo(-1.2, -2.95);
  s.lineTo(-1.62, 1.1);
  s.quadraticCurveTo(-1.74, 1.9, -1.45, 2.85);
  s.closePath();
  return s;
}

function shapeShorts() {
  const s = new THREE.Shape();
  s.moveTo(-1.5, 2.4);
  s.lineTo(1.5, 2.4);
  s.quadraticCurveTo(1.82, 1.6, 1.76, 1.0);
  s.lineTo(1.6, -0.8);
  s.lineTo(0.52, -0.8);
  s.quadraticCurveTo(0.36, -0.2, 0, 0.18);
  s.quadraticCurveTo(-0.36, -0.2, -0.52, -0.8);
  s.lineTo(-1.6, -0.8);
  s.lineTo(-1.76, 1.0);
  s.quadraticCurveTo(-1.82, 1.6, -1.5, 2.4);
  s.closePath();
  return s;
}

function roundedRectShape(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

/* ------------------------------------------------------------------ */
/* Texturas                                                            */
/* ------------------------------------------------------------------ */

function fabricTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const image = ctx.createImageData(size, size);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const i = (y * size + x) * 4;
      const weave = ((x >> 1) + (y >> 1)) % 2 === 0 ? 14 : -14;
      const n = 128 + weave + (Math.random() * 34 - 17);
      image.data[i] = n;
      image.data[i + 1] = n;
      image.data[i + 2] = n;
      image.data[i + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(4, 4);
  return texture;
}

function badgeTexture(label: string, accent: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 144;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.clearRect(0, 0, 512, 144);
  const r = 28;
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.moveTo(r, 0);
  ctx.lineTo(512 - r, 0);
  ctx.quadraticCurveTo(512, 0, 512, r);
  ctx.lineTo(512, 144 - r);
  ctx.quadraticCurveTo(512, 144, 512 - r, 144);
  ctx.lineTo(r, 144);
  ctx.quadraticCurveTo(0, 144, 0, 144 - r);
  ctx.lineTo(0, r);
  ctx.quadraticCurveTo(0, 0, r, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#0A0A0B';
  ctx.font = 'bold 62px Arial Black, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label.toUpperCase().slice(0, 9), 256, 78);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

/** Estampa grande para la espalda: texto con borde para que sirva en cualquier color. */
function printTexture(label: string, accent: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 176;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.clearRect(0, 0, 512, 176);
  const text = label.toUpperCase().slice(0, 14);
  let size = 104;
  ctx.font = `bold ${size}px Arial Black, Arial, sans-serif`;
  while (size > 40 && ctx.measureText(text).width > 440) {
    size -= 6;
    ctx.font = `bold ${size}px Arial Black, Arial, sans-serif`;
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(0,0,0,0.9)';
  ctx.lineWidth = 12;
  ctx.strokeText(text, 256, 76);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(text, 256, 76);
  ctx.fillStyle = accent;
  ctx.fillRect(186, 138, 140, 12);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function shadowTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, 'rgba(0,0,0,0.55)');
  gradient.addColorStop(0.5, 'rgba(0,0,0,0.18)');
  gradient.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

/* ------------------------------------------------------------------ */
/* Construcción de la prenda                                           */
/* ------------------------------------------------------------------ */

interface Rig {
  group: THREE.Group;
  colorMats: THREE.MeshStandardMaterial[];
  accentMats: THREE.MeshStandardMaterial[];
  bottom: number;
  top: number;
  frontZ: number;
  dispose: () => void;
}

function buildRig(id: GarmentId, color: string, accent: string, brandLabel: string): Rig {
  const group = new THREE.Group();
  const colorMats: THREE.MeshStandardMaterial[] = [];
  const accentMats: THREE.MeshStandardMaterial[] = [];
  const disposables: Array<{ dispose: () => void }> = [];

  const bump = fabricTexture();
  if (bump) disposables.push(bump);

  const base = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.88,
    metalness: 0.02,
    bumpMap: bump ?? undefined,
    bumpScale: 0.012,
  });
  const edge = new THREE.MeshStandardMaterial({ color, roughness: 0.7, metalness: 0.05 });
  const detail = new THREE.MeshStandardMaterial({ color, roughness: 0.8, metalness: 0.03 });
  colorMats.push(base, edge, detail);
  disposables.push(base, edge, detail);

  let shape: THREE.Shape;
  let depth: number;

  if (id === 'hoodie') {
    shape = shapeHoodie();
    depth = 1.35;
  } else if (id === 'tank') {
    shape = shapeTank();
    depth = 0.86;
  } else if (id === 'leggings') {
    shape = shapeLeggings();
    depth = 1.02;
  } else if (id === 'shorts') {
    shape = shapeShorts();
    depth = 1.12;
  } else {
    shape = shapeCamiseta();
    depth = 1.04;
  }

  const bodyGeo = extrude(shape, depth);
  disposables.push(bodyGeo);

  const body = new THREE.Mesh(bodyGeo, bodyGeo.groups.length > 1 ? [base, edge] : base);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  const box = new THREE.Box3().setFromObject(group);
  const top = box.max.y;
  const bottom = box.min.y;
  const frontZ = box.max.z;

  const addMesh = (geo: THREE.BufferGeometry, mat: THREE.Material, position: [number, number, number]) => {
    disposables.push(geo);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...position);
    mesh.castShadow = true;
    group.add(mesh);
    return mesh;
  };

  // --- capucha (hoodie) ---
  if (id === 'hoodie') {
    const hoodGeo = new THREE.SphereGeometry(1.32, 44, 30, Math.PI * 0.75, Math.PI * 1.5, 0.1, Math.PI * 0.64);
    const hood = addMesh(hoodGeo, new THREE.MeshStandardMaterial({ color, roughness: 0.9, side: THREE.DoubleSide }), [0, top - 0.6, -0.42]);
    hood.scale.set(1, 1.02, 1.18);
    colorMats.push(hood.material as THREE.MeshStandardMaterial);
    disposables.push(hood.material);

    // bolsillo canguro
    const pocketGeo = new THREE.ExtrudeGeometry(roundedRectShape(2.5, 1.05, 0.28), {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.06,
      bevelSize: 0.07,
      bevelSegments: 3,
      curveSegments: 10,
    });
    pocketGeo.center();
    const pocket = addMesh(pocketGeo, detail, [0, bottom + 1.15, frontZ - 0.06]);
    pocket.receiveShadow = true;

    // cordones
    [-0.34, 0.34].forEach((x) => {
      const cordGeo = new THREE.CylinderGeometry(0.05, 0.05, 1.05, 10);
      addMesh(cordGeo, detail, [x, top - 1.1, frontZ - 0.28]);
      const tipGeo = new THREE.CylinderGeometry(0.075, 0.075, 0.16, 10);
      addMesh(tipGeo, edge, [x, top - 1.66, frontZ - 0.28]);
    });

    // forro interior oscuro de la capucha
    const liningGeo = hoodGeo.clone();
    const liningMat = new THREE.MeshStandardMaterial({ color: '#141417', roughness: 0.95, side: THREE.DoubleSide });
    const lining = addMesh(liningGeo, liningMat, [0, top - 0.6, -0.42]);
    lining.scale.set(0.9, 0.92, 1.06);
    disposables.push(liningMat);
  }

  // --- cuello (camiseta / tank) ---
  if (id === 'camiseta' || id === 'tank') {
    const collarGeo = new THREE.TorusGeometry(1.02, 0.1, 12, 56);
    const collar = addMesh(collarGeo, detail, [0, top - 0.28, 0.02]);
    collar.rotation.x = Math.PI / 2;
    collar.scale.set(1.06, 0.78, 1);
  }

  // --- cintura (leggings / shorts) ---
  if (id === 'leggings' || id === 'shorts') {
    const bandGeo = new THREE.ExtrudeGeometry(roundedRectShape(id === 'leggings' ? 2.95 : 3.05, 0.5, 0.2), {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.06,
      bevelSegments: 3,
      curveSegments: 8,
    });
    bandGeo.center();
    addMesh(bandGeo, detail, [0, top - 0.34, frontZ - 0.06]);
  }

  // --- dobladillos / puños (canalé) ---
  const addHem = (w: number, h: number, x: number, y: number) => {
    const geo = new THREE.BoxGeometry(w, h, frontZ * 2 + 0.06);
    addMesh(geo, detail, [x, y, 0]);
  };

  if (id === 'hoodie') addHem(3.64, 0.46, 0, bottom + 0.22);
  if (id === 'camiseta') addHem(3.26, 0.4, 0, bottom + 0.19);
  if (id === 'tank') addHem(3.18, 0.34, 0, bottom + 0.16);
  if (id === 'leggings') {
    addHem(0.84, 0.3, -0.81, bottom + 0.14);
    addHem(0.84, 0.3, 0.81, bottom + 0.14);
  }
  if (id === 'shorts') {
    addHem(1.14, 0.3, -1.06, bottom + 0.14);
    addHem(1.14, 0.3, 1.06, bottom + 0.14);
  }

  // --- estampa en la espalda ---
  if (id === 'hoodie' || id === 'camiseta' || id === 'tank') {
    const printTex = printTexture(brandLabel, accent);
    if (printTex) {
      disposables.push(printTex);
      const printGeo = new THREE.PlaneGeometry(2.5, 0.72);
      disposables.push(printGeo);
      const printMat = new THREE.MeshBasicMaterial({ map: printTex, transparent: true, depthWrite: false });
      disposables.push(printMat);
      const printMesh = new THREE.Mesh(printGeo, printMat);
      printMesh.position.set(0, id === 'hoodie' ? top - 2.4 : top - 1.55, -frontZ - 0.03);
      printMesh.rotation.y = Math.PI;
      group.add(printMesh);
    }
  }

  // --- etiqueta de marca ---
  const badge = badgeTexture(brandLabel, accent);
  if (badge) {
    disposables.push(badge);
    const badgeGeo = new THREE.PlaneGeometry(1.24, 0.35);
    disposables.push(badgeGeo);
    const badgeMat = new THREE.MeshBasicMaterial({ map: badge, transparent: true });
    disposables.push(badgeMat);
    const y = id === 'leggings' || id === 'shorts' ? top - 1.0 : top - 1.55;
    const x = id === 'leggings' || id === 'shorts' ? 0.62 : 0.66;
    const mesh = new THREE.Mesh(badgeGeo, badgeMat);
    mesh.position.set(x, y, frontZ + 0.015);
    group.add(mesh);
  }

  const dispose = () => {
    disposables.forEach((item) => item.dispose());
  };

  return { group, colorMats, accentMats, bottom, top, frontZ, dispose };
}

/* ------------------------------------------------------------------ */
/* Componente                                                          */
/* ------------------------------------------------------------------ */

interface StudioProps {
  initial?: GarmentId;
  className?: string;
  /** Versión compacta (para el modal de producto). */
  compact?: boolean;
  /** Oculta el selector de prendas: muestra solo la prenda elegida. */
  hidePicker?: boolean;
  /** Notifica qué prenda está seleccionada (para el panel editorial). */
  onChange?: (def: GarmentDef) => void;
}

export default function GarmentStudio({
  initial = 'hoodie',
  className = '',
  compact = false,
  hidePicker = false,
  onChange,
}: StudioProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    rig: Rig | null;
    accentLight: THREE.PointLight;
    ring: THREE.Mesh;
    stage: THREE.Group;
    colorMats: THREE.MeshStandardMaterial[];
    targetColor: THREE.Color;
    currentColor: THREE.Color;
    yaw: number;
    pitch: number;
    dist: number;
    yawTarget: number;
    pitchTarget: number;
    distTarget: number;
    userZoomed: boolean;
    baseY: number;
    velocity: number;
    dragging: boolean;
    lastX: number;
    lastY: number;
    idle: number;
    autoRotate: boolean;
    visible: boolean;
    raf: number;
  } | null>(null);

  const [garment, setGarment] = useState<GarmentId>(initial);
  const [color, setColor] = useState(GARMENT_COLORS[0].color);
  const [view, setView] = useState<ViewId>('frente');
  const [autoRotate, setAutoRotate] = useState(true);
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState(0);
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  const initialDist = useRef(13.5);
  const onChangeRef = useRef(onChange);
  const fitRef = useRef<((animateMove: boolean) => void) | null>(null);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const def = GARMENTS.find((item) => item.id === garment) ?? GARMENTS[0];
  const style = brandStyle(def.brand);

  /* --- montaje de la escena --- */
  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      setFailed(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(mount.clientWidth || 640, mount.clientHeight || 480);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.touchAction = 'pan-y';
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, (mount.clientWidth || 640) / (mount.clientHeight || 480), 0.1, 120);
    camera.position.set(0, 1.2, 13);

    scene.add(new THREE.HemisphereLight(0xffffff, 0xd7d7d0, 1.05));

    const key = new THREE.DirectionalLight(0xffffff, 2.1);
    key.position.set(5.5, 8, 6.5);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.left = -9;
    key.shadow.camera.right = 9;
    key.shadow.camera.top = 9;
    key.shadow.camera.bottom = -9;
    key.shadow.camera.near = 0.5;
    key.shadow.camera.far = 40;
    key.shadow.bias = -0.0012;
    key.shadow.normalBias = 0.025;
    scene.add(key);

    const fill = new THREE.DirectionalLight(0xffffff, 0.55);
    fill.position.set(-7, 3, -4);
    scene.add(fill);

    const accentLight = new THREE.PointLight(style.color, 26, 34, 2);
    accentLight.position.set(-4.6, 1.6, -5);
    scene.add(accentLight);

    // escenario
    const stage = new THREE.Group();
    const platformGeo = new THREE.CylinderGeometry(3.5, 3.5, 0.2, 96);
    const platformMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.65, metalness: 0.02 });
    const platform = new THREE.Mesh(platformGeo, platformMat);
    platform.receiveShadow = true;
    stage.add(platform);

    const ringGeo = new THREE.TorusGeometry(3.5, 0.055, 12, 140);
    const ringMat = new THREE.MeshBasicMaterial({ color: style.color });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.1;
    stage.add(ring);

    const shadowTex = shadowTexture();
    const shadowGeo = new THREE.CircleGeometry(3.1, 64);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex ?? undefined,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });
    const contact = new THREE.Mesh(shadowGeo, shadowMat);
    contact.rotation.x = -Math.PI / 2;
    contact.position.y = 0.11;
    stage.add(contact);

    stage.position.y = -3.6;
    scene.add(stage);

    const engine = {
      renderer,
      scene,
      camera,
      rig: null as Rig | null,
      accentLight,
      ring,
      stage,
      colorMats: [] as THREE.MeshStandardMaterial[],
      targetColor: new THREE.Color(GARMENT_COLORS[0].color),
      currentColor: new THREE.Color(GARMENT_COLORS[0].color),
      yaw: 0.55,
      pitch: 0.14,
      dist: 13.5,
      yawTarget: 0.55,
      pitchTarget: 0.14,
      distTarget: 13.5,
      userZoomed: false,
      baseY: 0,
      velocity: 0,
      dragging: false,
      lastX: 0,
      lastY: 0,
      idle: 0,
      autoRotate: true,
      visible: true,
      raf: 0,
    };
    engineRef.current = engine;

    const mountRig = (id: GarmentId, col: string, accent: string, brandLabel: string) => {
      if (engine.rig) {
        scene.remove(engine.rig.group);
        engine.rig.dispose();
      }
      const rig = buildRig(id, col, accent, brandLabel);
      const baseY = 0.27 - rig.bottom;
      rig.group.position.y = baseY;
      scene.add(rig.group);
      engine.rig = rig;
      engine.baseY = baseY;
      engine.colorMats = rig.colorMats;
      engine.stage.position.y = rig.bottom + baseY - 0.24;
    };

    const initialDef = GARMENTS.find((item) => item.id === initial) ?? GARMENTS[0];
    mountRig(initial, GARMENT_COLORS[0].color, brandStyle(initialDef.brand).color, initialDef.brand);
    onChangeRef.current?.(initialDef);

    /** Encuadra la cámara para que entre toda la prenda (según su tamaño real). */
    const fitCamera = (animateMove: boolean) => {
      const rig = engine.rig;
      if (!rig) return;
      const box = new THREE.Box3().setFromObject(rig.group);
      const halfH = Math.max(0.8, (box.max.y - box.min.y) / 2);
      const halfW = Math.max(0.8, (box.max.x - box.min.x) / 2);
      const vFov = (camera.fov * Math.PI) / 180;
      const dV = (halfH * 1.38) / Math.tan(vFov / 2);
      const dH = (halfW * 1.5) / (Math.tan(vFov / 2) * Math.max(0.4, camera.aspect));
      const dist = Math.min(30, Math.max(9, Math.max(dV, dH)));
      initialDist.current = dist;
      engine.distTarget = dist;
      if (!animateMove) engine.dist = dist;
    };
    fitRef.current = fitCamera;
    fitCamera(false);

    /* --- interacción --- */
    const el = renderer.domElement;

    const onPointerDown = (event: PointerEvent) => {
      engine.dragging = true;
      engine.lastX = event.clientX;
      engine.lastY = event.clientY;
      engine.velocity = 0;
      engine.idle = 0;
      el.setPointerCapture(event.pointerId);
      el.style.cursor = 'grabbing';
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!engine.dragging) return;
      const dx = event.clientX - engine.lastX;
      const dy = event.clientY - engine.lastY;
      engine.lastX = event.clientX;
      engine.lastY = event.clientY;
      engine.yawTarget += dx * 0.0085;
      engine.pitchTarget = Math.max(-0.45, Math.min(0.7, engine.pitchTarget + dy * 0.004));
      engine.velocity = dx * 0.0085;
      engine.idle = 0;
    };

    const onPointerUp = (event: PointerEvent) => {
      engine.dragging = false;
      engine.idle = 0;
      if (el.hasPointerCapture(event.pointerId)) el.releasePointerCapture(event.pointerId);
      el.style.cursor = 'grab';
    };

    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      engine.userZoomed = true;
      engine.distTarget = Math.max(8, Math.min(30, engine.distTarget + event.deltaY * 0.012));
    };

    el.style.cursor = 'grab';
    el.addEventListener('pointerdown', onPointerDown);
    el.addEventListener('pointermove', onPointerMove);
    el.addEventListener('pointerup', onPointerUp);
    el.addEventListener('pointercancel', onPointerUp);
    el.addEventListener('wheel', onWheel, { passive: false });

    /* --- resize --- */
    const resize = () => {
      const w = mount.clientWidth || 640;
      const h = mount.clientHeight || 480;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      // si el usuario no hizo zoom a mano, re-encuadramos la prenda
      if (!engine.userZoomed) fitCamera(false);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(mount);

    /* --- visibilidad (pausa el render fuera de pantalla) --- */
    const io = new IntersectionObserver(
      (entries) => entries.forEach((entry) => (engine.visible = entry.isIntersecting)),
      { threshold: 0.02 },
    );
    io.observe(mount);

    /* --- bucle --- */
    const clock = new THREE.Clock();
    const tick = () => {
      engine.raf = requestAnimationFrame(tick);
      const dt = Math.min(clock.getDelta(), 0.05);
      if (!engine.visible) return;

      engine.idle += dt;

      if (!engine.dragging) {
        if (Math.abs(engine.velocity) > 0.0004) {
          engine.yawTarget += engine.velocity;
          engine.velocity *= 0.93;
        } else if (engine.autoRotate && engine.idle > 1.2) {
          engine.yawTarget += dt * 0.16;
        }
      }

      engine.yaw += (engine.yawTarget - engine.yaw) * 0.14;
      engine.pitch += (engine.pitchTarget - engine.pitch) * 0.12;
      engine.dist += (engine.distTarget - engine.dist) * 0.1;

      const lookY = engine.rig ? engine.rig.group.position.y + 0.4 : 0.4;
      camera.position.set(
        engine.dist * Math.cos(engine.pitch) * Math.sin(engine.yaw),
        engine.dist * Math.sin(engine.pitch) + lookY,
        engine.dist * Math.cos(engine.pitch) * Math.cos(engine.yaw),
      );
      camera.lookAt(0, lookY, 0);

      engine.currentColor.lerp(engine.targetColor, 0.12);
      engine.colorMats.forEach((mat, index) => {
        mat.color.copy(engine.currentColor);
        if (index === 1) mat.color.multiplyScalar(0.58);
        if (index === 2) mat.color.multiplyScalar(0.82);
      });

      if (engine.rig) engine.rig.group.position.y = engine.baseY + Math.sin(clock.elapsedTime * 1.1) * 0.05;

      renderer.render(scene, camera);
    };
    tick();

    // primera frame -> marcamos como listo
    requestAnimationFrame(() => {
      setProgress(100);
      setTimeout(() => setReady(true), 260);
    });

    let progressTimer = 0;
    let p = 0;
    const progressInterval = window.setInterval(() => {
      p = Math.min(92, p + 11 + Math.random() * 16);
      setProgress(Math.round(p));
      if (p >= 92) window.clearInterval(progressInterval);
    }, 90);

    progressTimer = window.setTimeout(() => window.clearInterval(progressInterval), 1400);

    return () => {
      window.clearInterval(progressInterval);
      window.clearTimeout(progressTimer);
      cancelAnimationFrame(engine.raf);
      observer.disconnect();
      io.disconnect();
      el.removeEventListener('pointerdown', onPointerDown);
      el.removeEventListener('pointermove', onPointerMove);
      el.removeEventListener('pointerup', onPointerUp);
      el.removeEventListener('pointercancel', onPointerUp);
      el.removeEventListener('wheel', onWheel);
      engine.rig?.dispose();
      platformGeo.dispose();
      platformMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      shadowTex?.dispose();
      renderer.dispose();
      fitRef.current = null;
      if (el.parentNode === mount) mount.removeChild(el);
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* --- cambiar de prenda --- */
  const selectGarment = useCallback((id: GarmentId) => {
    if (id === garment) return;
    setPending(true);
    setReady(false);
    setProgress(18);
    window.setTimeout(() => {
      const next = GARMENTS.find((item) => item.id === id) ?? GARMENTS[0];
      const engine = engineRef.current;
      const col = GARMENT_COLORS.find((c) => c.color === color)?.color ?? color;
      if (engine) {
        const rig = buildRig(next.id, col, brandStyle(next.brand).color, next.brand);
        if (engine.rig) {
          engine.scene.remove(engine.rig.group);
          engine.rig.dispose();
        }
        const baseY = 0.27 - rig.bottom;
        rig.group.position.y = baseY;
        engine.scene.add(rig.group);
        engine.rig = rig;
        engine.baseY = baseY;
        engine.colorMats = rig.colorMats;
        engine.stage.position.y = rig.bottom + baseY - 0.24;
        engine.currentColor.set(col);
        engine.targetColor.set(col);
        engine.userZoomed = false;
        fitRef.current?.(true);
      }
      setGarment(id);
      onChangeRef.current?.(next);
      setProgress(70);
      window.setTimeout(() => {
        setProgress(100);
        setReady(true);
        setPending(false);
      }, 240);
    }, 380);
  }, [garment, color]);

  /* --- color --- */
  const selectColor = (value: string) => {
    setColor(value);
    const engine = engineRef.current;
    if (engine) engine.targetColor.set(value);
  };

  /* --- vistas --- */
  const selectView = (id: ViewId) => {
    const target = VIEWS.find((item) => item.id === id);
    const engine = engineRef.current;
    if (!target || !engine) return;
    setView(id);
    const twoPi = Math.PI * 2;
    let dest = target.yaw;
    while (dest - engine.yawTarget > Math.PI) dest -= twoPi;
    while (dest - engine.yawTarget < -Math.PI) dest += twoPi;
    engine.yawTarget = dest;
    engine.velocity = 0;
    engine.idle = 0;
  };

  const toggleAuto = () => {
    const engine = engineRef.current;
    setAutoRotate((current) => {
      if (engine) engine.autoRotate = !current;
      return !current;
    });
    if (engine) engine.idle = 0;
  };

  const resetView = () => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.yawTarget = 0.55;
    engine.pitchTarget = 0.14;
    engine.distTarget = initialDist.current;
    engine.velocity = 0;
    setView('frente');
  };

  return (
    <div className={`flex flex-col overflow-hidden border border-black/10 bg-white ${className}`}>
      {/* lienzo 3D */}
      <div
        className={`relative overflow-hidden bg-[linear-gradient(180deg,#ffffff_0%,#f4f4f2_55%,#ececea_100%)] ${
          compact ? 'h-[300px] sm:h-[380px] lg:h-[420px]' : 'h-[420px] sm:h-[520px] lg:h-[620px]'
        }`}
      >
        <div ref={mountRef} className="absolute inset-0" aria-label="Visor 3D de la prenda" />

        {/* cargando */}
        {(!ready || pending) && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-white/85 backdrop-blur-[3px]">
            <span className="flex h-12 w-12 items-center justify-center rounded-full border border-black/15 bg-white">
              <Box className="h-5 w-5 animate-spin" style={{ animationDuration: '1.6s' }} />
            </span>
            <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-black/55">
              {pending ? `Montando ${def.label}` : 'Compilando modelo 3D'}
            </p>
            <div className="h-px w-52 bg-black/10">
              <div className="h-full bg-black transition-all duration-200" style={{ width: `${progress}%` }} />
            </div>
            <span className="text-[10px] tabular-nums text-black/35">{progress}%</span>
          </div>
        )}

        {/* error WebGL */}
        {failed && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-white px-8 text-center">
            <p className="font-display text-2xl">TU NAVEGADOR NO SOPORTA 3D</p>
            <p className="max-w-sm text-sm text-black/55">
              Activá la aceleración por hardware o probá en Chrome, Edge o Safari recientes para girar la prenda.
            </p>
          </div>
        )}

        {/* HUD superior */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between p-4 sm:p-5">
          <div className="pointer-events-auto flex items-center gap-2 bg-white/85 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.18em] backdrop-blur">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: style.color }} />
            {style.name} / {style.tagline}
          </div>
          <div className="pointer-events-auto hidden items-center gap-2 bg-white/85 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.18em] text-black/50 backdrop-blur sm:flex">
            <Hand className="h-3.5 w-3.5" /> Arrastra · rueda para zoom
          </div>
        </div>

        {/* controles laterales */}
        <div className="absolute right-3 top-1/2 z-10 flex -translate-y-1/2 flex-col gap-2">
          <button
            onClick={toggleAuto}
            className={`flex h-10 w-10 items-center justify-center rounded-full border shadow-sm transition ${autoRotate ? 'border-black bg-black text-white' : 'border-black/15 bg-white text-black/60 hover:border-black'}`}
            aria-label={autoRotate ? 'Pausar rotación' : 'Rotar automáticamente'}
            title={autoRotate ? 'Pausar rotación' : 'Rotación automática'}
          >
            {autoRotate ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>
          
          <button
            onClick={resetView}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-black/15 bg-white text-black/60 shadow-sm transition hover:border-black hover:text-black"
            aria-label="Reiniciar vista"
            title="Reiniciar vista"
          >
            <RotateCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* panel de controles */}
      <div className="border-t border-black/10 bg-white px-3 py-4 sm:px-4">
        {/* prendas */}
        {!hidePicker && (
          <div className="lz-hide-scroll -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
            {GARMENTS.map((item) => {
              const itemStyle = brandStyle(item.brand);
              const active = item.id === garment;
              return (
                <button
                  key={item.id}
                  onClick={() => selectGarment(item.id)}
                  className={`group flex shrink-0 items-center gap-2 border px-3 py-2.5 text-[10px] font-bold uppercase tracking-[0.14em] transition ${
                    active ? 'border-black bg-black text-white' : 'border-black/15 bg-white text-black/55 hover:border-black hover:text-black'
                  }`}
                >
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: itemStyle.color }} />
                  {item.label}
                </button>
              );
            })}
          </div>
        )}

        <div className={`flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between ${hidePicker ? '' : 'mt-4 border-t border-black/10 pt-4'}`}>
          {/* ángulos */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 hidden text-[10px] font-bold uppercase tracking-[0.16em] text-black/40 sm:inline">
              Ángulo
            </span>
            {VIEWS.map((item) => (
              <button
                key={item.id}
                onClick={() => selectView(item.id)}
                className={`px-3 py-2 text-[10px] font-bold uppercase tracking-[0.16em] transition ${
                  view === item.id ? 'bg-black text-white' : 'bg-[#f3f3ef] text-black/55 hover:bg-black/10 hover:text-black'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* colores */}
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-2 sm:gap-x-2">
            <span className="mr-1 text-[10px] font-bold uppercase tracking-[0.16em] text-black/40">Color</span>
            {GARMENT_COLORS.map((swatch) => (
              <button
                key={swatch.key}
                onClick={() => selectColor(swatch.color)}
                title={swatch.label}
                aria-label={`Color ${swatch.label}`}
                className={`h-6 w-6 rounded-full border-2 transition-transform sm:h-7 sm:w-7 ${
                  color === swatch.color ? 'scale-110 border-black' : 'border-black/15 hover:scale-110'
                }`}
                style={{ backgroundColor: swatch.color }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
