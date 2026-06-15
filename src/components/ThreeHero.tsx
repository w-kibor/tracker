'use client';

import React, { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

function Sculpture() {
  const meshRef1 = useRef<THREE.Mesh>(null);
  const meshRef2 = useRef<THREE.Mesh>(null);
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();

    // Slow continuous rotation
    if (meshRef1.current) {
      meshRef1.current.rotation.x = time * 0.15;
      meshRef1.current.rotation.y = time * 0.2;
    }

    if (meshRef2.current) {
      meshRef2.current.rotation.x = -time * 0.25;
      meshRef2.current.rotation.z = time * 0.15;
    }

    // Gentle hover tracking (tilt sculpture towards mouse pointer)
    if (groupRef.current) {
      const targetX = (state.pointer.x * Math.PI) / 6;
      const targetY = -(state.pointer.y * Math.PI) / 6;

      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetX, 0.05);
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetY, 0.05);
    }
  });

  return (
    <group
      ref={groupRef}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      {/* Outer Torus (Terracotta color) */}
      <mesh ref={meshRef1}>
        <torusGeometry args={[1.5, 0.25, 16, 100]} />
        <meshPhysicalMaterial
          color={hovered ? '#B85C38' : '#C87D65'}
          roughness={0.6}
          metalness={0.1}
          clearcoat={0.3}
          clearcoatRoughness={0.25}
          flatShading={false}
        />
      </mesh>

      {/* Inner Torus (Beige/Linen color) */}
      <mesh ref={meshRef2}>
        <torusGeometry args={[1.0, 0.12, 16, 100]} />
        <meshPhysicalMaterial
          color="#DCD7CE"
          roughness={0.8}
          metalness={0.0}
          clearcoat={0.1}
          flatShading={false}
        />
      </mesh>

      {/* Center Spherical Core */}
      <mesh>
        <octahedronGeometry args={[0.4, 2]} />
        <meshPhysicalMaterial
          color="#8C624E"
          roughness={0.9}
          metalness={0.2}
          flatShading
        />
      </mesh>
    </group>
  );
}

export default function ThreeHero() {
  return (
    <div className="w-full h-full relative cursor-grab active:cursor-grabbing">
      <Canvas
        camera={{ position: [0, 0, 5], fov: 45 }}
        gl={{ alpha: true, antialias: true }}
        style={{ background: 'transparent' }}
      >
        <ambientLight intensity={1.2} color="#FDFBF7" />
        <directionalLight position={[8, 10, 5]} intensity={1.8} color="#FFFDFC" />
        <pointLight position={[-8, -10, -5]} intensity={0.6} color="#EFECE6" />
        <spotLight position={[0, 10, 0]} intensity={1.0} angle={0.6} penumbra={1} color="#C87D65" />

        <Float speed={1.8} rotationIntensity={0.5} floatIntensity={1.2}>
          <Sculpture />
        </Float>

        <OrbitControls enableZoom={false} enablePan={false} maxPolarAngle={Math.PI / 1.8} minPolarAngle={Math.PI / 2.2} />
      </Canvas>
    </div>
  );
}
