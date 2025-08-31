import { Canvas, useFrame, useLoader } from '@react-three/fiber'
import { Stars } from '@react-three/drei'
import { useRef } from 'react'
import * as THREE from 'three'

function Earth() {
  const earthRef = useRef<THREE.Mesh>(null!)

  // Load NASA Earth texture
  const colorMap = useLoader(
    THREE.TextureLoader,
    'https://threejs.org/examples/textures/land_ocean_ice_cloud_2048.jpg'
  )

  // Rotate Earth
  useFrame(() => {
    if (earthRef.current) {
      earthRef.current.rotation.y += 0.002
    }
  })

  return (
    <mesh ref={earthRef} position={[0, 0, -5]}>
      <sphereGeometry args={[1.5, 64, 64]} />
      <meshStandardMaterial map={colorMap} />
    </mesh>
  )
}

export default function Background3D() {
  return (
    <Canvas
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        zIndex: -1,
        width: '100vw',
        height: '100vh',
        background: 'black',
      }}
      camera={{ position: [0, 0, 5] }}
    >
      {/* Lights */}
      <ambientLight intensity={0.5} />
      <directionalLight position={[5, 3, 5]} intensity={1.2} />

      {/* Stars */}
      <Stars
        radius={200}
        depth={60}
        count={7000}
        factor={4}
        saturation={0}
        fade
        speed={1}
      />

      {/* Earth */}
      <Earth />
    </Canvas>
  )
}
