/**
 * Floating 3D rose bouquet + real butterfly model
 * Tuned for PC and low-RAM Android (≈2GB)
 */
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const wrap = document.getElementById("gardenWrap");
const canvas = document.getElementById("gardenCanvas");
if (!wrap || !canvas) {
  // no-op
} else {
  init();
}

function init() {
  // ---------- Capability tier ----------
  const isMobile =
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
    (navigator.maxTouchPoints > 1 && window.innerWidth < 900);
  const deviceMem = navigator.deviceMemory || (isMobile ? 2 : 8); // GB estimate
  const lowEnd = deviceMem <= 2 || (isMobile && window.devicePixelRatio > 2.5);
  const midEnd = !lowEnd && (deviceMem <= 4 || isMobile);

  // DPR: keep frames smooth on weak GPUs
  const maxDpr = lowEnd ? 1 : midEnd ? 1.5 : Math.min(window.devicePixelRatio, 2);
  const petalCount = lowEnd ? 8 : midEnd ? 16 : 28;
  const useShadows = !lowEnd;
  const starCount = lowEnd ? 60 : midEnd ? 120 : 200;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !lowEnd,
    alpha: true,
    powerPreference: lowEnd ? "low-power" : "high-performance",
  });
  renderer.setPixelRatio(maxDpr);
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = useShadows;
  if (useShadows) renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.85;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.05, 60);
  camera.position.set(0, 0.9, 5.0);

  // Lights — brighter, clearer bouquet
  scene.add(new THREE.AmbientLight(0xfff7f2, 1.75));

  const key = new THREE.DirectionalLight(0xffffff, 2.15);
  key.position.set(2.5, 6, 4);
  if (useShadows) {
    key.castShadow = true;
    key.shadow.mapSize.set(lowEnd ? 512 : 1024, lowEnd ? 512 : 1024);
    key.shadow.bias = -0.0002;
  }
  scene.add(key);

  const fill = new THREE.DirectionalLight(0xffdce8, 1.15);
  fill.position.set(-3.5, 2.5, -1.5);
  scene.add(fill);

  const front = new THREE.DirectionalLight(0xfff8f0, 1.0);
  front.position.set(0, 2, 5);
  scene.add(front);

  const glow = new THREE.PointLight(0xffc8d8, 1.15, 18);
  glow.position.set(0, 2.0, 2.0);
  scene.add(glow);

  const hemi = new THREE.HemisphereLight(0xfff5ed, 0x80616c, 0.9);
  scene.add(hemi);

  // Stars
  {
    const pos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 20;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 14;
      pos[i * 3 + 2] = -3 - Math.random() * 10;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    scene.add(
      new THREE.Points(
        geo,
        new THREE.PointsMaterial({
          color: 0xffe8d8,
          size: 0.032,
          transparent: true,
          opacity: 0.75,
          depthWrite: false,
        })
      )
    );
  }

  const bouquetRoot = new THREE.Group();
  scene.add(bouquetRoot);

  const loader = new GLTFLoader();

  function fitModel(model, targetSize) {
    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const scale = targetSize / maxDim;
    model.scale.setScalar(scale);
    model.position.sub(center.multiplyScalar(scale));
    return model;
  }

  function prepMeshes(root, cast = true) {
    root.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = useShadows && cast;
        obj.receiveShadow = useShadows;
        // On low-end, flatten some material cost
        if (lowEnd && obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => {
            if (m.map) m.map.colorSpace = THREE.SRGBColorSpace;
            // Drop expensive maps if present
            if (m.normalMap) m.normalMap = null;
            if (m.roughnessMap) m.roughnessMap = null;
            if (m.metalnessMap) m.metalnessMap = null;
            if (m.aoMap) m.aoMap = null;
            m.needsUpdate = true;
          });
        } else if (obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => {
            if (m.map) m.map.colorSpace = THREE.SRGBColorSpace;
            m.needsUpdate = true;
          });
        }
      }
    });
  }

  // Bouquet
  const bouquetPlaceholder = new THREE.Mesh(
    new THREE.SphereGeometry(0.3, 12, 10),
    new THREE.MeshStandardMaterial({
      color: 0xc45a6a,
      transparent: true,
      opacity: 0.4,
    })
  );
  bouquetPlaceholder.position.y = 0.7;
  bouquetRoot.add(bouquetPlaceholder);

  loader.load(
    "assets/bouquet.glb",
    (gltf) => {
      const model = fitModel(gltf.scene, 2.55);
      model.position.y += 0.12;
      prepMeshes(model);
      bouquetRoot.remove(bouquetPlaceholder);
      bouquetRoot.add(model);
    },
    undefined,
    (e) => console.warn("Bouquet load failed", e)
  );

  // Butterfly (animated GLB)
  const butterflyRoot = new THREE.Group();
  scene.add(butterflyRoot);

  let butterflyMixer = null;
  let butterflyModel = null;
  let wingBones = [];
  let simpleWingFlap = false;

  const fallbackButterfly = makeFallbackButterfly();
  butterflyRoot.add(fallbackButterfly);

  loader.load(
    "assets/butterfly.glb",
    (gltf) => {
      const model = fitModel(gltf.scene, 0.7);
      prepMeshes(model, false);
      butterflyRoot.remove(fallbackButterfly);
      butterflyRoot.add(model);
      butterflyModel = model;

      // Play embedded animations (flap / fly cycles)
      if (gltf.animations && gltf.animations.length) {
        butterflyMixer = new THREE.AnimationMixer(model);
        gltf.animations.forEach((clip) => {
          const action = butterflyMixer.clipAction(clip);
          action.play();
        });
      } else {
        // No clips — try named wing meshes or gentle body motion
        model.traverse((obj) => {
          if (obj.isMesh && /wing|Wing|aile|Aile/i.test(obj.name)) {
            wingBones.push(obj);
          }
        });
        if (wingBones.length === 0) simpleWingFlap = true;
      }
    },
    undefined,
    (e) => console.warn("Butterfly load failed, using fallback", e)
  );

  function makeFallbackButterfly() {
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({
      color: 0xf0c8a0,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
    });
    const mat2 = mat.clone();
    mat2.color.setHex(0xe8b890);
    function wing(flip) {
      const shape = new THREE.Shape();
      shape.moveTo(0, 0);
      shape.bezierCurveTo(0.12, 0.28, 0.38, 0.32, 0.48, 0.1);
      shape.bezierCurveTo(0.52, -0.08, 0.28, -0.22, 0.08, -0.12);
      shape.bezierCurveTo(0.03, -0.06, 0, -0.02, 0, 0);
      const m = new THREE.Mesh(new THREE.ShapeGeometry(shape), flip ? mat2 : mat);
      if (flip) m.scale.x = -1;
      return m;
    }
    const lw = wing(false);
    lw.position.x = -0.02;
    lw.name = "wingL";
    const rw = wing(true);
    rw.position.x = 0.02;
    rw.name = "wingR";
    const body = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.02, 0.14, 4, 6),
      new THREE.MeshStandardMaterial({ color: 0x3a3030 })
    );
    body.rotation.z = Math.PI / 2;
    g.add(lw, rw, body);
    g.scale.setScalar(0.75);
    wingBones = [lw, rw];
    return g;
  }

  // Petals
  const petalPool = [];
  const petalMat = new THREE.MeshBasicMaterial({
    color: 0xe07080,
    transparent: true,
    opacity: 0.65,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  for (let i = 0; i < petalCount; i++) {
    const p = new THREE.Mesh(
      new THREE.CircleGeometry(0.05 + Math.random() * 0.04, lowEnd ? 5 : 6),
      petalMat.clone()
    );
    p.userData = {
      vx: (Math.random() - 0.5) * 0.012,
      vy: -0.006 - Math.random() * 0.014,
      vz: (Math.random() - 0.5) * 0.01,
      life: Math.random(),
    };
    p.position.set(
      (Math.random() - 0.5) * 3,
      1 + Math.random() * 3,
      (Math.random() - 0.5) * 2
    );
    scene.add(p);
    petalPool.push(p);
  }

  // Interaction
  let dragging = false;
  let prevX = 0;
  let prevY = 0;
  let rotY = 0.35;
  let rotX = 0.12;
  let targetRotY = rotY;
  let targetRotX = rotX;
  let zoom = 5.0;
  let targetZoom = 5.0;
  const mouse = new THREE.Vector2(0.5, 0.55);

  function setSize() {
    const w = wrap.clientWidth;
    const h = wrap.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  setSize();
  window.addEventListener("resize", setSize);

  wrap.addEventListener("pointerdown", (e) => {
    dragging = true;
    prevX = e.clientX;
    prevY = e.clientY;
    wrap.setPointerCapture?.(e.pointerId);
  });
  window.addEventListener("pointerup", () => {
    dragging = false;
  });
  window.addEventListener("pointermove", (e) => {
    const rect = wrap.getBoundingClientRect();
    mouse.x = (e.clientX - rect.left) / rect.width;
    mouse.y = (e.clientY - rect.top) / rect.height;
    if (!dragging) return;
    const dx = e.clientX - prevX;
    const dy = e.clientY - prevY;
    prevX = e.clientX;
    prevY = e.clientY;
    targetRotY += dx * 0.008;
    targetRotX = Math.max(-0.4, Math.min(0.55, targetRotX + dy * 0.005));
  });
  wrap.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      targetZoom = Math.max(2.8, Math.min(7.5, targetZoom + e.deltaY * 0.004));
    },
    { passive: false }
  );

  // Pause when off-screen (saves battery on phones)
  let visible = true;
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(wrap);
  }

  // FPS throttle on low-end (~30fps)
  const frameInterval = lowEnd ? 1000 / 30 : 0;
  let lastFrame = 0;
  const clock = new THREE.Clock();
  let wingPhase = 0;
  let started = false;

  function animate(now) {
    requestAnimationFrame(animate);
    if (!visible) return;
    if (frameInterval && now - lastFrame < frameInterval) return;
    lastFrame = now;

    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;

    rotY += (targetRotY - rotY) * 0.08;
    rotX += (targetRotX - rotX) * 0.08;
    zoom += (targetZoom - zoom) * 0.08;

    const floatY = Math.sin(t * 0.65) * 0.09;
    const floatX = Math.sin(t * 0.4) * 0.035;
    bouquetRoot.position.set(floatX, floatY, 0);
    bouquetRoot.rotation.y = rotY;
    bouquetRoot.rotation.x = rotX + Math.sin(t * 0.45) * 0.025;

    camera.position.set(0, 0.65 + rotX * 0.55, zoom);
    camera.lookAt(0, 0.45, 0);

    // Butterfly — stable idle hover just above the bouquet
    const idleX = 0.15 + Math.sin(t * 0.35) * 0.06;
    const idleY = 1.55 + Math.sin(t * 0.55) * 0.04;
    const idleZ = 0.55 + Math.cos(t * 0.3) * 0.04;
    butterflyRoot.position.lerp(new THREE.Vector3(idleX, idleY, idleZ), 0.06);
    butterflyRoot.rotation.y = 0.35 + Math.sin(t * 0.25) * 0.08;
    butterflyRoot.rotation.x = Math.sin(t * 0.4) * 0.05;
    butterflyRoot.rotation.z = Math.sin(t * 0.35) * 0.04;

    // Butterfly animation clips or procedural flap
    if (butterflyMixer) {
      butterflyMixer.update(dt);
    } else {
      wingPhase += lowEnd ? 0.28 : 0.4;
      const flap = Math.sin(wingPhase) * 0.55;
      if (wingBones.length >= 2) {
        wingBones[0].rotation.z = flap;
        wingBones[1].rotation.z = -flap;
      } else if (simpleWingFlap && butterflyModel) {
        butterflyModel.rotation.z = Math.sin(wingPhase) * 0.15;
      }
    }

    // Petals
    for (const p of petalPool) {
      const u = p.userData;
      p.position.x += u.vx;
      p.position.y += u.vy;
      p.position.z += u.vz;
      p.rotation.z += 0.025;
      p.material.opacity = 0.2 + u.life * 0.5;
      u.life -= 0.0018;
      if (p.position.y < -2.2 || u.life <= 0) {
        p.position.set(
          (Math.random() - 0.5) * 2.4,
          2.4 + Math.random() * 1.6,
          (Math.random() - 0.5) * 2
        );
        u.life = 1;
        u.vy = -0.006 - Math.random() * 0.014;
      }
    }

    glow.intensity = 0.65 + Math.sin(t * 1.0) * 0.1;
    renderer.render(scene, camera);
  }

  function startWhenReady() {
    const main = document.getElementById("main");
    const kick = () => {
      if (started) return;
      started = true;
      setSize();
      requestAnimationFrame(animate);
    };
    if (main && main.hidden) {
      document.getElementById("openGift")?.addEventListener("click", () => {
        setTimeout(kick, 750);
      }, { once: true });
    } else {
      kick();
    }
  }
  startWhenReady();
}
