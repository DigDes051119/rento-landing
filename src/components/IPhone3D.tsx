import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import {
  Center,
  ContactShadows,
  Environment,
  PresentationControls,
  useGLTF,
  useTexture,
} from '@react-three/drei';
import * as THREE from 'three';
import type { Group } from 'three';
import type { MotionValue } from 'framer-motion';

interface IPhoneModelProps {
  scrollYProgress?: MotionValue<number>;
}

function useTransparentTexture(src: string) {
  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    let active = true;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = src;
    img.onload = () => {
      if (!active) return;
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const d = imageData.data;
      // Remove solid black background from JPEG stickers
      for (let i = 0; i < d.length; i += 4) {
        if (d[i] < 24 && d[i + 1] < 24 && d[i + 2] < 24) {
          d[i + 3] = 0;
        }
      }
      ctx.putImageData(imageData, 0, 0);
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;
      setTexture(tex);
    };
    return () => {
      active = false;
    };
  }, [src]);

  return texture;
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

function IPhoneModel({ scrollYProgress }: IPhoneModelProps) {
  const groupRef = useRef<Group>(null);
  const stickerRefs = useRef<(Group | null)[]>([]);
  const { scene } = useGLTF('/models/iphone.glb');
  const screenTexture = useTexture('/images/iphone-screen.jpg');
  const graffitiTexture = useTexture('/images/iphone-graffiti.png');
  const sideLineLeft = useTexture('/images/side-line-left.png');
  const sideLineRight = useTexture('/images/side-line-right.png');

  const stickerHelmet = useTransparentTexture('/images/stickers/helmet.jpg');
  const stickerBoots = useTransparentTexture('/images/stickers/boots.jpg');
  const stickerSkis = useTexture('/images/stickers/skis.png');
  const stickerPoles = useTexture('/images/stickers/poles.png');
  const stickerGoggles = useTexture('/images/stickers/goggles.png');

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
    graffitiTexture.colorSpace = THREE.SRGBColorSpace;
    graffitiTexture.needsUpdate = true;
    sideLineLeft.colorSpace = THREE.SRGBColorSpace;
    sideLineLeft.needsUpdate = true;
    sideLineRight.colorSpace = THREE.SRGBColorSpace;
    sideLineRight.needsUpdate = true;

    scene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        const mat = mesh.material as THREE.MeshStandardMaterial;
        const matName = Array.isArray(mesh.material)
          ? mesh.material.map((m) => m.name).join(' ')
          : mesh.material?.name || '';
        const target = `${mesh.name} ${matName}`.toLowerCase();

        if (!target.includes('lens') && !target.includes('camera')) {
          if (mat && mat.color) {
            mat.color.set('#6e7682');
            mat.needsUpdate = true;
          }
        }
      }
    });
  }, [scene, screenTexture]);

  const stickerLayout = useMemo(
    () => [
      { tex: stickerBoots, pos: [0.052, 0.036, screenBounds.minZ - 0.004], rot: -0.15, width: 0.026, dx: 0.005, dy: 0.007, speed: 0.028, rotFactor: 0.08, phase: 0.0, start: 0.56 },
      { tex: stickerSkis, pos: [-0.044, 0.068, screenBounds.minZ - 0.005], rot: -0.82, width: 0.046, dx: -0.0085, dy: 0.0055, speed: 0.042, rotFactor: -0.1, phase: 1.4, start: 0.62 },
      { tex: stickerGoggles, pos: [-0.042, -0.048, screenBounds.minZ - 0.005], rot: 0.08, width: 0.042, dx: 0.007, dy: -0.006, speed: 0.034, rotFactor: 0.06, phase: 2.8, start: 0.68 },
      { tex: stickerHelmet, pos: [0.048, -0.072, screenBounds.minZ - 0.004], rot: 0.14, width: 0.028, dx: -0.006, dy: -0.0075, speed: 0.024, rotFactor: -0.09, phase: 4.1, start: 0.74 },
    ],
    [stickerBoots, stickerSkis, stickerGoggles, stickerHelmet, screenBounds.minZ]
  );

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;
    groupRef.current.position.y = Math.sin(t * 1.2) * 0.06;

    if (scrollYProgress) {
      const p = scrollYProgress.get();

      // Rotate phone from back (0) to front screen (Math.PI - 0.35)
      const norm = Math.min(1, Math.max(0, (p - 0.45) / 0.43));
      const eased = 1 - Math.pow(1 - norm, 3);
      const targetRotY = eased * (Math.PI - 0.35);
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetRotY,
        0.12
      );

      // Drawing reveal for graffiti & side lines as user scrolls into block 2
      const drawTarget = Math.min(1, Math.max(0, (p - 0.32) / 0.28));
      graffitiMat.uniforms.uProgress.value = THREE.MathUtils.lerp(
        graffitiMat.uniforms.uProgress.value,
        drawTarget,
        0.1
      );
      sideLineLeftMat.uniforms.uProgress.value = THREE.MathUtils.lerp(
        sideLineLeftMat.uniforms.uProgress.value,
        drawTarget,
        0.09
      );
      sideLineRightMat.uniforms.uProgress.value = THREE.MathUtils.lerp(
        sideLineRightMat.uniforms.uProgress.value,
        drawTarget,
        0.09
      );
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

      const reveal = Math.min(1, Math.max(0, (p - st.start) / 0.14));
      const easedReveal = 1 - Math.pow(1 - reveal, 3);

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

      g.traverse((child) => {
        const mesh = child as THREE.Mesh;
        if (mesh.isMesh && mesh.material && 'opacity' in mesh.material) {
          (mesh.material as THREE.Material).opacity = THREE.MathUtils.lerp(
            (mesh.material as THREE.Material).opacity,
            easedReveal,
            0.08
          );
        }
      });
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
            <meshBasicMaterial map={screenTexture} toneMapped={false} />
          </mesh>

          {/* Chaotic graffiti decals spaced cleanly across the back of the iPhone */}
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
          {/* Uploaded sketchy blue lines floating very close to both sides of the phone */}
          <mesh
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
                {/* Extruded thickness layers behind the glossy top */}
                {[1, 2, 3].map((layer) => (
                  <mesh key={layer} position={[0, 0, -layer * 0.00028]}>
                    <planeGeometry args={[st.width, height]} />
                    <meshStandardMaterial
                      map={st.tex}
                      color="#cbd5e1"
                      transparent
                      alphaTest={0.5}
                      side={THREE.DoubleSide}
                      metalness={0.4}
                      roughness={0.35}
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

interface IPhone3DProps {
  scrollYProgress?: MotionValue<number>;
}

export function IPhone3D({ scrollYProgress }: IPhone3DProps) {
  return (
    <div className="h-screen w-full cursor-grab active:cursor-grabbing">
      <Canvas camera={{ position: [0, 0, 6.6], fov: 42 }} dpr={[1, 2]}>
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
            <IPhoneModel scrollYProgress={scrollYProgress} />
          </Suspense>
        </PresentationControls>

        <Environment preset="city" />
        <ContactShadows
          position={[0, -1.9, 0]}
          opacity={0.28}
          scale={6}
          blur={2.4}
          far={4}
          color="#007DE4"
        />
      </Canvas>
    </div>
  );
}
