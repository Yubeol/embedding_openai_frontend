import { Canvas } from '@react-three/fiber'
import { Html, OrbitControls, Stars } from '@react-three/drei'
import { useState } from 'react'

export default function EmbeddingScene({ points }) {
    const [hovered, setHovered] = useState(null)

    return (
        <Canvas camera={{ position: [0, 0, 20], fov: 50 }}>
            <color attach="background" args={['#0a0a0a']} />
            <ambientLight intensity={0.6} />
            <pointLight position={[20, 20, 20]} intensity={1.2} />
            <Stars radius={120} depth={60} count={600} factor={2} fade speed={0.3} />

            {points.map((p) => (
                <mesh
                    key={p.movie_id}
                    position={[p.x, p.y, p.z]}
                    onPointerOver={(e) => {
                        e.stopPropagation()
                        setHovered(p)
                    }}
                    onPointerOut={() => setHovered(null)}
                >
                    <sphereGeometry args={[p.is_watched ? 0.22 : 0.18, 12, 12]} />
                    <meshStandardMaterial
                        color={p.is_watched ? '#e50914' : '#5eead4'}
                        emissive={p.is_watched ? '#e50914' : '#5eead4'}
                        emissiveIntensity={0.6}
                        opacity={p.is_watched ? 1 : 0.75}
                        transparent
                    />
                </mesh>
            ))}

            {hovered && (
                <Html position={[hovered.x, hovered.y + 0.7, hovered.z]} center>
                    <div className="tooltip-3d">
                        <strong>{hovered.title}</strong>
                        <span>{hovered.genres.split('|').slice(0, 3).join(' · ')}</span>
                        {hovered.avg_rating && <span>★ {hovered.avg_rating}</span>}
                    </div>
                </Html>
            )}

            <OrbitControls
                enablePan={false}
                autoRotate
                autoRotateSpeed={0.4}
                minDistance={12}
                maxDistance={45}
            />
        </Canvas>
    )
}