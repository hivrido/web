/**
 * Laboratorio de caminata — Three.js puro, sin React.
 *
 * Port del ejemplo `webgl_animation_walk` de three.js (r187) a la versión que
 * usa el sitio (0.170): `HDRLoader` todavía se llama `RGBELoader` y `Timer`
 * vive en addons. El personaje es el Soldier de Mixamo con tres clips
 * —Idle, Walk, Run— que se mezclan según las teclas.
 *
 * El componente crea la escena, le pasa el estado del teclado por `setKeys`
 * y escucha los cambios de clip por `onState`. Todo lo demás ocurre acá
 * adentro, una vez por frame, sin pasar por el estado de React.
 */

import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";
import { Timer } from "three/examples/jsm/misc/Timer.js";

import { DEFAULT_SETTINGS, type Clip, type Keys, type WalkSettings } from "./settings";

export type { Clip, Keys, WalkSettings };

const ASSETS = "/lab/walk/";
const BG = 0x0a0a0a;
const VIOLET = 0x7c3aed;
const VIOLET_SOFT = 0xa78bfa;
const ROTATE_SPEED = 0.05;
const UP = new THREE.Vector3(0, 1, 0);
const HALF_PI = Math.PI / 2;

/* Índices de los clips dentro de Soldier.glb. */
const CLIP_INDEX: Record<Clip, number> = { Idle: 0, Run: 1, Walk: 3 };

const unwrapRad = (r: number) => Math.atan2(Math.sin(r), Math.cos(r));

/* `_scheduleFading` es privado en los tipos, pero es lo que usa el ejemplo
   para cruzar dos clips sin resetear el peso del que sale. */
type FadingAction = THREE.AnimationAction & {
  _scheduleFading(duration: number, from: number, to: number): THREE.AnimationAction;
};

export class WalkScene {
  settings: WalkSettings = { ...DEFAULT_SETTINGS };
  onState?: (clip: Clip) => void;
  onLoad?: () => void;

  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private orbit: OrbitControls;
  private timer = new Timer();
  private group = new THREE.Group();
  private followGroup = new THREE.Group();
  private floor?: THREE.Mesh;
  private floorShift = 0;
  private skeleton?: THREE.SkeletonHelper;
  private mixer?: THREE.AnimationMixer;
  private actions?: Record<Clip, THREE.AnimationAction>;
  private current: Clip = "Idle";
  private keys: Keys = [0, 0, 0];
  private ease = new THREE.Vector3();
  private position = new THREE.Vector3();
  private rotate = new THREE.Quaternion();
  private disposed = false;

  constructor(private host: HTMLElement) {
    const { clientWidth: w, clientHeight: h } = host;

    this.camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100);
    this.camera.position.set(0, 2, -5);

    this.scene.background = new THREE.Color(BG);
    this.scene.fog = new THREE.Fog(BG, 2, 20);
    this.scene.add(this.group, this.followGroup);

    /* La luz principal sigue al personaje: la cámara de sombra es chica
       (4×4 m) y así la sombra queda nítida sin un mapa enorme. */
    const key = new THREE.DirectionalLight(0xffffff, 5);
    key.position.set(-2, 5, -3);
    key.castShadow = true;
    const cam = key.shadow.camera;
    cam.top = cam.right = 2;
    cam.bottom = cam.left = -2;
    cam.near = 3;
    cam.far = 8;
    key.shadow.mapSize.set(1024, 1024);
    this.followGroup.add(key, key.target);

    /* Contraluz violeta: recorta la silueta contra el fondo negro. */
    const rim = new THREE.DirectionalLight(VIOLET_SOFT, 2.5);
    rim.position.set(2, 3, 4);
    this.followGroup.add(rim, rim.target);

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(w, h);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.5;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    host.appendChild(this.renderer.domElement);

