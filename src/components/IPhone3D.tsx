import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import {
  Center,
  Environment,
  Lightformer,
  PresentationControls,
  useGLTF,
  useTexture,
} from '@react-three/drei';
import * as THREE from 'three';
import type { Group } from 'three';
import type { MotionValue } from 'framer-motion';

interface IPhoneModelProps {
  scrollYProgress?: MotionValue<number>;
  mobileMode?: boolean;
}

const DRAW_VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const DRAW_FRAGMENT_SHADER = `
  uniform sampler2D uMap;
  uniform float uProgress;
  uniform float uVertical;
  varying vec2 vUv;

  void main() {
    vec4 tex = texture2D(uMap, vUv);
    if (tex.a < 0.05) discard;

    // Reveal top-to-bottom if uVertical > 0.5, else left-to-right
    float coord = uVertical > 0.5 ? (1.0 - vUv.y) : vUv.x;
    float mask = 1.0 - smoothstep(uProgress - 0.08, uProgress + 0.02, coord);
    if (mask <= 0.01) discard;

    gl_FragColor = vec4(vec3(0.0, 0.4902, 0.8941), tex.a * mask);
  }
`;

const SCREEN_SLIDE_FRAGMENT_SHADER = `
  uniform sampler2D uMapBase;
  uniform sampler2D uMapQr;
  uniform sampler2D uMapRefund;
  uniform sampler2D uMapBooking;
  uniform float uSlide;
  uniform float uSlide2;
  uniform float uSlide3;
  varying vec2 vUv;

  void main() {
    vec4 baseCol = texture2D(uMapBase, vUv);
    vec4 qrCol = texture2D(uMapQr, vUv);
    vec4 refundCol = texture2D(uMapRefund, vUv);
    vec4 bookingCol = texture2D(uMapBooking, vUv);
    float t1 = smoothstep(0.0, 1.0, uSlide);
    float t2 = smoothstep(0.0, 1.0, uSlide2);
    float t3 = smoothstep(0.0, 1.0, uSlide3);
    vec4 step1 = mix(baseCol, qrCol, t1);
    vec4 step2 = mix(step1, refundCol, t2);
    gl_FragColor = mix(step2, bookingCol, t3);
    #include <colorspace_fragment>
  }
`;

