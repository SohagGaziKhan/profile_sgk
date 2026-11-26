import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

/**
 * One coherent scene: a developer workstation (three monitors, keyboard, mouse), a server rack, a floating
 * security shield with a lock, a node/edge network and floating geometry. Colours come from the site's CSS
 * variables (--color-ember / --color-flame / --color-ink), so the scene always follows the existing theme.
 */

const INTENSITY = { low: 0.5, medium: 1, high: 1.5 };
const CAMERA = { off: 0, subtle: 0.6, normal: 1 };

function themeColor(name, fallback) {
  const parts = getComputedStyle(document.documentElement).getPropertyValue(name).trim().split(/\s+/).map(Number);
  return parts.length === 3 && parts.every((n) => Number.isFinite(n)) ? new THREE.Color(parts[0] / 255, parts[1] / 255, parts[2] / 255) : new THREE.Color(fallback);
}

// Deterministic pseudo-random so the network looks the same on every load.
function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function canvasTexture(draw, width = 512, height = 320) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d'), width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function screenTexture(kind, ember, flame) {
  const e = `#${ember.getHexString()}`;
  const f = `#${flame.getHexString()}`;
  return canvasTexture((ctx, w, h) => {
    ctx.fillStyle = '#0b0b0f';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#17171c';
    ctx.fillRect(0, 0, w, 30);
    [e, f, '#555'].forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(18 + i * 18, 15, 5, 0, Math.PI * 2); ctx.fill(); });
    ctx.font = '600 17px monospace';
    ctx.textBaseline = 'top';
    if (kind === 'code') {
      const lines = ['const app = express();', 'app.use(helmet());', 'app.use(cors(options));', "app.use('/api/v1', routes);", 'app.listen(PORT);'];
      lines.forEach((line, i) => { ctx.fillStyle = '#555'; ctx.fillText(String(i + 1), 16, 52 + i * 30); ctx.fillStyle = i % 2 ? f : '#d8d4cc'; ctx.fillText(line, 52, 52 + i * 30); });
      for (let i = 0; i < 4; i += 1) { ctx.fillStyle = i % 2 ? e : '#3a3a42'; ctx.fillRect(52, 214 + i * 24, 120 + ((i * 97) % 220), 9); }
    } else if (kind === 'terminal') {
      ['$ git push origin main', '$ docker compose up -d', '$ npm run build', 'build complete'].forEach((line, i) => { ctx.fillStyle = i === 3 ? f : '#d8d4cc'; ctx.fillText(line, 20, 52 + i * 34); });
      ctx.fillStyle = e; ctx.fillRect(20, 200, 12, 20);
    } else {
      ctx.fillStyle = f; ctx.fillText('OWASP TOP 10', 20, 48);
      for (let i = 0; i < 7; i += 1) {
        ctx.fillStyle = '#3a3a42'; ctx.fillRect(20, 92 + i * 28, 300 + ((i * 53) % 150), 10);
        ctx.fillStyle = i % 3 === 0 ? e : f; ctx.fillRect(20, 92 + i * 28, 60 + ((i * 41) % 120), 10);
      }
    }
  });
}

function glyphTexture(text, ember) {
  const e = `#${ember.getHexString()}`;
  return canvasTexture((ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(12,12,16,.82)';
    ctx.fillRect(4, 4, w - 8, h - 8);
    ctx.strokeStyle = e; ctx.lineWidth = 4; ctx.strokeRect(4, 4, w - 8, h - 8);
    ctx.fillStyle = e; ctx.font = '700 64px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, w / 2, h / 2);
  }, 256, 160);
}

