import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

const HUBS = [
  { id: 'shenzhen', name: 'Shenzhen', coords: [22.54, 114.05] },
  { id: 'yiwu', name: 'Yiwu', coords: [29.3, 120.07] },
  { id: 'heihe', name: 'Heihe', coords: [50.24, 127.52] },
  { id: 'moscow', name: 'Moscow', coords: [55.75, 37.61] },
  { id: 'spb', name: 'St. Petersburg', coords: [59.93, 30.33] },
  { id: 'yekaterinburg', name: 'Yekaterinburg', coords: [56.83, 60.6] },
  { id: 'novosibirsk', name: 'Novosibirsk', coords: [55.0, 82.93] },
];

// Simplified geographic polygons [lon, lat] for crisp monochrome continent contrast
const FOCUS_POLYGONS = [
  // China mainland
  [
    [74, 39], [81, 47], [90, 48], [97, 43], [108, 42], [116, 45], [121, 53],
    [134, 48], [131, 42], [124, 40], [121, 36], [122, 31], [120, 26],
    [114, 22], [108, 21], [101, 21], [97, 25], [88, 27], [79, 31], [74, 36],
  ],
  // Russia & Northern Eurasia
  [
    [28, 60], [32, 69], [43, 68], [58, 70], [72, 72], [90, 74], [114, 73],
    [138, 71], [162, 69], [176, 65], [164, 59], [156, 51], [142, 54],
    [136, 44], [131, 43], [128, 50], [119, 50], [110, 49], [96, 50],
    [85, 50], [76, 54], [62, 52], [49, 47], [40, 44], [37, 47], [32, 52],
    [28, 56],
  ],
];

const EURASIA_POLYGONS = [
  // Europe & Scandinavia
  [
    [-9, 37], [-9, 43], [-2, 48], [4, 52], [9, 55], [11, 59], [5, 61],
    [14, 68], [26, 70], [30, 62], [28, 55], [24, 51], [29, 46], [26, 41],
    [20, 39], [15, 38], [12, 44], [6, 43], [0, 41], [-5, 36],
  ],
  // Central Asia, Middle East, India & SE Asia
  [
    [35, 36], [48, 46], [62, 52], [77, 53], [86, 49], [78, 36], [89, 27],
    [98, 24], [106, 21], [109, 13], [103, 2], [99, 8], [94, 17], [86, 22],
    [80, 9], [73, 19], [66, 25], [56, 26], [58, 21], [44, 13], [36, 28],
  ],
  // Japan & Korea
  [
    [126, 35], [129, 35], [130, 41], [126, 40],
  ],
  [
    [130, 31], [136, 34], [141, 38], [145, 44], [141, 45], [137, 37], [131, 33],
  ],
];

const OTHER_LAND_POLYGONS = [
  // Africa
  [
    [-17, 15], [-13, 28], [-5, 35], [10, 37], [25, 32], [33, 31], [43, 12],
    [51, 11], [41, -4], [35, -24], [20, -35], [14, -22], [9, -2], [2, 6],
    [-12, 6],
  ],
  // North America
  [
    [-166, 65], [-140, 70], [-110, 70], [-82, 64], [-60, 50], [-70, 42],
    [-81, 25], [-97, 26], [-90, 15], [-105, 19], [-117, 32], [-125, 49],
    [-148, 60],
  ],
  // South America
  [
    [-80, 9], [-62, 10], [-50, 0], [-35, -7], [-41, -22], [-54, -35],
    [-68, -54], [-74, -44], [-71, -18], [-81, -4],
  ],
  // Australia
  [
    [114, -22], [129, -14], [142, -12], [153, -27], [148, -38], [136, -35],
    [115, -34],
  ],
];

function pointInPolygon(lon, lat, polygon) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i][0];
    const yi = polygon[i][1];
    const xj = polygon[j][0];
    const yj = polygon[j][1];
    const intersects =
      yi > lat !== yj > lat &&
      lon < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-9) + xi;
    if (intersects) inside = !inside;
  }
  return inside;
}

function classifyLandTier(lat, lon) {
  for (let i = 0; i < FOCUS_POLYGONS.length; i++) {
    if (pointInPolygon(lon, lat, FOCUS_POLYGONS[i])) return 3;
  }
  for (let i = 0; i < EURASIA_POLYGONS.length; i++) {
    if (pointInPolygon(lon, lat, EURASIA_POLYGONS[i])) return 2;
  }
  for (let i = 0; i < OTHER_LAND_POLYGONS.length; i++) {
    if (pointInPolygon(lon, lat, OTHER_LAND_POLYGONS[i])) return 1;
  }
  return 0;
}

