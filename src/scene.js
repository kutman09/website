import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import gsap from 'gsap';

export function initScene(reducedMotion) {
  const container = document.querySelector('#scene');
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;
  container.appendChild(renderer.domElement);
  renderer.domElement.setAttribute('aria-hidden', 'true');
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, .1, 50);
  camera.position.set(0, .1, 9.9);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = new RoomEnvironment();
  const environmentTexture = pmrem.fromScene(environment, .04).texture;
  scene.environment = environmentTexture;
  environment.dispose(); pmrem.dispose();
  const studioLight = new THREE.DirectionalLight(0xe1e7ff, 4);
  studioLight.position.set(-3, 4, 4); scene.add(studioLight);
  const blueLight = new THREE.PointLight(0x3449ff, 22, 12);
  blueLight.position.set(3, -1.5, 3); scene.add(blueLight);
  const sculpture = new THREE.Group();
  sculpture.position.set(.08, .05, 0); scene.add(sculpture);
  const chrome = new THREE.MeshPhysicalMaterial({ color: 0xd5dce8, metalness: 1, roughness: .17, clearcoat: 1, clearcoatRoughness: .1, envMapIntensity: 1.5 });
  const blue = new THREE.MeshPhysicalMaterial({ color: 0x343bf4, metalness: .45, roughness: .17, clearcoat: 1, envMapIntensity: 1.7 });
  const geometries = [
    () => new THREE.TorusKnotGeometry(1.42, .51, 230, 40, 2, 3),
    () => new THREE.TorusKnotGeometry(1.4, .43, 230, 40, 3, 2),
    () => {
      const geometry = new THREE.TorusGeometry(1.56, .64, 48, 180);
      const positions = geometry.attributes.position;
      for (let i = 0; i < positions.count; i++) {
        const x = positions.getX(i), y = positions.getY(i), z = positions.getZ(i);
        positions.setXYZ(i, x, y, z + Math.sin(Math.atan2(y, x) * 3) * .55);
      }
      geometry.computeVertexNormals(); return geometry;
    },
  ];
  const knot = new THREE.Mesh(geometries[0](), chrome);
  knot.rotation.set(.4, -.55, -.5); sculpture.add(knot);
  const satellite = new THREE.Mesh(new THREE.SphereGeometry(.29, 40, 32), blue);
  satellite.position.set(-2.1, 1.65, .5); scene.add(satellite);
  const satelliteTwo = new THREE.Mesh(new THREE.SphereGeometry(.1, 24, 16), chrome);
  satelliteTwo.position.set(2.4, .9, .6); scene.add(satelliteTwo);
  const blueRing = new THREE.Mesh(new THREE.TorusGeometry(.39, .14, 24, 60), blue);
  blueRing.position.set(1.95, -1.85, .4); blueRing.rotation.set(.6, .5, -.5); scene.add(blueRing);
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 128; shadowCanvas.height = 128;
  const context = shadowCanvas.getContext('2d');
  const gradient = context.createRadialGradient(64, 64, 1, 64, 64, 64);
  gradient.addColorStop(0, 'rgba(48,57,91,0.21)'); gradient.addColorStop(.5, 'rgba(48,57,91,0.09)'); gradient.addColorStop(1, 'rgba(48,57,91,0)');
  context.fillStyle = gradient; context.fillRect(0, 0, 128, 128);
  const shadowTexture = new THREE.CanvasTexture(shadowCanvas);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(5, 1.4), new THREE.MeshBasicMaterial({ map: shadowTexture, transparent: true, depthWrite: false }));
  shadow.position.set(0, -2.5, -.8); shadow.rotation.x = -.6; scene.add(shadow);

  const pointer = new THREE.Vector2();
  let dragging = false, dragX = 0, dragY = 0, visible = true, paused = reducedMotion;
  let autoRotation = 0, frame = 0, lastTime = 0, elapsed = 0;
  container.addEventListener('pointermove', (event) => {
    const rect = container.getBoundingClientRect();
    pointer.set((event.clientX - rect.left) / rect.width * 2 - 1, (event.clientY - rect.top) / rect.height * 2 - 1);
    if (dragging) { autoRotation += (event.clientX - dragX) * .007; knot.rotation.x += (event.clientY - dragY) * .005; dragX = event.clientX; dragY = event.clientY; }
  });
  container.addEventListener('pointerleave', () => { pointer.set(0, 0); dragging = false; });
  container.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'touch') return;
    dragging = true; dragX = event.clientX; dragY = event.clientY; container.setPointerCapture(event.pointerId);
  });
  container.addEventListener('pointerup', () => { dragging = false; });
  container.addEventListener('pointercancel', () => { dragging = false; });
  function resize() {
    const width = container.clientWidth, height = container.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height); camera.aspect = width / height;
    camera.position.z = camera.aspect < 1 ? 10.1 / camera.aspect : 9.9;
    camera.updateProjectionMatrix();
  }
  const resizeObserver = new ResizeObserver(resize); resizeObserver.observe(container); resize();
  const pauseButton = document.createElement('button');
  pauseButton.className = 'motion-toggle'; pauseButton.setAttribute('aria-label', 'Приостановить анимацию 3D'); pauseButton.setAttribute('aria-pressed', String(paused));
  pauseButton.textContent = paused ? 'Движение: выкл.' : 'Движение: вкл.';
  document.querySelector('.art-bottom').appendChild(pauseButton);
  pauseButton.addEventListener('click', () => {
    paused = !paused; pauseButton.textContent = paused ? 'Движение: выкл.' : 'Движение: вкл.';
    pauseButton.setAttribute('aria-pressed', String(paused)); pauseButton.setAttribute('aria-label', paused ? 'Возобновить анимацию 3D' : 'Приостановить анимацию 3D');
    document.querySelector('.ticker-track').style.animationPlayState = paused ? 'paused' : 'running';
  });
  let form = 0;
  const changeButton = document.querySelector('#change-form');
  changeButton.addEventListener('click', () => {
    if (changeButton.disabled) return;
    changeButton.disabled = true; form = (form + 1) % geometries.length;
    const changeGeometry = () => { knot.geometry.dispose(); knot.geometry = geometries[form](); document.querySelector('#form-number').textContent = String(form + 1).padStart(3, '0'); };
    if (reducedMotion) { changeGeometry(); changeButton.disabled = false; return; }
    gsap.to(knot.scale, { x: .05, y: .05, z: .05, duration: .32, ease: 'power2.in', onComplete: () => {
      changeGeometry(); gsap.to(knot.scale, { x: 1, y: 1, z: 1, duration: .7, ease: 'back.out(1.4)', onComplete: () => { changeButton.disabled = false; } });
    } });
  });
  function render(time) {
    frame = requestAnimationFrame(render);
    const delta = Math.min((time - lastTime) / 1000, .04); lastTime = time;
    if (!visible || document.hidden) return;
    if (!paused) {
      elapsed += delta; if (!dragging) autoRotation += delta * .12;
      sculpture.position.y = Math.sin(elapsed * .7) * .11; satellite.position.y = 1.65 + Math.sin(elapsed * .85) * .15;
      blueRing.rotation.z = -.5 + elapsed * .16; satelliteTwo.position.y = .9 + Math.cos(elapsed) * .12;
    }
    const follow = 1 - Math.exp(-delta * 3);
    sculpture.rotation.y += ((reducedMotion ? 0 : pointer.x * .2) - sculpture.rotation.y) * follow;
    sculpture.rotation.x += ((reducedMotion ? 0 : pointer.y * .12) - sculpture.rotation.x) * follow;
    knot.rotation.y = -.55 + autoRotation; renderer.render(scene, camera);
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !frame) frame = requestAnimationFrame(render);
    else if (!visible) { cancelAnimationFrame(frame); frame = 0; }
  }, { rootMargin: '80px' }); observer.observe(container);
  renderer.domElement.addEventListener('webglcontextlost', (event) => { event.preventDefault(); cancelAnimationFrame(frame); frame = 0; container.classList.add('context-lost'); changeButton.disabled = true; });
  renderer.domElement.addEventListener('webglcontextrestored', () => { container.classList.remove('context-lost'); changeButton.disabled = false; if (!frame) frame = requestAnimationFrame(render); });
  addEventListener('pagehide', () => {
    cancelAnimationFrame(frame); resizeObserver.disconnect(); observer.disconnect(); renderer.dispose(); environmentTexture.dispose();
    scene.traverse((object) => { object.geometry?.dispose(); }); chrome.dispose(); blue.dispose(); shadow.material.dispose(); shadowTexture.dispose();
  }, { once: true });
}
