import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';

function BurgerModel() {
  const groupRef = useRef();

  useFrame((state) => {
    if (groupRef.current) {
      // Gentle continuous rotation
      groupRef.current.rotation.y = state.clock.getElapsedTime() * 0.4;
      // Subtle tilt based on pointer position for parallax effect
      groupRef.current.rotation.x = (state.pointer.y * 0.15);
      groupRef.current.rotation.z = -(state.pointer.x * 0.15);
    }
  });

  return (
    <group ref={groupRef} position={[0, -0.1, 0]}>
      {/* Top Bun (Golden-brown hemisphere / flattened sphere) */}
      <mesh position={[0, 0.7, 0]}>
        <sphereGeometry args={[1.2, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
        <meshStandardMaterial color="#c67d38" roughness={0.5} metalness={0.1} />
      </mesh>

      {/* Sesame Seeds on Top Bun (Procedural small spheres) */}
      {[
        [-0.4, 1.25, 0.3],
        [0.3, 1.28, 0.2],
        [0.0, 1.35, -0.3],
        [-0.5, 1.15, -0.4],
        [0.5, 1.12, -0.3],
        [-0.2, 1.32, 0.4],
        [0.4, 1.22, 0.4],
      ].map((pos, idx) => (
        <mesh key={idx} position={pos} scale={[0.04, 0.02, 0.04]}>
          <sphereGeometry args={[1, 8, 8]} />
          <meshStandardMaterial color="#fdf0d5" />
        </mesh>
      ))}

      {/* Crisp Lettuce (Curved green torus/rings) */}
      <mesh position={[0, 0.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.15, 0.12, 16, 40]} />
        <meshStandardMaterial color="#38b000" roughness={0.7} />
      </mesh>

      {/* Juicy Tomato Slices (Red flattened cylinders) */}
      <mesh position={[-0.3, 0.36, 0.2]} rotation={[0.08, 0, 0.05]}>
        <cylinderGeometry args={[0.65, 0.65, 0.1, 32]} />
        <meshStandardMaterial color="#d62828" roughness={0.3} metalness={0.1} />
      </mesh>
      <mesh position={[0.35, 0.38, -0.2]} rotation={[-0.05, 0, -0.06]}>
        <cylinderGeometry args={[0.65, 0.65, 0.1, 32]} />
        <meshStandardMaterial color="#d62828" roughness={0.3} metalness={0.1} />
      </mesh>

      {/* Melted Cheddar Cheese (Warm orange angled thin box) */}
      <mesh position={[0, 0.22, 0]} rotation={[0, Math.PI / 4, 0]}>
        <boxGeometry args={[1.7, 0.06, 1.7]} />
        <meshStandardMaterial color="#ffb703" roughness={0.4} />
      </mesh>

      {/* Grilled Beef Patty (Dark textured brown cylinder) */}
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[1.18, 1.18, 0.32, 32]} />
        <meshStandardMaterial color="#4a2511" roughness={0.9} />
      </mesh>

      {/* Bottom Bun (Golden-brown shallow cylinder) */}
      <mesh position={[0, -0.28, 0]}>
        <cylinderGeometry args={[1.12, 1.1, 0.26, 32]} />
        <meshStandardMaterial color="#c67d38" roughness={0.6} />
      </mesh>
    </group>
  );
}

export default function FoodCanvas3D() {
  return (
    <div className="w-full h-full relative">
      {/* SVG Steam Animation Effect */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 pointer-events-none opacity-60">
        <svg width="80" height="90" viewBox="0 0 100 120" className="animate-pulse-slow">
          <path
            d="M 30 110 Q 15 70 35 40 Q 55 10 30 0"
            fill="none"
            stroke="rgba(255, 255, 255, 0.45)"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M 60 115 Q 75 80 55 50 Q 35 20 60 5"
            fill="none"
            stroke="rgba(255, 183, 3, 0.35)"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </svg>
      </div>

      <Canvas
        camera={{ position: [0, 0.6, 3.8], fov: 42 }}
        className="w-full h-full"
      >
        <ambientLight intensity={1.2} />
        <directionalLight position={[4, 6, 5]} intensity={1.8} color="#fff" />
        <pointLight position={[-3, -2, 2]} intensity={1.0} color="#ff6b35" />
        <pointLight position={[2, 3, 2]} intensity={0.9} color="#ffb703" />
        <Float speed={2.2} rotationIntensity={0.3} floatIntensity={0.6}>
          <BurgerModel />
        </Float>
      </Canvas>
    </div>
  );
}