function buildScene(scene, { tier, ember, flame }) {
  const floaters = [];
  const leds = [];
  const world = new THREE.Group();
  scene.add(world);

  const dark = new THREE.MeshStandardMaterial({ color: 0x15151a, metalness: 0.6, roughness: 0.38 });
  const darker = new THREE.MeshStandardMaterial({ color: 0x0d0d11, metalness: 0.5, roughness: 0.5 });
  const accent = new THREE.MeshStandardMaterial({ color: ember, metalness: 0.3, roughness: 0.45, emissive: ember, emissiveIntensity: 0.35 });
  const edgeMaterial = new THREE.LineBasicMaterial({ color: ember, transparent: true, opacity: 0.7 });

  const box = (w, h, d, material, x, y, z, parent = world) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  };

  // --- desk ---
  const deskY = -1.3;
  const desk = box(6.4, 0.12, 2.5, dark, 0, deskY - 0.06, 0.1);
  desk.add(new THREE.LineSegments(new THREE.EdgesGeometry(desk.geometry), edgeMaterial));

  // --- monitors (desk top is y = 0 in local space) ---
  const monitor = (w, h, kind, x, z, rotY) => {
    const group = new THREE.Group();
    group.position.set(x, deskY, z);
    group.rotation.y = rotY;
    box(w + 0.1, h + 0.1, 0.08, darker, 0, 0.45 + h / 2, 0, group);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: screenTexture(kind, ember, flame) }));
    screen.position.set(0, 0.45 + h / 2, 0.045);
    group.add(screen);
    box(0.1, 0.45, 0.1, dark, 0, 0.225, -0.02, group);
    box(0.75, 0.04, 0.42, dark, 0, 0.02, 0, group);
    world.add(group);
  };
  monitor(2.4, 1.45, 'code', 0, -0.35, 0);
  monitor(1.5, 1.0, 'security', -2.35, -0.1, 0.5);
  monitor(1.5, 1.0, 'terminal', 2.35, -0.1, -0.5);

  // --- keyboard + mouse ---
  const keyboard = new THREE.Group();
  keyboard.position.set(0, deskY + 0.03, 0.8);
  keyboard.rotation.x = 0.06;
  box(1.6, 0.05, 0.55, dark, 0, 0, 0, keyboard);
  const keys = new THREE.InstancedMesh(new THREE.BoxGeometry(0.1, 0.035, 0.1), accent, 36);
  const m = new THREE.Matrix4();
  for (let r = 0; r < 3; r += 1) for (let c = 0; c < 12; c += 1) { m.setPosition(-0.66 + c * 0.12, 0.04, -0.15 + r * 0.14); keys.setMatrixAt(r * 12 + c, m); }
  keyboard.add(keys);
  world.add(keyboard);
  box(0.18, 0.05, 0.28, dark, 1.2, deskY + 0.03, 0.85);

  // --- server rack ---
  const rack = new THREE.Group();
  rack.position.set(-3.8, deskY + 0.02, -0.9);
  for (let i = 0; i < 4; i += 1) {
    box(0.95, 0.28, 0.75, i % 2 ? dark : darker, 0, 0.16 + i * 0.32, 0, rack);
    for (let j = 0; j < 3; j += 1) {
      const led = new THREE.Mesh(new THREE.SphereGeometry(0.027, 8, 8), new THREE.MeshBasicMaterial({ color: j === 0 ? flame : ember }));
      led.position.set(-0.3 + j * 0.1, 0.16 + i * 0.32, 0.385);
      rack.add(led);
      leds.push({ mesh: led, phase: i * 1.3 + j * 0.9 });
    }
  }
  world.add(rack);

  // --- security shield with a lock ---
  const shape = new THREE.Shape();
  shape.moveTo(0, 1.15);
  shape.lineTo(0.85, 0.9);
  shape.lineTo(0.85, 0.15);
  shape.quadraticCurveTo(0.8, -0.65, 0, -1.15);
  shape.quadraticCurveTo(-0.8, -0.65, -0.85, 0.15);
  shape.lineTo(-0.85, 0.9);
  shape.closePath();
  const shield = new THREE.Group();
  const shieldMaterial = new THREE.MeshStandardMaterial({ color: 0x1a1a20, metalness: 0.7, roughness: 0.3, emissive: ember, emissiveIntensity: 0.18 });
  const shieldBody = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.16, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 1 }), shieldMaterial);
  shield.add(shieldBody);
  shield.add(new THREE.LineSegments(new THREE.EdgesGeometry(shieldBody.geometry, 40), edgeMaterial));
  box(0.5, 0.38, 0.1, accent, 0, -0.05, 0.25, shield);
  const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.04, 8, 16, Math.PI), accent);
  shackle.position.set(0, 0.14, 0.25);
  shield.add(shackle);
  shield.position.set(tier.compact ? 2.7 : 3.6, 0.55, 0.5);
  shield.scale.setScalar(tier.compact ? 0.6 : 0.8);
  world.add(shield);

  // --- network (nodes + edges) ---
  const network = new THREE.Group();
  network.position.set(0, 1.1, -2.6);
  const rand = seeded(42);
  const points = Array.from({ length: tier.nodes }, () => new THREE.Vector3((rand() - 0.5) * 9, (rand() - 0.5) * 3.4, (rand() - 0.5) * 2));
  const nodes = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.06, 0), new THREE.MeshBasicMaterial({ color: flame }), points.length);
  points.forEach((p, i) => { m.setPosition(p.x, p.y, p.z); nodes.setMatrixAt(i, m); });
  network.add(nodes);
  const linePositions = [];
  points.forEach((a, i) => points.slice(i + 1).forEach((b) => { if (a.distanceTo(b) < 2.3 && linePositions.length < 6 * 40) linePositions.push(a.x, a.y, a.z, b.x, b.y, b.z); }));
  const lineGeometry = new THREE.BufferGeometry();
  lineGeometry.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
  const lineMaterial = new THREE.LineBasicMaterial({ color: ember, transparent: true, opacity: 0.28 });
  network.add(new THREE.LineSegments(lineGeometry, lineMaterial));
  world.add(network);

  // --- floating geometry + code glyph cards ---
  const wire = new THREE.MeshBasicMaterial({ color: flame, wireframe: true, transparent: true, opacity: 0.55 });
  const addFloater = (geometry, x, y, z, rx, ry, material = wire) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    world.add(mesh);
    floaters.push({ mesh, y, rx, ry, speed: 0.7 + rx });
  };
  addFloater(new THREE.OctahedronGeometry(0.35), -2.0, 1.9, 0.6, 0.4, 0.6);
  addFloater(new THREE.IcosahedronGeometry(0.3), 2.0, 2.1, -0.3, 0.3, 0.5);
  if (!tier.compact) addFloater(new THREE.TorusKnotGeometry(0.22, 0.06, 48, 8), 0.1, 2.5, 0.2, 0.5, 0.35);
  ['{ }', '</>', '$_'].slice(0, tier.compact ? 2 : 3).forEach((glyph, i) => {
    const card = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.39), new THREE.MeshBasicMaterial({ map: glyphTexture(glyph, ember), transparent: true }));
    card.position.set(-1.3 + i * 1.5, 1.35 + (i % 2) * 0.5, 0.9);
    world.add(card);
    floaters.push({ mesh: card, y: card.position.y, rx: 0, ry: 0, speed: 0.9 + i * 0.2, isCard: true });
  });

  // --- particles ---
  const count = tier.particles;
  const particleGeometry = new THREE.BufferGeometry();
  const particlePositions = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) particlePositions.set([(rand() - 0.5) * 11, rand() * 6 - 2, (rand() - 0.5) * 5], i * 3);
  particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
  const particles = new THREE.Points(particleGeometry, new THREE.PointsMaterial({ color: flame, size: 0.045, transparent: true, opacity: 0.7, depthWrite: false }));
  if (count > 0) scene.add(particles);

  // --- lights (three in total) ---
  scene.add(new THREE.AmbientLight(0xffffff, 0.55));
  const key = new THREE.DirectionalLight(0xffffff, 1.1);
  key.position.set(3, 5, 6);
  scene.add(key);
  const glow = new THREE.PointLight(ember, 18, 14);
  glow.position.set(0, 1.5, 3);
  scene.add(glow);

  rack.visible = !tier.compact;
  return { world, shield, shieldMaterial, shieldBody, floaters, leds, network, particles, particlePositions, count, lineMaterial };
}