function IPhoneModel({ scrollYProgress, mobileMode = false }: IPhoneModelProps) {
  const groupRef = useRef<Group>(null);
  const graffitiGroupRef = useRef<Group>(null);
  const sideLeftRef = useRef<THREE.Mesh>(null);
  const sideRightRef = useRef<THREE.Mesh>(null);
  const stickerRefs = useRef<(Group | null)[]>([]);
  const stickerMatsCache = useRef<THREE.Material[][]>([]);
  const { scene } = useGLTF('/models/iphone.glb');
  const screenTexture = useTexture('/images/iphone-screen.jpg');
  const screenQrTexture = useTexture('/images/iphone-screen-qr.png');
  const screenRefundTexture = useTexture('/images/iphone-screen-refund.jpg');
  const screenBookingTexture = useTexture('/images/iphone-screen-booking.png');
  const graffitiTexture = useTexture('/images/iphone-graffiti.png');
  const sideLineLeft = useTexture('/images/side-line-left.png');
  const sideLineRight = useTexture('/images/side-line-right.png');
  const sideLineLeft2 = useTexture('/images/side-line-left-2.png');
  const sideLineRight2 = useTexture('/images/side-line-right-2.png');

  const stickerHelmet = useTexture('/images/stickers/helmet.webp');
  const stickerBoots = useTexture('/images/stickers/boots.webp');
  const stickerSkis = useTexture('/images/stickers/skis.webp');
  const stickerGoggles = useTexture('/images/stickers/goggles.webp');

  const screenBounds = useMemo(() => {
    const box = new THREE.Box3().setFromObject(scene);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    return { size, center, minZ: box.min.z, maxZ: box.max.z };
  }, [scene]);

  const screenGeometry = useMemo(() => {
    const w = screenBounds.size.x * 0.935;
    const h = screenBounds.size.y * 0.968;
    const r = w * 0.185; // iPhone screen corner radius

    const shape = new THREE.Shape();
    const x = -w / 2;
    const y = -h / 2;

    shape.moveTo(x + r, y);
    shape.lineTo(x + w - r, y);
    shape.quadraticCurveTo(x + w, y, x + w, y + r);
    shape.lineTo(x + w, y + h - r);
    shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    shape.lineTo(x + r, y + h);
    shape.quadraticCurveTo(x, y + h, x, y + h - r);
    shape.lineTo(x, y + r);
    shape.quadraticCurveTo(x, y, x + r, y);

    const geom = new THREE.ShapeGeometry(shape, 16);
    const pos = geom.attributes.position;
    const uvs = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) {
      uvs[i * 2] = (pos.getX(i) - x) / w;
      uvs[i * 2 + 1] = (pos.getY(i) - y) / h;
    }
    geom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    return geom;
  }, [screenBounds]);

  const screenMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: DRAW_VERTEX_SHADER,
        fragmentShader: SCREEN_SLIDE_FRAGMENT_SHADER,
        uniforms: {
          uMapBase: { value: screenTexture },
          uMapQr: { value: screenQrTexture },
          uMapRefund: { value: screenRefundTexture },
          uMapBooking: { value: screenBookingTexture },
          uSlide: { value: 0 },
          uSlide2: { value: 0 },
          uSlide3: { value: 0 },
        },
        toneMapped: false,
      }),
    [screenTexture, screenQrTexture, screenRefundTexture, screenBookingTexture]
  );

  const graffitiMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: DRAW_VERTEX_SHADER,
        fragmentShader: DRAW_FRAGMENT_SHADER,
        uniforms: {
          uMap: { value: graffitiTexture },
          uProgress: { value: 0 },
          uVertical: { value: 0 },
        },
        transparent: true,
        depthWrite: false,
      }),
    [graffitiTexture]
  );

  const sideLineLeftMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: DRAW_VERTEX_SHADER,
        fragmentShader: DRAW_FRAGMENT_SHADER,
        uniforms: {
          uMap: { value: sideLineLeft },
          uProgress: { value: 0 },
          uVertical: { value: 1 },
        },
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    [sideLineLeft]
  );

  const sideLineRightMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: DRAW_VERTEX_SHADER,
        fragmentShader: DRAW_FRAGMENT_SHADER,
        uniforms: {
          uMap: { value: sideLineRight },
          uProgress: { value: 0 },
          uVertical: { value: 1 },
        },
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    [sideLineRight]
  );

  useEffect(() => {
    screenTexture.colorSpace = THREE.SRGBColorSpace;
    screenTexture.needsUpdate = true;
    screenQrTexture.colorSpace = THREE.SRGBColorSpace;
    screenQrTexture.needsUpdate = true;
    screenRefundTexture.colorSpace = THREE.SRGBColorSpace;
    screenRefundTexture.needsUpdate = true;
    screenBookingTexture.colorSpace = THREE.SRGBColorSpace;
    screenBookingTexture.needsUpdate = true;
    graffitiTexture.colorSpace = THREE.SRGBColorSpace;
    graffitiTexture.needsUpdate = true;
    sideLineLeft.colorSpace = THREE.SRGBColorSpace;
    sideLineLeft.needsUpdate = true;
    sideLineRight.colorSpace = THREE.SRGBColorSpace;
    sideLineRight.needsUpdate = true;
    stickerHelmet.colorSpace = THREE.SRGBColorSpace;
    stickerHelmet.needsUpdate = true;
    stickerBoots.colorSpace = THREE.SRGBColorSpace;
    stickerBoots.needsUpdate = true;
    stickerSkis.colorSpace = THREE.SRGBColorSpace;
    stickerSkis.needsUpdate = true;
    stickerGoggles.colorSpace = THREE.SRGBColorSpace;
    stickerGoggles.needsUpdate = true;

    scene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.castShadow = false;
        mesh.receiveShadow = false;

        const mats = Array.isArray(mesh.material)
          ? mesh.material
          : mesh.material
            ? [mesh.material]
            : [];
        const matName = mats.map((m) => m.name).join(' ');
        const target = `${mesh.name} ${matName}`.toLowerCase();

        // Hide built-in GLB OLED screen mesh (completely covered by our custom rounded screenGeometry)
        if (target.includes('oled')) {
          mesh.visible = false;
          return;
        }

        mats.forEach((m) => {
          const phys = m as THREE.MeshPhysicalMaterial;
          // CRITICAL: Disable KHR_materials_transmission on tiny lens/tinted glass so Three.js
          // NEVER runs a 2nd full-screen RGBA16F MSAA scene render + mipmap generation every frame!
          if (typeof phys.transmission === 'number' && phys.transmission > 0) {
            phys.transmission = 0;
            phys.thickness = 0;
            phys.transparent = true;
            phys.opacity = 0.42;
            phys.roughness = 0.08;
            phys.metalness = 0.85;
            phys.needsUpdate = true;
          }

          if (!target.includes('lens') && !target.includes('camera')) {
            if (phys.color) {
              phys.color.set('#6e7682');
              phys.needsUpdate = true;
            }
          }
        });
      }
    });
  }, [scene, screenTexture]);

  const stickerLayout = useMemo(
    () => [
      { tex: stickerBoots, pos: [0.052, 0.036, screenBounds.minZ - 0.004], rot: -0.15, width: 0.026, dx: 0.005, dy: 0.007, speed: 0.028, rotFactor: 0.08, phase: 0.0, start: 0.3, fadeOutStart: 0.63 },
      { tex: stickerSkis, pos: [-0.044, 0.068, screenBounds.minZ - 0.005], rot: -0.82, width: 0.046, dx: -0.0085, dy: 0.0055, speed: 0.042, rotFactor: -0.1, phase: 1.4, start: 0.325, fadeOutStart: 0.56 },
      { tex: stickerGoggles, pos: [-0.042, -0.048, screenBounds.minZ - 0.005], rot: 0.08, width: 0.042, dx: 0.007, dy: -0.006, speed: 0.034, rotFactor: 0.06, phase: 2.8, start: 0.35, fadeOutStart: 0.67 },
      { tex: stickerHelmet, pos: [0.048, -0.072, screenBounds.minZ - 0.004], rot: 0.14, width: 0.028, dx: -0.006, dy: -0.0075, speed: 0.024, rotFactor: -0.09, phase: 4.1, start: 0.375, fadeOutStart: 0.595 },
    ],
    [stickerBoots, stickerSkis, stickerGoggles, stickerHelmet, screenBounds.minZ]
  );

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;

    if (scrollYProgress && mobileMode) {
      const p = scrollYProgress.get();

      // Entrance rise [0.00..0.12]
      const enterT = Math.min(1, Math.max(0, p / 0.12));
      const enterEased = 1 - Math.pow(1 - enterT, 3);
      const enterOffsetY = -(1 - enterEased) * 1.1;

      // Rotate smoothly from back (0) to front screen (Math.PI - 0.32) during [0.06..0.28]
      const norm = Math.min(1, Math.max(0, (p - 0.06) / 0.22));
      const eased = 1 - Math.pow(1 - norm, 3);
      const targetRotY = eased * (Math.PI - 0.32);
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetRotY,
        0.16
      );

      // Lift phone gently upward [0.32..0.42] so bottom ribbons sit cleanly underneath
      const liftT = Math.min(1, Math.max(0, (p - 0.32) / 0.1));
      const liftEased =
        liftT < 0.5
          ? 4 * liftT * liftT * liftT
          : 1 - Math.pow(-2 * liftT + 2, 3) / 2;

      const bobY = Math.sin(t * 1.2) * (0.055 - liftEased * 0.02);
      const targetScale = 1.08 - liftEased * 0.06;
      const targetY = enterOffsetY + liftEased * 0.58 + bobY;

      groupRef.current.scale.setScalar(
        THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, 0.12)
      );
      groupRef.current.position.x = THREE.MathUtils.lerp(
        groupRef.current.position.x,
        0,
        0.12
      );
      groupRef.current.position.y = THREE.MathUtils.lerp(
        groupRef.current.position.y,
        targetY,
        0.12
      );

      // Crossfade the 4 app screens synced to the 3 bottom ribbons
      const qrNorm = Math.min(1, Math.max(0, (p - 0.36) / 0.08));
      const qrEased = 1 - Math.pow(1 - qrNorm, 3);
      screenMat.uniforms.uSlide.value = THREE.MathUtils.lerp(
        screenMat.uniforms.uSlide.value,
        qrEased,
        0.14
      );

      const refundNorm = Math.min(1, Math.max(0, (p - 0.56) / 0.08));
      const refundEased = 1 - Math.pow(1 - refundNorm, 3);
      screenMat.uniforms.uSlide2.value = THREE.MathUtils.lerp(
        screenMat.uniforms.uSlide2.value,
        refundEased,
        0.14
      );

      const bookingNorm = Math.min(1, Math.max(0, (p - 0.76) / 0.08));
      const bookingEased = 1 - Math.pow(1 - bookingNorm, 3);
      screenMat.uniforms.uSlide3.value = THREE.MathUtils.lerp(
        screenMat.uniforms.uSlide3.value,
        bookingEased,
        0.14
      );

      // Draw graffiti & 2-frame boiling blue comic side lines [0.02..0.18], fade out [0.34..0.42] as Ribbon 1 enters
      const drawIn = Math.min(1, Math.max(0, (p - 0.02) / 0.16));
      const hideOut = 1 - Math.min(1, Math.max(0, (p - 0.34) / 0.08));
      const lineTarget = drawIn * hideOut;

      graffitiMat.uniforms.uProgress.value = THREE.MathUtils.lerp(
        graffitiMat.uniforms.uProgress.value,
        drawIn,
        0.14
      );
      sideLineLeftMat.uniforms.uProgress.value = THREE.MathUtils.lerp(
        sideLineLeftMat.uniforms.uProgress.value,
        lineTarget,
        0.14
      );
      sideLineRightMat.uniforms.uProgress.value = THREE.MathUtils.lerp(
        sideLineRightMat.uniforms.uProgress.value,
        lineTarget,
        0.14
      );

      if (graffitiGroupRef.current) {
        graffitiGroupRef.current.visible = groupRef.current.rotation.y < 1.75;
      }
      const linesVisible = sideLineLeftMat.uniforms.uProgress.value > 0.005;
      if (sideLeftRef.current) sideLeftRef.current.visible = linesVisible;
      if (sideRightRef.current) sideRightRef.current.visible = linesVisible;

      if (sideLineLeftMat.uniforms.uProgress.value >= 0.96) {
        const frame = Math.floor(t / 0.2) % 2;
        sideLineLeftMat.uniforms.uMap.value =
          frame === 0 ? sideLineLeft : sideLineLeft2;
        sideLineRightMat.uniforms.uMap.value =
          frame === 0 ? sideLineRight : sideLineRight2;
      } else {
        sideLineLeftMat.uniforms.uMap.value = sideLineLeft;
        sideLineRightMat.uniforms.uMap.value = sideLineRight;
      }
    } else if (scrollYProgress) {
      const p = scrollYProgress.get();

      // Smooth entrance rise in 3D space synced with fade-in [0.14..0.21] so phone lands dead-center
      const enterT = Math.min(1, Math.max(0, (p - 0.14) / 0.07));
      const enterEased = 1 - Math.pow(1 - enterT, 3);
      const enterOffsetY = -(1 - enterEased) * 1.4;

      // Rotate phone from back (0) to front screen (Math.PI - 0.35) during [0.24..0.44]
      const norm = Math.min(1, Math.max(0, (p - 0.24) / 0.2));
      const eased = 1 - Math.pow(1 - norm, 3);
      const targetRotY = eased * (Math.PI - 0.35);
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetRotY,
        0.16
      );

      // Block 3 Step 1 (Figma 93:211): enlarge phone & shift right + slightly down [0.55..0.615]
      const b3Step1 = Math.min(1, Math.max(0, (p - 0.55) / 0.065));
      const b3Step1Eased = 1 - Math.pow(1 - b3Step1, 3);

      // Block 3 Step 2 (Figma 94:234): pan phone left & up together with Ribbon 1 [0.655..0.695]
      const b3Step2 = Math.min(1, Math.max(0, (p - 0.655) / 0.04));
      const b3Step2Eased =
        b3Step2 < 0.5
          ? 4 * b3Step2 * b3Step2 * b3Step2
          : 1 - Math.pow(-2 * b3Step2 + 2, 3) / 2;

      // Block 3 Step 3 (Figma 95:250): pan phone right & up together with Ribbons 1 & 2 [0.76..0.795]
      const b3Step3 = Math.min(1, Math.max(0, (p - 0.76) / 0.035));
      const b3Step3Eased =
        b3Step3 < 0.5
          ? 4 * b3Step3 * b3Step3 * b3Step3
          : 1 - Math.pow(-2 * b3Step3 + 2, 3) / 2;

      // Block 3 Exit: after 2-scroll hold [0.845..0.90] & ribbons un-draw, phone slides up [0.945..0.98]
      const b3Exit = Math.min(1, Math.max(0, (p - 0.945) / 0.035));
      const b3ExitEased = b3Exit * b3Exit * (3 - 2 * b3Exit);
      const exitOffsetY = b3ExitEased * 5.2;

      const targetScale = 1 + b3Step1Eased * 0.42;
      const baseOffsetX = -0.18 * (1 - b3Step1Eased);
      const targetX =
        baseOffsetX +
        b3Step1Eased * 1.42 -
        b3Step2Eased * 2.15 +
        b3Step3Eased * 1.88;
      const bobY = Math.sin(t * 1.2) * (0.06 - b3Step1Eased * 0.02);
      const targetY =
        enterOffsetY -
        b3Step1Eased * 0.92 +
        b3Step2Eased * 0.64 +
        b3Step3Eased * 1.52 +
        exitOffsetY +
        bobY;

      groupRef.current.scale.setScalar(
        THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, 0.1)
      );
      groupRef.current.position.x = THREE.MathUtils.lerp(
        groupRef.current.position.x,
        targetX,
        0.1
      );
      groupRef.current.position.y = THREE.MathUtils.lerp(
        groupRef.current.position.y,
        targetY,
        0.1
      );

      // Crossfade QR-code screen when Ribbon 1 appears [0.56..0.615]
      const qrNorm = Math.min(1, Math.max(0, (p - 0.56) / 0.055));
      const qrEased = 1 - Math.pow(1 - qrNorm, 3);
      screenMat.uniforms.uSlide.value = THREE.MathUtils.lerp(
        screenMat.uniforms.uSlide.value,
        qrEased,
        0.12
      );

      // Crossfade Refund screen when Ribbon 2 appears [0.675..0.725]
      const refundNorm = Math.min(1, Math.max(0, (p - 0.675) / 0.05));
      const refundEased = 1 - Math.pow(1 - refundNorm, 3);
      screenMat.uniforms.uSlide2.value = THREE.MathUtils.lerp(
        screenMat.uniforms.uSlide2.value,
        refundEased,
        0.12
      );

      // Crossfade Booking details screen when Ribbon 3 appears [0.78..0.83]
      const bookingNorm = Math.min(1, Math.max(0, (p - 0.78) / 0.05));
      const bookingEased = 1 - Math.pow(1 - bookingNorm, 3);
      screenMat.uniforms.uSlide3.value = THREE.MathUtils.lerp(
        screenMat.uniforms.uSlide3.value,
        bookingEased,
        0.12
      );

      // Drawing reveal for graffiti & side lines in block 2, then hide side lines in block 3 (p > 0.60)
      const drawIn = Math.min(1, Math.max(0, (p - 0.17) / 0.13));
      const hideOut = 1 - Math.min(1, Math.max(0, (p - 0.6) / 0.1));
      const lineTarget = drawIn * hideOut;

      graffitiMat.uniforms.uProgress.value = THREE.MathUtils.lerp(
        graffitiMat.uniforms.uProgress.value,
        drawIn,
        0.14
      );
      sideLineLeftMat.uniforms.uProgress.value = THREE.MathUtils.lerp(
        sideLineLeftMat.uniforms.uProgress.value,
        lineTarget,
        0.14
      );
      sideLineRightMat.uniforms.uProgress.value = THREE.MathUtils.lerp(
        sideLineRightMat.uniforms.uProgress.value,
        lineTarget,
        0.14
      );

      // Cull back-facing graffiti once phone has rotated to front, and cull side lines when hidden
      if (graffitiGroupRef.current) {
        graffitiGroupRef.current.visible = groupRef.current.rotation.y < 1.75;
      }
      const linesVisible = sideLineLeftMat.uniforms.uProgress.value > 0.005;
      if (sideLeftRef.current) sideLeftRef.current.visible = linesVisible;
      if (sideRightRef.current) sideRightRef.current.visible = linesVisible;

      // Alternate side lines every 0.2s once drawing finishes
      if (sideLineLeftMat.uniforms.uProgress.value >= 0.96) {
        const frame = Math.floor(t / 0.2) % 2;
        sideLineLeftMat.uniforms.uMap.value =
          frame === 0 ? sideLineLeft : sideLineLeft2;
        sideLineRightMat.uniforms.uMap.value =
          frame === 0 ? sideLineRight : sideLineRight2;
      } else {
        sideLineLeftMat.uniforms.uMap.value = sideLineLeft;
        sideLineRightMat.uniforms.uMap.value = sideLineRight;
      }
    } else {
      groupRef.current.rotation.y = Math.sin(t * 0.45) * 0.22;
      graffitiMat.uniforms.uProgress.value = 1;
      sideLineLeftMat.uniforms.uProgress.value = 1;
      sideLineRightMat.uniforms.uProgress.value = 1;
    }

    // Soft Apple-style mouse parallax & staggered smooth reveal on stickers
    const px = state.pointer.x;
    const py = state.pointer.y;
    const p = scrollYProgress ? scrollYProgress.get() : 1;

    stickerLayout.forEach((st, idx) => {
      const g = stickerRefs.current[idx];
      if (!g) return;

      const stStart = mobileMode ? 0.12 + idx * 0.025 : st.start;
      const revealIn = Math.min(1, Math.max(0, (p - stStart) / 0.09));
      const fadeOutInBlock3 = mobileMode
        ? 1 - Math.min(1, Math.max(0, (p - 0.34) / 0.08))
        : 1 - Math.min(1, Math.max(0, (p - st.fadeOutStart) / 0.06));
      const reveal = revealIn * fadeOutInBlock3;
      const easedReveal = 1 - Math.pow(1 - reveal, 3);

      const isVisible = easedReveal > 0.004;
      g.visible = isVisible;
      if (!isVisible) return;

      const floatX = Math.sin(t * 0.9 + st.phase) * 0.0014;
      const floatY = Math.cos(t * 1.1 + st.phase) * 0.0016;
      const targetX = screenBounds.center.x + st.pos[0] - px * st.dx + floatX;
      const targetY = screenBounds.center.y + st.pos[1] + py * st.dy + floatY;
      const targetRotZ = st.rot + px * st.rotFactor;
      const targetScale = 0.78 + easedReveal * 0.22;

      g.position.x = THREE.MathUtils.lerp(g.position.x, targetX, st.speed);
      g.position.y = THREE.MathUtils.lerp(g.position.y, targetY, st.speed);
      g.rotation.z = THREE.MathUtils.lerp(g.rotation.z, targetRotZ, st.speed);
      g.scale.setScalar(THREE.MathUtils.lerp(g.scale.x, targetScale, 0.08));

      // Cache child materials once per sticker group instead of g.traverse() every frame
      let mats = stickerMatsCache.current[idx];
      if (!mats || mats.length === 0) {
        mats = [];
        g.traverse((child) => {
          const mesh = child as THREE.Mesh;
          if (mesh.isMesh && mesh.material && 'opacity' in mesh.material) {
            mats.push(mesh.material as THREE.Material);
          }
        });
        stickerMatsCache.current[idx] = mats;
      }
      for (let m = 0; m < mats.length; m++) {
        mats[m].opacity = THREE.MathUtils.lerp(mats[m].opacity, easedReveal, 0.08);
      }
    });
  });

  return (
    <group ref={groupRef}>
      <Center>
        <group scale={24}>
          <primitive object={scene} />
          {/* Rounded screen overlay fitting inside the iPhone bezel */}
          <mesh
            geometry={screenGeometry}
            position={[
              screenBounds.center.x,
              screenBounds.center.y,
              screenBounds.minZ - 0.0006,
            ]}
            rotation={[0, Math.PI, 0]}
          >
            <primitive object={screenMat} attach="material" />
          </mesh>

          {/* Chaotic graffiti decals spaced cleanly across the back of the iPhone */}
          <group ref={graffitiGroupRef}>
            {[
              { pos: [0.005, 0.036, 0.0007], rot: -0.18, scale: 0.78 },
              { pos: [0.004, -0.014, 0.0008], rot: 0.22, scale: 0.84 },
              { pos: [0.006, -0.064, 0.0009], rot: -0.14, scale: 0.78 },
            ].map((decal, idx) => (
              <mesh
                key={idx}
                position={[
                  screenBounds.center.x + decal.pos[0],
                  screenBounds.center.y + decal.pos[1],
                  screenBounds.maxZ + decal.pos[2],
                ]}
                rotation={[0, 0, decal.rot]}
              >
                <planeGeometry
                  args={[
                    screenBounds.size.x * decal.scale,
                    screenBounds.size.x * decal.scale * 0.66,
                  ]}
                />
                <primitive object={graffitiMat} attach="material" />
              </mesh>
            ))}
          </group>
          {/* Uploaded sketchy blue lines floating very close to both sides of the phone */}
          <mesh
            ref={sideLeftRef}
            position={[
              screenBounds.center.x - screenBounds.size.x * 0.57,
              screenBounds.center.y,
              0.002,
            ]}
          >
            <planeGeometry
              args={[screenBounds.size.x * 0.34, screenBounds.size.y * 0.98]}
            />
            <primitive object={sideLineLeftMat} attach="material" />
          </mesh>

          <mesh
            ref={sideRightRef}
            position={[
              screenBounds.center.x + screenBounds.size.x * 0.57,
              screenBounds.center.y,
              -0.002,
            ]}
          >
            <planeGeometry
              args={[screenBounds.size.x * 0.34, screenBounds.size.y * 0.98]}
            />
            <primitive object={sideLineRightMat} attach="material" />
          </mesh>
          {/* 4 stickers matching user layout with mouse parallax */}
          {stickerLayout.map((st, idx) => {
            if (!st.tex || !st.tex.image) return null;
            const aspect = st.tex.image.width / st.tex.image.height || 1;
            const height = st.width / aspect;
            return (
              <group
                key={`sticker-${idx}`}
                ref={(el) => {
                  stickerRefs.current[idx] = el;
                }}
                position={[
                  screenBounds.center.x + st.pos[0],
                  screenBounds.center.y + st.pos[1],
                  st.pos[2],
                ]}
                rotation={[0, Math.PI, st.rot]}
              >
                {/* Extruded thickness layers behind the glossy top (lightweight unlit material = 12 fewer PBR shaders) */}
                {[1, 2, 3].map((layer) => (
                  <mesh key={layer} position={[0, 0, -layer * 0.00028]}>
                    <planeGeometry args={[st.width, height]} />
                    <meshBasicMaterial
                      map={st.tex}
                      color="#cbd5e1"
                      transparent
                      alphaTest={0.5}
                      side={THREE.DoubleSide}
                    />
                  </mesh>
                ))}

                {/* Front holographic glossy epoxy top layer */}
                <mesh>
                  <planeGeometry args={[st.width, height]} />
                  <meshPhysicalMaterial
                    map={st.tex}
                    transparent
                    alphaTest={0.2}
                    side={THREE.DoubleSide}
                    metalness={0.35}
                    roughness={0.1}
                    clearcoat={1}
                    clearcoatRoughness={0.05}
                    iridescence={1}
                    iridescenceIOR={1.38}
                    iridescenceThicknessRange={[160, 780]}
                    envMapIntensity={1.9}
                  />
                </mesh>
              </group>
            );
          })}
        </group>
      </Center>
    </group>
  );
}

