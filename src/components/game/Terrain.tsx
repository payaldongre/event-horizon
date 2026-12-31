"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { smoothstep, terrainHeight, WORLD } from "@/lib/game/world";

const SKY_RADIUS = 430;
const SUN_POSITION: [number, number, number] = [-152, 44, -266];

const SKY_VERTEX = /* glsl */ `
  varying vec3 vDirection;
  void main() {
    vDirection = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SKY_FRAGMENT = /* glsl */ `
  uniform vec3 uTop;
  uniform vec3 uMid;
  uniform vec3 uHorizon;
  uniform vec3 uLow;
  varying vec3 vDirection;
  void main() {
    float h = normalize(vDirection).y;
    vec3 color = mix(uHorizon, uMid, smoothstep(0.0, 0.2, h));
    color = mix(color, uTop, smoothstep(0.16, 0.62, h));
    color = mix(uLow, color, smoothstep(-0.1, 0.015, h));
    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

function Sky() {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        toneMapped: false,
        uniforms: {
          uTop: { value: new THREE.Color("#6f5b8d") },
          uMid: { value: new THREE.Color("#dd897c") },
          uHorizon: { value: new THREE.Color("#f8c48f") },
          uLow: { value: new THREE.Color("#cf7752") },
        },
        vertexShader: SKY_VERTEX,
        fragmentShader: SKY_FRAGMENT,
      }),
    [],
  );

  useEffect(() => () => material.dispose(), [material]);

  return (
    <mesh material={material} renderOrder={-10} frustumCulled={false}>
      <sphereGeometry args={[SKY_RADIUS, 32, 16]} />
    </mesh>
  );
}

function Sun() {
  return (
    <group position={SUN_POSITION}>
      <mesh renderOrder={-6}>
        <sphereGeometry args={[11, 24, 12]} />
        <meshBasicMaterial color="#fff1d2" fog={false} toneMapped={false} depthWrite={false} />
      </mesh>
      <mesh renderOrder={-7}>
        <sphereGeometry args={[22, 24, 12]} />
        <meshBasicMaterial
          color="#ffc898"
          transparent
          opacity={0.17}
          blending={THREE.AdditiveBlending}
          fog={false}
          toneMapped={false}
          depthWrite={false}
        />
      </mesh>
      <mesh renderOrder={-8}>
        <sphereGeometry args={[40, 24, 12]} />
        <meshBasicMaterial
          color="#ffb27c"
          transparent
          opacity={0.06}
          blending={THREE.AdditiveBlending}
          fog={false}
          toneMapped={false}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

function hashFace(x: number, z: number): number {
  const n = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453;
  return n - Math.floor(n);
}

function buildTerrainGeometry(): THREE.BufferGeometry {
  const size = 240;
  const segments = 64;
  const step = size / segments;
  const half = size / 2;

  const innerPalette = ["#d06a40", "#c65c36", "#d77749", "#bd5531", "#ca633a"].map((c) => new THREE.Color(c));
  const outerPalette = ["#b75234", "#c15e3b", "#a14630", "#b95637"].map((c) => new THREE.Color(c));

  const positions: number[] = [];
  const colors: number[] = [];
  const scratch = new THREE.Color();

  const pushTriangle = (
    ax: number,
    az: number,
    bx: number,
    bz: number,
    cx: number,
    cz: number,
  ): void => {
    const ay = terrainHeight(ax, az);
    const by = terrainHeight(bx, bz);
    const cy = terrainHeight(cx, cz);
    positions.push(ax, ay, az, bx, by, bz, cx, cy, cz);

    const mx = (ax + bx + cx) / 3;
    const mz = (az + bz + cz) / 3;
    const r = Math.hypot(mx, mz);
    const innerMix = 1 - smoothstep(29, 45, r);
    const tone = hashFace(mx * 0.37 + 3.1, mz * 0.37 - 1.7);

    if (tone < innerMix) {
      scratch.copy(innerPalette[Math.floor(hashFace(mx * 1.31, mz * 0.73) * innerPalette.length)]);
    } else {
      scratch.copy(outerPalette[Math.floor(hashFace(mx * 1.31, mz * 0.73) * outerPalette.length)]);
    }
    scratch.multiplyScalar(0.9 + hashFace(mx * 0.91 + 5, mz * 0.83) * 0.2);
    for (let i = 0; i < 3; i += 1) colors.push(scratch.r, scratch.g, scratch.b);
  };

  for (let iz = 0; iz < segments; iz += 1) {
    const z0 = -half + iz * step;
    const z1 = z0 + step;
    for (let ix = 0; ix < segments; ix += 1) {
      const x0 = -half + ix * step;
      const x1 = x0 + step;
      pushTriangle(x0, z0, x0, z1, x1, z1);
      pushTriangle(x0, z0, x1, z1, x1, z0);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}

function Terrain() {
  const geometry = useMemo(() => buildTerrainGeometry(), []);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh geometry={geometry}>
      <meshLambertMaterial vertexColors flatShading />
    </mesh>
  );
}

function Rocks() {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const rocks = WORLD.rocks;
  const geometry = useMemo(() => new THREE.IcosahedronGeometry(1, 0), []);
  const material = useMemo(() => new THREE.MeshLambertMaterial({ flatShading: true }), []);

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    for (let i = 0; i < rocks.length; i += 1) {
      const rock = rocks[i];
      dummy.position.set(rock.x, rock.y, rock.z);
      dummy.rotation.set(rock.rx, rock.ry, rock.rz);
      dummy.scale.set(rock.sx, rock.sy, rock.sz);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(i, color.set(rock.color));
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [rocks]);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  return <instancedMesh ref={meshRef} args={[geometry, material, rocks.length]} frustumCulled={false} />;
}

function Mesas() {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const mesas = WORLD.mesas;
  const geometry = useMemo(() => new THREE.CylinderGeometry(0.68, 1, 1, 6, 1), []);
  const material = useMemo(() => new THREE.MeshLambertMaterial({ flatShading: true }), []);

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    for (let i = 0; i < mesas.length; i += 1) {
      const mesa = mesas[i];
      dummy.position.set(mesa.x, mesa.sy * 0.42 + 0.5, mesa.z);
      dummy.rotation.set(0, mesa.ry, 0);
      dummy.scale.set(mesa.sx, mesa.sy, mesa.sz);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(i, color.set(mesa.color));
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [mesas]);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  return <instancedMesh ref={meshRef} args={[geometry, material, mesas.length]} frustumCulled={false} />;
}

export function World() {
  return (
    <>
      <color attach="background" args={["#e99a74"]} />
      <fog attach="fog" args={["#e99a76", 68, 225]} />
      <Sky />
      <Sun />
      <hemisphereLight args={["#ffd6b2", "#84432f", 1.28]} />
      <directionalLight position={[-38, 30, -46]} intensity={2.45} color="#ffd1a2" />
      <ambientLight intensity={0.16} color="#ffb58a" />
      <Terrain />
      <Rocks />
      <Mesas />
    </>
  );
}