export default function HeroScene({ config }) {
  const containerRef = useRef(null);
  const [failed, setFailed] = useState(false);
  const settings = { enabled: true, intensity: 'medium', cameraMovement: 'subtle', particles: true, respectReducedMotion: true, ...(config || {}) };
  const settingsKey = JSON.stringify(settings);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !settings.enabled) return undefined;

    const reduced = settings.respectReducedMotion && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const small = window.matchMedia('(max-width: 768px)').matches;
    const weak = (navigator.hardwareConcurrency || 8) <= 4;
    const tier = {
      compact: small,
      nodes: small || weak ? 12 : 20,
      particles: !settings.particles || reduced ? 0 : small ? 60 : weak ? 110 : 240,
    };
    const intensity = INTENSITY[settings.intensity] ?? 1;
    const cameraMove = reduced ? 0 : CAMERA[settings.cameraMovement] ?? 0.6;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: !small, alpha: true, powerPreference: 'high-performance' });
    } catch {
      setFailed(true);
      return undefined;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2));
    renderer.domElement.style.cssText = 'width:100%;height:100%;display:block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 60);
    const ember = themeColor('--color-ember', '#ff5a1f');
    const flame = themeColor('--color-flame', '#ff9a3c');
    const parts = buildScene(scene, { tier, ember, flame });

    const pointer = new THREE.Vector2();
    const target = new THREE.Vector2();
    const raycaster = new THREE.Raycaster();
    let hoverShield = false;
    let shieldScale = 1;
    let scrollProgress = 0;
    let baseZ = 9;
    let frameId = 0;
    let visible = true;
    let disposed = false;
    const clock = new THREE.Clock();

    const resize = () => {
      const { width, height } = container.getBoundingClientRect();
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      baseZ = Math.min(13, Math.max(7.5, 4.6 / (Math.tan(THREE.MathUtils.degToRad(20)) * camera.aspect)));
      camera.updateProjectionMatrix();
      renderOnce();
    };

    function frame(dt, t) {
      pointer.lerp(target, 1 - 0.001 ** dt);
      camera.position.set(pointer.x * 0.9 * cameraMove, 0.9 + pointer.y * 0.45 * cameraMove, baseZ);
      camera.lookAt(0, 0.1, 0);
      parts.world.rotation.y = pointer.x * 0.1 * cameraMove + scrollProgress * 0.3;
      parts.world.position.y = scrollProgress * 0.5;

      parts.floaters.forEach((f, i) => {
        if (!f.isCard) { f.mesh.rotation.x += dt * f.rx * intensity; f.mesh.rotation.y += dt * f.ry * intensity; }
        f.mesh.position.y = f.y + Math.sin(t * f.speed + i) * 0.12 * intensity;
      });
      parts.shield.rotation.y = Math.sin(t * 0.6) * 0.35 * intensity + pointer.x * 0.3 * cameraMove;
      parts.shield.position.y = 0.55 + Math.sin(t * 0.9) * 0.1 * intensity;
      shieldScale += ((hoverShield ? 1.12 : 1) - shieldScale) * Math.min(1, dt * 6);
      parts.shield.scale.setScalar((tier.compact ? 0.6 : 0.8) * shieldScale);
      parts.shieldMaterial.emissiveIntensity = 0.18 + (shieldScale - 1) * 3;
      parts.leds.forEach(({ mesh, phase }) => { mesh.visible = Math.sin(t * 3 + phase) > -0.4; });
      parts.network.rotation.y = Math.sin(t * 0.1) * 0.08 * intensity;
      parts.lineMaterial.opacity = 0.22 + Math.sin(t * 1.2) * 0.07;

      if (parts.count) {
        const p = parts.particlePositions;
        for (let i = 0; i < parts.count; i += 1) {
          p[i * 3 + 1] += dt * (0.25 + (i % 5) * 0.06) * intensity;
          if (p[i * 3 + 1] > 4) p[i * 3 + 1] = -2;
        }
        parts.particles.geometry.attributes.position.needsUpdate = true;
      }
      renderer.render(scene, camera);
    }

    function renderOnce() {
      if (reduced && !disposed) frame(0, 0);
    }

    const loop = () => {
      if (disposed || !visible || document.hidden) { frameId = 0; return; }
      frame(Math.min(clock.getDelta(), 0.05), clock.elapsedTime);
      frameId = window.requestAnimationFrame(loop);
    };
    const start = () => { if (!reduced && !frameId && visible && !document.hidden) { clock.getDelta(); frameId = window.requestAnimationFrame(loop); } };

    const hero = container.closest('[data-hero]') || container.parentElement;
    const onPointer = (event) => {
      const rect = container.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -(((event.clientY - rect.top) / rect.height) * 2 - 1);
      target.set(THREE.MathUtils.clamp(x, -1, 1), THREE.MathUtils.clamp(y, -1, 1));
      raycaster.setFromCamera(new THREE.Vector2(x, y), camera);
      hoverShield = raycaster.intersectObject(parts.shield, true).length > 0;
    };
    const onLeave = () => { target.set(0, 0); hoverShield = false; };
    const onScroll = () => { scrollProgress = THREE.MathUtils.clamp(window.scrollY / Math.max(1, window.innerHeight), 0, 1); };
    const onVisibility = () => { if (document.hidden) { window.cancelAnimationFrame(frameId); frameId = 0; } else start(); };
    const onContextLost = (event) => { event.preventDefault(); window.cancelAnimationFrame(frameId); frameId = 0; disposed = true; setFailed(true); };

    if (!reduced) {
      hero?.addEventListener('pointermove', onPointer);
      hero?.addEventListener('pointerleave', onLeave);
      window.addEventListener('scroll', onScroll, { passive: true });
    }
    document.addEventListener('visibilitychange', onVisibility);
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
    const intersection = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) start(); }, { threshold: 0.01 });
    intersection.observe(container);
    resize();
    start();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      hero?.removeEventListener('pointermove', onPointer);
      hero?.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibility);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      resizeObserver.disconnect();
      intersection.disconnect();
      scene.traverse((object) => {
        object.geometry?.dispose?.();
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach((material) => { material?.map?.dispose?.(); material?.dispose?.(); });
        if (object.isInstancedMesh) object.dispose();
      });
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
    // settingsKey captures every setting that affects the scene.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settingsKey]);

  if (!settings.enabled || failed) {
    return (
      <div aria-hidden="true" className="absolute inset-0 grid place-items-center">
        <div className="h-[70%] w-[70%] rounded-full border border-ember/25 shadow-[inset_0_0_70px_rgba(255,90,31,.12)]" />
      </div>
    );
  }
  return <div ref={containerRef} aria-hidden="true" className="pointer-events-none absolute inset-0" />;
}
