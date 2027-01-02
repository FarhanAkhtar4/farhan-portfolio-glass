"use client";
/**
 * Three.js hero: a small 3D room, project cards tilt with the cursor.
 * Phones / reduced-motion / no-WebGL / low-power: still poster image, no canvas.
 * Cards = real flagships from data/portfolio.ts. Click a card (or its HTML
 * button below) to open the case study. DPR capped, pauses offscreen, disposes.
 */
import { useEffect, useRef, useState } from "react";
import { projects, type Project } from "@/data/portfolio";

const POSTER = "/hero-room-poster.png";

function useStillImage() {
  const [still, setStill] = useState<boolean | null>(null);
  useEffect(() => {
    const phone = window.matchMedia("(max-width: 767px)").matches;
    const coarseSmall = window.matchMedia("(pointer: coarse) and (max-width: 1023px)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    const lowPower = (navigator.hardwareConcurrency ?? 8) <= 2;
    let webgl = false;
    try {
      const c = document.createElement("canvas");
      webgl = !!(c.getContext("webgl2") || c.getContext("webgl"));
    } catch { webgl = false; }
    setStill(phone || coarseSmall || reduce || !!saveData || lowPower || !webgl);
  }, []);
  return still;
}

export default function HeroRoom({ openProject }: { openProject: (p: Project) => void }) {
  const still = useStillImage();
  const mountRef = useRef<HTMLDivElement>(null);
  const openRef = useRef(openProject);
  openRef.current = openProject;
  const [hovered, setHovered] = useState<string | null>(null);

  useEffect(() => {
    if (still !== false || !mountRef.current) return;
    let disposed = false;
    let cleanup = () => {};
    (async () => {
      const THREE = await import("three");
      if (disposed || !mountRef.current) return;
      const mount = mountRef.current;
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(1.5, window.devicePixelRatio || 1));
      renderer.setSize(mount.clientWidth, mount.clientHeight);
      renderer.domElement.dataset.testid = "hero-3d-canvas";
      renderer.domElement.setAttribute("aria-hidden", "true");
      mount.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(42, mount.clientWidth / mount.clientHeight, 0.1, 100);
      camera.position.set(0, 1.5, 7.4);
      camera.lookAt(0, 0.4, 0);

      const IVORY = new THREE.Color("#F7EFDC");
      const TEAL = new THREE.Color("#0E5A52");
      const TEAL_MID = new THREE.Color("#17806F");
      const DEEP = new THREE.Color("#07332F");

      scene.add(new THREE.AmbientLight(IVORY, 1.15));
      const sun = new THREE.DirectionalLight(IVORY, 2.2);
      sun.position.set(4, 6, 5); scene.add(sun);
      const lake = new THREE.PointLight(TEAL_MID, 18, 22);
      lake.position.set(-4, 1, 4); scene.add(lake);

      const room = new THREE.Group(); scene.add(room);
      const mat = (c: InstanceType<typeof THREE.Color>, rough = 0.85) =>
        new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: 0.04 });
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(16, 10), mat(TEAL, 0.55));
      floor.rotation.x = -Math.PI / 2; floor.position.y = -2.1; room.add(floor);
      const back = new THREE.Mesh(new THREE.PlaneGeometry(16, 9), mat(IVORY, 0.95));
      back.position.set(0, 1.4, -3.4); room.add(back);
      const left = new THREE.Mesh(new THREE.PlaneGeometry(10, 9), mat(TEAL_MID, 0.9));
      left.rotation.y = Math.PI / 2.6; left.position.set(-5.4, 1.4, -0.6); room.add(left);
      const right = new THREE.Mesh(new THREE.PlaneGeometry(10, 9), mat(DEEP, 0.9));
      right.rotation.y = -Math.PI / 2.6; right.position.set(5.4, 1.4, -0.6); room.add(right);
      /* Lake reflection strips on the floor */
      for (let i = 0; i < 7; i++) {
        const strip = new THREE.Mesh(
          new THREE.PlaneGeometry(7 - i * 0.7, 0.05),
          new THREE.MeshBasicMaterial({ color: IVORY, transparent: true, opacity: 0.28 - i * 0.03 }),
        );
        strip.rotation.x = -Math.PI / 2;
        strip.position.set(0.6, -2.08, 1.9 - i * 0.55);
        room.add(strip);
      }
      /* Ivory sun disc on the back wall */
      const disc = new THREE.Mesh(new THREE.CircleGeometry(0.85, 48),
        new THREE.MeshBasicMaterial({ color: IVORY }));
      disc.position.set(2.9, 2.6, -3.35); room.add(disc);

      const cardTexture = (p: Project) => {
        const c = document.createElement("canvas"); c.width = 512; c.height = 640;
        const x = c.getContext("2d")!;
        x.fillStyle = "#07332F"; x.fillRect(0, 0, 512, 640);
        x.fillStyle = "#0E5A52"; x.fillRect(0, 0, 512, 150);
        x.fillStyle = "#F7EFDC";
        x.font = "600 34px Geist, system-ui, sans-serif";
        x.fillText(p.badge.toUpperCase().slice(0, 26), 40, 92);
        x.font = "700 64px Geist, system-ui, sans-serif";
        const words = p.name.split(" ");
        words.forEach((w, i) => x.fillText(w, 40, 260 + i * 74));
        x.font = "400 30px Geist, system-ui, sans-serif";
        x.fillStyle = "rgba(247,239,220,0.82)";
        const summary = p.summary.length > 92 ? `${p.summary.slice(0, 92)}…` : p.summary;
        summary.split(" ").reduce<string[]>((lines, w) => {
          const last = lines[lines.length - 1] ?? "";
          if ((last + " " + w).length > 26) lines.push(w); else lines[lines.length - 1] = `${last} ${w}`.trim();
          return lines;
        }, [""]).slice(0, 4).forEach((l, i) => x.fillText(l, 40, 452 + i * 40));
        x.fillStyle = "#17806F"; x.fillRect(40, 584, 120, 8);
        const tex = new THREE.CanvasTexture(c);
        tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
        return tex;
      };

      const cards: InstanceType<typeof THREE.Mesh>[] = [];
      const positions: [number, number, number, number][] = [
        [-2.55, 0.55, 0.4, 0.34], [-0.85, 0.95, 1.15, 0.12],
        [0.95, 0.85, 1.05, -0.12], [2.6, 0.45, 0.3, -0.34],
      ];
      projects.slice(0, 4).forEach((p, i) => {
        const [px, py, pz, ry] = positions[i];
        const card = new THREE.Mesh(
          new THREE.BoxGeometry(1.72, 2.15, 0.07),
          [mat(TEAL), mat(TEAL), mat(TEAL), mat(DEEP),
           new THREE.MeshStandardMaterial({ map: cardTexture(p), roughness: 0.6 }),
           mat(DEEP)],
        );
        card.position.set(px, py, pz); card.rotation.y = ry;
        card.userData = { project: p, baseY: py, baseRy: ry };
        room.add(card); cards.push(card);
      });

      let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0, running = true;
      const ray = new THREE.Raycaster();
      const pointer = new THREE.Vector2(-2, -2);
      const onMove = (e: PointerEvent) => {
        const r = mount.getBoundingClientRect();
        tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
        ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
        pointer.set(tx, -ty);
        mount.dataset.tilt = `${tx.toFixed(2)},${ty.toFixed(2)}`;
      };
      const onClick = () => {
        ray.setFromCamera(pointer, camera);
        const hit = ray.intersectObjects(cards)[0];
        if (hit) openRef.current(hit.object.userData.project as Project);
      };
      const onResize = () => {
        camera.aspect = mount.clientWidth / mount.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(mount.clientWidth, mount.clientHeight);
      };
      mount.addEventListener("pointermove", onMove, { passive: true });
      mount.addEventListener("click", onClick);
      window.addEventListener("resize", onResize);
      const io = new IntersectionObserver(([e]) => { running = e.isIntersecting; }, { threshold: 0.05 });
      io.observe(mount);
      const clock = new THREE.Clock();
      const loop = () => {
        raf = requestAnimationFrame(loop);
        if (!running) return;
        const t = clock.getElapsedTime();
        cx += (tx - cx) * 0.06; cy += (ty - cy) * 0.06;
        room.rotation.y = cx * 0.22;
        room.rotation.x = cy * 0.10;
        camera.position.x = cx * 0.7;
        camera.position.y = 1.5 - cy * 0.45;
        camera.lookAt(0, 0.4, 0);
        ray.setFromCamera(pointer, camera);
        const hit = ray.intersectObjects(cards)[0]?.object as InstanceType<typeof THREE.Mesh> | undefined;
        cards.forEach((card, i) => {
          const target = card === hit ? 1.09 : 1;
          card.scale.setScalar(card.scale.x + (target - card.scale.x) * 0.12);
          card.position.y = card.userData.baseY + Math.sin(t * 0.9 + i * 1.4) * 0.055;
          card.rotation.y = card.userData.baseRy + cx * 0.16;
        });
        const name = hit ? (hit.userData.project as Project).name : null;
        setHovered((h) => (h === name ? h : name));
        renderer.render(scene, camera);
      };
      loop();
      cleanup = () => {
        cancelAnimationFrame(raf); io.disconnect();
        mount.removeEventListener("pointermove", onMove);
        mount.removeEventListener("click", onClick);
        window.removeEventListener("resize", onResize);
        scene.traverse((o) => {
          const mesh = o as InstanceType<typeof THREE.Mesh>;
          mesh.geometry?.dispose();
          const m = mesh.material as InstanceType<typeof THREE.MeshStandardMaterial> | InstanceType<typeof THREE.MeshStandardMaterial>[];
          (Array.isArray(m) ? m : [m]).forEach((mm) => { mm?.map?.dispose(); mm?.dispose(); });
        });
        renderer.dispose();
        renderer.domElement.remove();
      };
    })().catch(() => { /* poster fallback stays via still state on next mount */ });
    return () => { disposed = true; cleanup(); };
  }, [still]);

  return (
    <figure className="relative" data-testid="hero-room">
      <div ref={mountRef} data-testid="hero-room-stage"
        className="relative aspect-[4/3] w-full cursor-pointer overflow-hidden rounded-[32px] border border-[#0E5A52]/30 shadow-[0_32px_64px_rgba(7,51,47,0.25)]"
        style={{ background: "linear-gradient(180deg,#FFF8E8,#F7EFDC 55%,#0E5A52 130%)" }}>
        {still !== false && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={POSTER} alt="3D room with Farhan's flagship project cards: Twiggy Genie, ClipForge AI, AgentOS and PaceCheck"
            data-testid="hero-room-poster" className="absolute inset-0 h-full w-full object-cover" loading="eager" />
        )}
        <span className="absolute left-4 top-4 rounded-full bg-[#07332F]/85 px-4 py-2 text-[14px] font-medium text-[#F7EFDC]">
          {still ? "Flagship room" : hovered ? `${hovered} — click for case study` : "Move your cursor — cards tilt"}
        </span>
      </div>
      <figcaption className="mt-4 flex flex-wrap gap-2">
        {projects.slice(0, 4).map((p) => (
          <button key={p.id} onClick={() => openProject(p)} data-testid={`hero-card-${p.id}`}
            className="rounded-full bg-[#E9A319] px-4 py-2 text-[14px] font-semibold text-[#07332F]">
            {p.name}
          </button>
        ))}
      </figcaption>
    </figure>
  );
}