useGLTF.preload('/models/iphone.glb');
useTexture.preload([
  '/images/iphone-screen.jpg',
  '/images/iphone-screen-qr.png',
  '/images/iphone-screen-refund.jpg',
  '/images/iphone-screen-booking.png',
  '/images/iphone-graffiti.png',
  '/images/side-line-left.png',
  '/images/side-line-right.png',
  '/images/side-line-left-2.png',
  '/images/side-line-right-2.png',
  '/images/stickers/helmet.webp',
  '/images/stickers/boots.webp',
  '/images/stickers/skis.webp',
  '/images/stickers/goggles.webp',
]);

interface IPhone3DProps {
  scrollYProgress?: MotionValue<number>;
  mobileMode?: boolean;
  className?: string;
}

export function IPhone3D({
  scrollYProgress,
  mobileMode = false,
  className,
}: IPhone3DProps) {
  const [canvasActive, setCanvasActive] = useState(true);

  useEffect(() => {
    if (!scrollYProgress) return;
    // Allow 550ms initial shader/texture warmup on mount, then sleep whenever phone is off-screen
    let warmed = false;
    const minActive = mobileMode ? 0.002 : 0.11;
    const maxActive = mobileMode ? 0.998 : 0.985;
    const warmId = window.setTimeout(() => {
      warmed = true;
      const v = scrollYProgress.get();
      const shouldRun = v > minActive && v < maxActive;
      setCanvasActive((prev) => (prev === shouldRun ? prev : shouldRun));
    }, 550);

    const unsub = scrollYProgress.on('change', (v) => {
      if (!warmed) return;
      const shouldRun = v > minActive && v < maxActive;
      setCanvasActive((prev) => (prev === shouldRun ? prev : shouldRun));
    });

    return () => {
      window.clearTimeout(warmId);
      unsub();
    };
  }, [scrollYProgress, mobileMode]);

  return (
    <div
      className={
        className ?? 'h-screen w-full cursor-grab active:cursor-grabbing'
      }
    >
      <Canvas
        frameloop={canvasActive ? 'always' : 'never'}
        camera={{
          position: [0, 0, mobileMode ? 6.2 : 6.6],
          fov: mobileMode ? 43 : 42,
        }}
        dpr={1}
        gl={{
          powerPreference: 'high-performance',
          alpha: true,
          antialias: true,
          stencil: false,
          depth: true,
        }}
      >
        <ambientLight intensity={0.95} />
        <hemisphereLight intensity={0.65} color="#ffffff" groundColor="#cbd5e1" />
        <directionalLight position={[5, 6, 5]} intensity={1.3} />
        <directionalLight
          position={[-5, -2, 4]}
          intensity={0.5}
          color="#E6F2FD"
        />

        <PresentationControls
          global={false}
          cursor={true}
          snap={true}
          speed={1.5}
          zoom={1}
          rotation={[0.06, scrollYProgress ? 0 : Math.PI - 0.45, 0]}
          polar={[-Math.PI / 4, Math.PI / 4]}
          azimuth={[-Math.PI / 2, Math.PI / 2]}
        >
          <Suspense fallback={null}>
            <IPhoneModel
              scrollYProgress={scrollYProgress}
              mobileMode={mobileMode}
            />
          </Suspense>
        </PresentationControls>

        {/* Instant procedural studio environment (zero external HDR download) */}
        <Environment resolution={64} frames={1}>
          <Lightformer
            form="rect"
            intensity={2.2}
            position={[0, 5, 4]}
            scale={[10, 4, 1]}
            color="#ffffff"
          />
          <Lightformer
            form="rect"
            intensity={1.6}
            position={[-6, 1, 2]}
            rotation={[0, Math.PI / 2, 0]}
            scale={[8, 6, 1]}
            color="#e6f2fd"
          />
          <Lightformer
            form="rect"
            intensity={1.6}
            position={[6, 1, 2]}
            rotation={[0, -Math.PI / 2, 0]}
            scale={[8, 6, 1]}
            color="#ffffff"
          />
          <Lightformer
            form="ring"
            intensity={1.2}
            position={[0, -4, 3]}
            rotation={[-Math.PI / 2, 0, 0]}
            scale={6}
            color="#dbeafe"
          />
        </Environment>
      </Canvas>
    </div>
  );
}