    this.orbit = new OrbitControls(this.camera, this.renderer.domElement);
    this.orbit.target.set(0, 1, 0);
    this.orbit.enableDamping = true;
    this.orbit.enablePan = false;
    this.orbit.maxPolarAngle = HALF_PI - 0.05;
    this.orbit.update();

    this.load();
    this.renderer.setAnimationLoop(this.frame);
  }

  setKeys(keys: Keys) {
    this.keys = keys;
  }

  setSettings(patch: Partial<WalkSettings>) {
    Object.assign(this.settings, patch);
    if (this.skeleton) this.skeleton.visible = this.settings.showSkeleton;
  }

  resize() {
    const { clientWidth: w, clientHeight: h } = this.host;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  dispose() {
    this.disposed = true;
    this.renderer.setAnimationLoop(null);
    this.orbit.dispose();
    this.timer.dispose();
    this.mixer?.stopAllAction();
    this.scene.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.geometry.dispose();
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        for (const m of mats) {
          for (const v of Object.values(m)) if (v instanceof THREE.Texture) v.dispose();
          m.dispose();
        }
      }
    });
    this.scene.environment?.dispose();
    this.skeleton?.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }

  private async load() {
    const [hdr, gltf] = await Promise.all([
      new RGBELoader().setPath(ASSETS).loadAsync("lobe.hdr"),
      new GLTFLoader().setPath(ASSETS).loadAsync("Soldier.glb"),
    ]);
    if (this.disposed) {
      hdr.dispose();
      return;
    }

    hdr.mapping = THREE.EquirectangularReflectionMapping;
    this.scene.environment = hdr;
    this.scene.environmentIntensity = 1.5;

    this.addFloor();
    this.addModel(gltf);
    this.onLoad?.();
  }

  private addFloor() {
    const size = 50;
    const repeat = 16;
    const anisotropy = this.renderer.capabilities.getMaxAnisotropy();
    const loader = new THREE.TextureLoader().setPath(ASSETS);

    const tile = (file: string, srgb: boolean) => {
      const t = loader.load(file);
      if (srgb) t.colorSpace = THREE.SRGBColorSpace;
      t.repeat.set(repeat, repeat);
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.anisotropy = anisotropy;
      return t;
    };

    const geo = new THREE.PlaneGeometry(size, size, 50, 50);
    geo.rotateX(-HALF_PI);
    const floor = new THREE.Mesh(
      geo,
      new THREE.MeshStandardMaterial({
        map: tile("FloorsCheckerboard_S_Diffuse.jpg", true),
        normalMap: tile("FloorsCheckerboard_S_Normal.jpg", false),
        normalScale: new THREE.Vector2(0.5, 0.5),
        color: 0x2a2433,
        depthWrite: false,
        roughness: 0.85,
      }),
    );
    floor.receiveShadow = true;
    this.scene.add(floor);
    this.floor = floor;
    /* El piso salta de a cuatro baldosas para seguir al personaje sin que
       se note: el patrón cae siempre en el mismo lugar. */
    this.floorShift = (size / repeat) * 4;

    const bulb = new THREE.PointLight(VIOLET, 2, 500, 2);
    bulb.add(
      new THREE.Mesh(
        new THREE.SphereGeometry(0.05, 16, 8),
        new THREE.MeshStandardMaterial({ emissive: VIOLET_SOFT, emissiveIntensity: 1, color: 0x000000 }),
      ),
    );
    bulb.position.set(1, 0.1, -3);
    bulb.castShadow = true;
    floor.add(bulb);
  }

  private addModel(gltf: { scene: THREE.Group; animations: THREE.AnimationClip[] }) {
    const model = gltf.scene;
    this.group.add(model);
    model.rotation.y = Math.PI;
    this.group.rotation.y = Math.PI;

    model.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      const mat = o.material as THREE.MeshStandardMaterial;
      mat.color.set(1, 1, 1);
      if (o.name === "vanguard_Mesh") {
        o.castShadow = true;
        o.receiveShadow = true;
        mat.metalness = 1;
        mat.roughness = 0.2;
        mat.metalnessMap = mat.map;
      } else {
        mat.metalness = 1;
        mat.roughness = 0;
        mat.transparent = true;
        mat.opacity = 0.8;
      }
    });

    this.skeleton = new THREE.SkeletonHelper(model);
    (this.skeleton.material as THREE.LineBasicMaterial).color.set(VIOLET_SOFT);
    this.skeleton.visible = this.settings.showSkeleton;
    this.scene.add(this.skeleton);

    this.mixer = new THREE.AnimationMixer(model);
    const mixer = this.mixer;
    const action = (c: Clip) => mixer.clipAction(gltf.animations[CLIP_INDEX[c]]);
    this.actions = { Idle: action("Idle"), Walk: action("Walk"), Run: action("Run") };

    for (const [name, a] of Object.entries(this.actions)) {
      a.enabled = true;
      a.setEffectiveTimeScale(1);
      if (name !== "Idle") a.setEffectiveWeight(0);
    }
    this.actions.Idle.play();
  }

  private frame = (time: number) => {
    this.timer.update(time);
    this.update(this.timer.getDelta());
    this.renderer.render(this.scene, this.camera);
  };

  private update(delta: number) {
    const { actions, keys, settings } = this;
    if (actions) {
      const moving = keys[0] !== 0 || keys[1] !== 0;
      const next: Clip = moving ? (keys[2] ? "Run" : "Walk") : "Idle";
      if (next !== this.current) this.crossfade(actions[this.current], actions[next], next);
    }

    if (this.current !== "Idle") this.move(delta, settings);

    this.mixer?.update(delta);
    this.orbit.update();
  }

  private crossfade(from: THREE.AnimationAction, to: THREE.AnimationAction, next: Clip) {
    const fade = this.settings.fadeDuration;
    this.current = next;

    if (this.settings.syncTransition) {
      to.reset();
      to.weight = 1;
      to.stopFading();
      from.stopFading();
      /* Walk y Run arrancan en la misma fase del paso que el clip que sale:
         el pie que estaba apoyado sigue apoyado. */
      if (next !== "Idle") to.time = from.time * (to.getClip().duration / from.getClip().duration);
      (from as FadingAction)._scheduleFading(fade, from.getEffectiveWeight(), 0);
      (to as FadingAction)._scheduleFading(fade, to.getEffectiveWeight(), 1);
      to.play();
    } else {
      to.enabled = true;
      to.setEffectiveTimeScale(1);
      to.setEffectiveWeight(1);
      from.fadeOut(fade);
      to.reset().fadeIn(fade).play();
    }

    this.onState?.(next);
  }

  private move(delta: number, settings: WalkSettings) {
    const { keys, ease, position, rotate } = this;
    const azimuth = this.orbit.getAzimuthalAngle();
    const velocity = this.current === "Run" ? settings.runVelocity : settings.walkVelocity;

    /* La dirección de las teclas es relativa a la cámara, no al mundo. */
    ease.set(keys[1], 0, keys[0]).multiplyScalar(velocity * delta);
    rotate.setFromAxisAngle(UP, unwrapRad(Math.atan2(ease.x, ease.z) + azimuth));
    ease.applyAxisAngle(UP, azimuth);

    position.add(ease);
    this.camera.position.add(ease);
    this.group.position.copy(position);
    this.group.quaternion.rotateTowards(rotate, ROTATE_SPEED);
    this.orbit.target.copy(position).add(UP);
    this.followGroup.position.copy(position);

    const floor = this.floor;
    if (floor) {
      const dx = position.x - floor.position.x;
      const dz = position.z - floor.position.z;
      if (Math.abs(dx) > this.floorShift) floor.position.x += dx;
      if (Math.abs(dz) > this.floorShift) floor.position.z += dz;
    }
  }
}