function latLonToVec3(latDeg, lonDeg, radius = 1) {
  const latRad = THREE.MathUtils.degToRad(latDeg);
  const lonRad = THREE.MathUtils.degToRad(lonDeg);
  const cosLat = Math.cos(latRad);
  return new THREE.Vector3(
    radius * cosLat * Math.sin(lonRad),
    radius * Math.sin(latRad),
    radius * cosLat * Math.cos(lonRad),
  );
}

function createCircleSpriteTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      0,
      size / 2,
      size / 2,
      size / 2,
    );
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.52, 'rgba(255, 255, 255, 0.92)');
    grad.addColorStop(0.82, 'rgba(255, 255, 255, 0.25)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

function isHubInRoutes(hubCoords, routes) {
  if (!Array.isArray(routes)) return false;
  return routes.some((route) => {
    const endpoints = [route.from, route.to];
    return endpoints.some(
      (pt) =>
        Array.isArray(pt) &&
        Math.abs(pt[0] - hubCoords[0]) < 0.2 &&
        Math.abs(pt[1] - hubCoords[1]) < 0.2,
    );
  });
}

function targetAnglesFromMode(mode) {
  const lat = mode?.cameraTarget?.lat ?? 42;
  const lon = mode?.cameraTarget?.lon ?? 90;
  return {
    rotX: THREE.MathUtils.clamp(THREE.MathUtils.degToRad(lat) * 0.78, -0.95, 0.95),
    rotY: -THREE.MathUtils.degToRad(lon),
  };
}

export default function FulfillmentGlobeCanvas({ mode, modes }) {
  const hostRef = useRef(null);
  const [webglError, setWebglError] = useState(false);

  const stateRef = useRef({
    scene: null,
    camera: null,
    renderer: null,
    globeGroup: null,
    routesGroup: null,
    couriers: [],
    hubRecords: [],
    targetRot: targetAnglesFromMode(mode),
    currentRot: targetAnglesFromMode(mode),
    dragging: false,
    userOverride: false,
    lastPointer: { x: 0, y: 0 },
    velocity: { x: 0, y: 0 },
    isInView: true,
    isDocVisible: typeof document === 'undefined' ? true : !document.hidden,
    reducedMotion: false,
    rafId: null,
    clock: null,
    elapsed: 0,
    lastFrameTime: 0,
    disposed: false,
    lastBuiltMode: null,
    renderOnce: null,
    rebuildRoutes: null,
  });

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    const state = stateRef.current;
    state.disposed = false;
    state.reducedMotion = Boolean(
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
    );

    const initialAngles = targetAnglesFromMode(mode);
    state.targetRot = { ...initialAngles };
    state.currentRot = { ...initialAngles };

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return undefined;
    }

    const width = Math.max(host.clientWidth || 300, 1);
    const height = Math.max(host.clientHeight || 300, 1);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height, false);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.touchAction = 'none';
    host.innerHTML = '';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(0, 0, 3.15);

    const ambient = new THREE.AmbientLight(0xffffff, 0.68);
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.15);
    keyLight.position.set(3.2, 2.4, 3.5);
    const rimLight = new THREE.DirectionalLight(0xd4d4d8, 0.52);
    rimLight.position.set(-3.0, -1.2, -2.5);
    scene.add(ambient, keyLight, rimLight);

    const globeGroup = new THREE.Group();
    globeGroup.rotation.order = 'XYZ';
    globeGroup.rotation.set(state.currentRot.rotX, state.currentRot.rotY, 0);
    scene.add(globeGroup);

    const disposables = {
      geometries: [],
      materials: [],
      textures: [],
    };

    // 1. Monochrome dark globe core
    const coreGeo = new THREE.SphereGeometry(1, 36, 36);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x0c0c10,
      roughness: 0.92,
      metalness: 0.08,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    globeGroup.add(coreMesh);
    disposables.geometries.push(coreGeo);
    disposables.materials.push(coreMat);

    // 2. Subtle Yandex Market burgundy-flame Fresnel backside rim halo
    const haloGeo = new THREE.SphereGeometry(1.12, 36, 36);
    const haloMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uColor: { value: new THREE.Color(0xc42847) },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          vNormal = normalize(normalMatrix * normal);
          vViewPos = -mvPosition.xyz;
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          vec3 n = normalize(vNormal);
          vec3 v = normalize(vViewPos);
          float backFacing = clamp(-dot(n, v), 0.0, 1.0);
          float glow = pow(backFacing, 2.2) * 1.35;
          gl_FragColor = vec4(uColor, clamp(glow, 0.0, 0.36));
        }
      `,
    });
    const haloMesh = new THREE.Mesh(haloGeo, haloMat);
    globeGroup.add(haloMesh);
    disposables.geometries.push(haloGeo);
    disposables.materials.push(haloMat);

    // 3. Procedural Fibonacci sphere dot-matrix (1,800 points — smooth 60fps on Retina)
    const dotCount = 1800;
    const dotPositions = new Float32Array(dotCount * 3);
    const dotColors = new Float32Array(dotCount * 3);
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    const colorOcean = new THREE.Color(0x3f3f46);
    const colorOtherLand = new THREE.Color(0x71717a);
    const colorEurasia = new THREE.Color(0xc4c4cc);
    const colorFocus = new THREE.Color(0xf4f4f5);

    for (let i = 0; i < dotCount; i++) {
      const ny = 1 - (i / (dotCount - 1)) * 2;
      const rAtY = Math.sqrt(Math.max(0, 1 - ny * ny));
      const theta = goldenAngle * i;
      const nx = Math.cos(theta) * rAtY;
      const nz = Math.sin(theta) * rAtY;

      const rad = 1.006;
      dotPositions[i * 3] = nx * rad;
      dotPositions[i * 3 + 1] = ny * rad;
      dotPositions[i * 3 + 2] = nz * rad;

      const lat = THREE.MathUtils.radToDeg(Math.asin(THREE.MathUtils.clamp(ny, -1, 1)));
      const lon = THREE.MathUtils.radToDeg(Math.atan2(nx, nz));
      const tier = classifyLandTier(lat, lon);
      const chosen =
        tier === 3
          ? colorFocus
          : tier === 2
            ? colorEurasia
            : tier === 1
              ? colorOtherLand
              : colorOcean;

      dotColors[i * 3] = chosen.r;
      dotColors[i * 3 + 1] = chosen.g;
      dotColors[i * 3 + 2] = chosen.b;
    }

    const dotTexture = createCircleSpriteTexture();
    const dotGeo = new THREE.BufferGeometry();
    dotGeo.setAttribute('position', new THREE.BufferAttribute(dotPositions, 3));
    dotGeo.setAttribute('color', new THREE.BufferAttribute(dotColors, 3));
    const dotMat = new THREE.PointsMaterial({
      size: 0.026,
      vertexColors: true,
      map: dotTexture,
      transparent: true,
      alphaTest: 0.08,
      sizeAttenuation: true,
    });
    const dotPoints = new THREE.Points(dotGeo, dotMat);
    globeGroup.add(dotPoints);
    disposables.geometries.push(dotGeo);
    disposables.materials.push(dotMat);
    disposables.textures.push(dotTexture);

    // 4. Subtle latitude / longitude graticule wireframe rings (opacity 0.08)
    const graticuleMat = new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.08,
    });
    disposables.materials.push(graticuleMat);

    const latitudes = [-60, -30, 0, 30, 60];
    latitudes.forEach((latDeg) => {
      const latRad = THREE.MathUtils.degToRad(latDeg);
      const ringR = Math.cos(latRad) * 1.003;
      const ringY = Math.sin(latRad) * 1.003;
      const pts = [];
      const segments = 72;
      for (let s = 0; s <= segments; s++) {
        const a = (s / segments) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.sin(a) * ringR, ringY, Math.cos(a) * ringR));
      }
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      disposables.geometries.push(geo);
      globeGroup.add(new THREE.Line(geo, graticuleMat));
    });

    for (let lonDeg = 0; lonDeg < 180; lonDeg += 30) {
      const lonRad = THREE.MathUtils.degToRad(lonDeg);
      const pts = [];
      const segments = 72;
      for (let s = 0; s <= segments; s++) {
        const a = (s / segments) * Math.PI * 2;
        const r = 1.003;
        pts.push(
          new THREE.Vector3(
            Math.cos(a) * Math.sin(lonRad) * r,
            Math.sin(a) * r,
            Math.cos(a) * Math.cos(lonRad) * r,
          ),
        );
      }
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      disposables.geometries.push(geo);
      globeGroup.add(new THREE.Line(geo, graticuleMat));
    }

    // 5. Key city beacon pins + pulsing tangential halos
    const pinGeo = new THREE.SphereGeometry(0.015, 14, 14);
    const ringGeo = new THREE.RingGeometry(0.022, 0.032, 28);
    disposables.geometries.push(pinGeo, ringGeo);

    const hubRecords = HUBS.map((hub, index) => {
      const pos = latLonToVec3(hub.coords[0], hub.coords[1], 1.012);
      const pinMat = new THREE.MeshBasicMaterial({ color: 0xd4d4d8 });
      const pinMesh = new THREE.Mesh(pinGeo, pinMat);
      pinMesh.position.copy(pos);

      const pulseMat = new THREE.MeshBasicMaterial({
        color: 0xfe4214,
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const pulseMesh = new THREE.Mesh(ringGeo, pulseMat);
      pulseMesh.position.copy(latLonToVec3(hub.coords[0], hub.coords[1], 1.014));
      pulseMesh.lookAt(pos.clone().multiplyScalar(2));

      globeGroup.add(pinMesh, pulseMesh);
      disposables.materials.push(pinMat, pulseMat);

      return {
        hub,
        phase: index * 0.55,
        pinMat,
        pulseMat,
        pulseMesh,
        active: false,
      };
    });

    // 6. Dynamic routes container
    const routesGroup = new THREE.Group();
    globeGroup.add(routesGroup);

    const courierGeo = new THREE.SphereGeometry(0.014, 10, 10);
    const courierHaloGeo = new THREE.SphereGeometry(0.026, 10, 10);
    disposables.geometries.push(courierGeo, courierHaloGeo);

    let routeDisposables = [];

    function disposeRouteObjects() {
      routeDisposables.forEach((item) => {
        if (item.geometry) item.geometry.dispose();
        if (item.material) item.material.dispose();
      });
      routeDisposables = [];
      while (routesGroup.children.length > 0) {
        routesGroup.remove(routesGroup.children[0]);
      }
      state.couriers = [];
    }

    function rebuildRoutes(activeMode) {
      disposeRouteObjects();
      const activeRoutes = activeMode?.routes || [];

      hubRecords.forEach((rec) => {
        rec.active = isHubInRoutes(rec.hub.coords, activeRoutes);
        rec.pinMat.color.setHex(rec.active ? 0xfe4214 : 0x71717a);
        rec.pulseMesh.scale.setScalar(rec.active ? 1.4 : 1.0);
        rec.pulseMat.opacity = rec.active ? 0.65 : 0.14;
      });
      state.lastBuiltMode = activeMode;

      activeRoutes.forEach((route, routeIdx) => {
        if (!Array.isArray(route.from) || !Array.isArray(route.to)) return;
        const start = latLonToVec3(route.from[0], route.from[1], 1.01);
        const end = latLonToVec3(route.to[0], route.to[1], 1.01);
        const chordDist = start.distanceTo(end);
        const arcLift = Math.min(0.42, 0.13 + chordDist * 0.28);

        const mid = start
          .clone()
          .add(end)
          .multiplyScalar(0.5)
          .normalize()
          .multiplyScalar(1.01 + arcLift);

        const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
        const arcPoints = curve.getPoints(56);

        const arcGeo = new THREE.BufferGeometry().setFromPoints(arcPoints);
        const arcMat = new THREE.LineBasicMaterial({
          color: 0xfe4214,
          transparent: true,
          opacity: 0.88,
        });
        const arcLine = new THREE.Line(arcGeo, arcMat);
        routesGroup.add(arcLine);
        routeDisposables.push({ geometry: arcGeo, material: arcMat });

        // 3 staggered glowing flame-orange courier particles per arc
        const particlesPerArc = 3;
        for (let p = 0; p < particlesPerArc; p++) {
          const coreMaterial = new THREE.MeshBasicMaterial({
            color: 0xfff1eb,
            transparent: true,
            opacity: 0.98,
          });
          const glowMaterial = new THREE.MeshBasicMaterial({
            color: 0xfe4214,
            transparent: true,
            opacity: 0.45,
            depthWrite: false,
          });

          const courierNode = new THREE.Group();
          const dotMesh = new THREE.Mesh(courierGeo, coreMaterial);
          const glowMesh = new THREE.Mesh(courierHaloGeo, glowMaterial);
          courierNode.add(dotMesh, glowMesh);
          routesGroup.add(courierNode);

          routeDisposables.push({ material: coreMaterial });
          routeDisposables.push({ material: glowMaterial });

          const phase = (p / particlesPerArc + routeIdx * 0.19) % 1;
          courierNode.position.copy(curve.getPoint(phase));

          state.couriers.push({
            curve,
            node: courierNode,
            coreMaterial,
            glowMaterial,
            speed: 0.24 + (routeIdx % 2) * 0.03,
            phase,
          });
        }
      });
    }

    state.scene = scene;
    state.camera = camera;
    state.renderer = renderer;
    state.globeGroup = globeGroup;
    state.routesGroup = routesGroup;
    state.hubRecords = hubRecords;
    state.rebuildRoutes = rebuildRoutes;

    rebuildRoutes(mode);

    function renderFrame(dt) {
      if (state.disposed) return;

      if (!state.dragging) {
        if (state.userOverride) {
          state.currentRot.rotY += state.velocity.y;
          state.currentRot.rotX = THREE.MathUtils.clamp(
            state.currentRot.rotX + state.velocity.x,
            -1.08,
            1.08,
          );
          state.velocity.x *= 0.92;
          state.velocity.y *= 0.92;
        } else {
          const damp = 1 - Math.exp(-5.2 * dt);
          let dy = state.targetRot.rotY - state.currentRot.rotY;
          while (dy > Math.PI) dy -= Math.PI * 2;
          while (dy < -Math.PI) dy += Math.PI * 2;
          state.currentRot.rotY += dy * damp;
          state.currentRot.rotX += (state.targetRot.rotX - state.currentRot.rotX) * damp;
        }
      }

      globeGroup.rotation.set(state.currentRot.rotX, state.currentRot.rotY, 0);

      // Pulse city halos
      for (let i = 0; i < hubRecords.length; i++) {
        const rec = hubRecords[i];
        const cycle = (state.elapsed * 0.95 + rec.phase) % 1;
        const maxScale = rec.active ? 2.4 : 1.45;
        const scale = 0.85 + cycle * (maxScale - 0.85);
        rec.pulseMesh.scale.setScalar(scale);
        rec.pulseMat.opacity = (rec.active ? 0.62 : 0.2) * (1 - cycle);
      }

      // Stream courier beads along active curves
      for (let i = 0; i < state.couriers.length; i++) {
        const c = state.couriers[i];
        const t = (state.elapsed * c.speed + c.phase) % 1;
        c.node.position.copy(c.curve.getPoint(t));
        const edgeFade = Math.sin(t * Math.PI);
        c.coreMaterial.opacity = 0.35 + 0.65 * edgeFade;
        c.glowMaterial.opacity = 0.32 * edgeFade;
      }

      renderer.render(scene, camera);
    }

    function renderOnce() {
      if (state.disposed) return;
      globeGroup.rotation.set(state.currentRot.rotX, state.currentRot.rotY, 0);
      renderer.render(scene, camera);
    }
    state.renderOnce = renderOnce;

    function shouldAnimate() {
      return !state.disposed && state.isInView && state.isDocVisible && !state.reducedMotion;
    }

    function tick(now) {
      if (!shouldAnimate()) {
        state.rafId = null;
        return;
      }
      const prev = state.lastFrameTime || now;
      const dt = Math.min((now - prev) / 1000, 0.05);
      state.lastFrameTime = now;
      state.elapsed += dt;
      renderFrame(dt);
      state.rafId = window.requestAnimationFrame(tick);
    }

    function syncLoop() {
      if (shouldAnimate()) {
        if (state.rafId == null) {
          state.lastFrameTime = performance.now();
          state.rafId = window.requestAnimationFrame(tick);
        }
      } else {
        if (state.rafId != null) {
          window.cancelAnimationFrame(state.rafId);
          state.rafId = null;
        }
        if (state.reducedMotion && state.isInView && !state.disposed) {
          renderOnce();
        }
      }
    }

    // Pointer drag controls
    const domEl = renderer.domElement;

    function onPointerDown(event) {
      state.dragging = true;
      state.userOverride = true;
      state.velocity.x = 0;
      state.velocity.y = 0;
      state.lastPointer.x = event.clientX;
      state.lastPointer.y = event.clientY;
      try {
        domEl.setPointerCapture(event.pointerId);
      } catch {
        // Ignore capture failure on synthetic events
      }
    }

    function onPointerMove(event) {
      if (!state.dragging) return;
      const dx = event.clientX - state.lastPointer.x;
      const dy = event.clientY - state.lastPointer.y;
      state.lastPointer.x = event.clientX;
      state.lastPointer.y = event.clientY;

      const deltaY = dx * 0.0062;
      const deltaX = dy * 0.0052;
      state.currentRot.rotY += deltaY;
      state.currentRot.rotX = THREE.MathUtils.clamp(
        state.currentRot.rotX + deltaX,
        -1.08,
        1.08,
      );
      state.velocity.y = deltaY * 0.65;
      state.velocity.x = deltaX * 0.65;

      if (state.reducedMotion) {
        renderOnce();
      }
    }

    function onPointerUp(event) {
      if (!state.dragging) return;
      state.dragging = false;
      try {
        if (domEl.hasPointerCapture(event.pointerId)) {
          domEl.releasePointerCapture(event.pointerId);
        }
      } catch {
        // Ignore release errors
      }
    }

    domEl.addEventListener('pointerdown', onPointerDown);
    domEl.addEventListener('pointermove', onPointerMove);
    domEl.addEventListener('pointerup', onPointerUp);
    domEl.addEventListener('pointercancel', onPointerUp);

    // ResizeObserver
    const resizeObserver = new ResizeObserver((entries) => {
      if (state.disposed) return;
      const rect = entries[0]?.contentRect;
      const nextW = Math.max(Math.floor(rect?.width || host.clientWidth || 300), 1);
      const nextH = Math.max(Math.floor(rect?.height || host.clientHeight || 300), 1);
      camera.aspect = nextW / nextH;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(nextW, nextH, false);
      renderOnce();
    });
    resizeObserver.observe(host);

    // Off-screen pause via IntersectionObserver
    let intersectionObserver = null;
    if (typeof IntersectionObserver !== 'undefined') {
      intersectionObserver = new IntersectionObserver(
        (entries) => {
          state.isInView = Boolean(entries[0]?.isIntersecting);
          syncLoop();
        },
        { threshold: 0.02 },
      );
      intersectionObserver.observe(host);
    }

    // Tab visibility pause
    function onVisibilityChange() {
      state.isDocVisible = !document.hidden;
      syncLoop();
    }
    document.addEventListener('visibilitychange', onVisibilityChange);

    // Reduced motion listener
    const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    function onMotionChange(event) {
      state.reducedMotion = Boolean(event.matches);
      syncLoop();
    }
    motionQuery?.addEventListener?.('change', onMotionChange);

    // Initial render & animation kick-off
    renderOnce();
    syncLoop();

    return () => {
      state.disposed = true;
      if (state.rafId != null) {
        window.cancelAnimationFrame(state.rafId);
        state.rafId = null;
      }
      resizeObserver.disconnect();
      intersectionObserver?.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      motionQuery?.removeEventListener?.('change', onMotionChange);

      domEl.removeEventListener('pointerdown', onPointerDown);
      domEl.removeEventListener('pointermove', onPointerMove);
      domEl.removeEventListener('pointerup', onPointerUp);
      domEl.removeEventListener('pointercancel', onPointerUp);

      disposeRouteObjects();
      disposables.geometries.forEach((g) => g.dispose());
      disposables.materials.forEach((m) => m.dispose());
      disposables.textures.forEach((t) => t.dispose());
      renderer.dispose();
      if (domEl.parentNode === host) {
        host.removeChild(domEl);
      }

      state.scene = null;
      state.camera = null;
      state.renderer = null;
      state.globeGroup = null;
      state.routesGroup = null;
      state.rebuildRoutes = null;
      state.renderOnce = null;
      state.lastBuiltMode = null;
    };
    // Scene initializes once; subsequent mode updates are handled in the effect below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const state = stateRef.current;
    if (!state.rebuildRoutes || state.disposed || state.lastBuiltMode === mode) return;

    const nextAngles = targetAnglesFromMode(mode);
    state.targetRot = { ...nextAngles };
    state.userOverride = false;
    state.velocity.x = 0;
    state.velocity.y = 0;

    state.rebuildRoutes(mode);

    if (state.reducedMotion) {
      state.currentRot = { ...nextAngles };
      state.renderOnce?.();
    }
  }, [mode, modes]);

  if (webglError) {
    return (
      <div className="sh-globe-fallback">
        3D ROUTE PREVIEW UNAVAILABLE · {mode?.routeCode || 'CN ➔ RU'}
      </div>
    );
  }

  return (
    <div
      ref={hostRef}
      className="sh-globe-canvas-host"
      role="img"
      aria-label={`三维跨境履约地球视图：${mode?.name || '跨境物流航线'}`}
    />
  );
}
