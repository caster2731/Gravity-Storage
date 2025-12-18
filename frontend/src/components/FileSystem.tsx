import { useRef, useState, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { type FileNode } from '../types';

interface FileSystemProps {
    node: FileNode;
    position?: [number, number, number];
    depth?: number;
    onNavigate?: (path: string) => void;
}

const FileSystem: React.FC<FileSystemProps> = ({ node, position = [0, 0, 0], onNavigate }) => {
    const groupRef = useRef<THREE.Group>(null);
    const [hovered, setHovered] = useState<number | boolean>(false);

    // PLANET THEME MAPPING
    const getPlanetType = (node: FileNode) => {
        if (node.type === 'directory' || node.type === 'directory_summary') return 'STAR';

        const ext = node.name.split('.').pop()?.toLowerCase();
        if (['mp4', 'mkv', 'avi', 'mov'].includes(ext || '')) return 'JUPITER'; // Video = Giant
        if (['jpg', 'png', 'gif', 'webp'].includes(ext || '')) return 'EARTH'; // Image = Life
        if (['mp3', 'wav', 'flac', 'aac'].includes(ext || '')) return 'SATURN'; // Audio = Rings
        if (['zip', 'rar', '7z'].includes(ext || '')) return 'URANUS'; // Archive = Cold/Compressed
        if (['exe', 'msi'].includes(ext || '')) return 'MARS'; // Exec = Aggressive?
        return 'MOON'; // Text/Code/Other
    };

    const getPlanetColor = (type: string) => {
        switch (type) {
            case 'STAR': return '#ffaa00'; // Orange Sun
            case 'JUPITER': return '#debb9e'; // Beige
            case 'EARTH': return '#2244ff'; // Blue
            case 'SATURN': return '#eead6d'; // Pale Gold
            case 'URANUS': return '#88ffff'; // Cyan
            case 'MARS': return '#ff4422'; // Red
            default: return '#888888'; // Grey
        }
    };

    // Prepare Solar System Data (Top items only)
    const solarSystem = useMemo(() => {
        if (!node.children || node.children.length === 0) return [];

        // Sort by size
        const sorted = [...node.children].sort((a, b) => b.size - a.size);
        // Take top 20 for orbits
        const topItems = sorted.slice(0, 20);

        // Setup orbits
        // Distribute them in widening rings
        return topItems.map((child, i) => {
            const planetType = getPlanetType(child);
            const planetColor = getPlanetColor(planetType);

            // Logarithmic size
            const sizeLog = Math.max(0.4, Math.log10(child.size) * 0.2);
            // Decrease size slightly for "planets" relative to sun
            const radius = child.type === 'directory' ? sizeLog * 1.2 : sizeLog;

            // Orbit distance: Start at 8, increment based on accumulated size
            const orbitDistance = 10 + (i * 3.5);

            // Random angle start
            const angle = Math.random() * Math.PI * 2;
            const speed = 0.2 / (i + 1); // Inner planets fast, outer slow

            return { child, planetType, planetColor, radius, orbitDistance, angle, speed };
        });
    }, [node]);

    // Animation Ref to rotate planets
    const orbitsRef = useRef<THREE.Group>(null);
    useFrame(({ clock }) => {
        if (orbitsRef.current) {
            // Rotate each planet group independently? 
            // Actually let's just rotate the entire container slowly, 
            // AND we need to update individual planet positions if we want realistic orbits.
            // For valid React state updates in Three fiber without causing re-renders, 
            // we usually modify refs directly.
            // But here our `solarSystem` positions are static initial data.
            // Let's just animate the whole system group or rotate rings.
            // To animate individual planets, we'd need refs for each meshes.
            // Simplified: Just rotate the whole solar system slowly.
            orbitsRef.current.rotation.y = clock.getElapsedTime() * 0.05;
        }
    });

    return (
        <group ref={groupRef} position={position}>
            {/* The SUN (Current Folder) */}
            <mesh onClick={(e) => {
                e.stopPropagation();
                console.log(`Clicked ${node.name}`);
                // Navigate UP? Or just info?
            }}>
                <sphereGeometry args={[4, 32, 32]} />
                <meshStandardMaterial
                    color="#ffaa00"
                    emissive="#ff5500"
                    emissiveIntensity={2}
                    roughness={0.4}
                />
                <pointLight intensity={2} distance={50} decay={2} color="#ffaa00" />
                <Html distanceFactor={30} position={[0, 5, 0]}>
                    <div className="label-large" style={{ borderColor: '#ffaa00' }}>
                        <strong>{node.name}</strong><br />
                        <span style={{ fontSize: '0.6em' }}>{(node.size / 1024 / 1024).toFixed(1)} MB</span>
                    </div>
                </Html>
            </mesh>

            {/* Planets */}
            <group ref={orbitsRef}>
                {solarSystem.map((p, i) => (
                    <group key={i} rotation={[0, p.angle, 0]}>
                        {/* Planet Container - Offset by orbit distance */}
                        <group position={[p.orbitDistance, 0, 0]}>

                            {/* Planet Mesh */}
                            <mesh
                                onPointerOver={(e) => { e.stopPropagation(); setHovered(i as any); }}
                                onPointerOut={(e) => { e.stopPropagation(); setHovered(false); }}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    if (p.child.type === 'directory' && onNavigate) {
                                        onNavigate(p.child.path);
                                    }
                                }}
                            >
                                <sphereGeometry args={[p.radius, 32, 32]} />
                                <meshStandardMaterial
                                    color={p.planetColor}
                                    metalness={0.4}
                                    roughness={0.7}
                                />
                            </mesh>

                            {/* SATURN RINGS */}
                            {p.planetType === 'SATURN' && (
                                <mesh rotation={[-Math.PI / 2, 0, 0]}>
                                    <ringGeometry args={[p.radius * 1.4, p.radius * 2.2, 32]} />
                                    <meshStandardMaterial color="#cbaa7d" side={THREE.DoubleSide} transparent opacity={0.8} />
                                </mesh>
                            )}

                            {/* EARTH CLOUDS/ATMOSPHERE (Simple halo) */}
                            {p.planetType === 'EARTH' && (
                                <mesh scale={[1.1, 1.1, 1.1]}>
                                    <sphereGeometry args={[p.radius, 32, 32]} />
                                    <meshStandardMaterial color="#ffffff" transparent opacity={0.2} side={THREE.DoubleSide} />
                                </mesh>
                            )}

                            {/* Orbit Trajectory Line (Visual Guide) */}
                            {/* Note: This line needs to be at the center [0,0,0] but circular. 
                            Drawing it here relative to the planet is wrong. 
                            It should be drawn in the parent group. 
                            Let's skip orbit lines for cleaner look or draw them separately.
                        */}

                            {/* Label */}
                            <Html position={[0, p.radius + 1, 0]} distanceFactor={20} style={{ pointerEvents: 'none', opacity: hovered === i ? 1 : 0.8 }}>
                                {(hovered === i || p.radius > 1) && (
                                    <div className="label" style={{
                                        borderColor: p.planetColor,
                                        // Show name always if big, or only on hover
                                        display: 'block'
                                    }}>
                                        {p.child.name.length > 15 ? p.child.name.substring(0, 12) + '...' : p.child.name}
                                        <div style={{ fontSize: '0.8em', color: '#aaa' }}>{(p.child.size / 1024 / 1024).toFixed(1)} MB</div>
                                    </div>
                                )}
                            </Html>
                        </group>

                        {/* Retro-draw orbit line? No, let's keep it clean space. */}
                    </group>
                ))}
            </group>

            {/* Draw Static Orbit Rings */}
            {solarSystem.map((p, i) => (
                <mesh key={`orbit-${i}`} rotation={[-Math.PI / 2, 0, 0]}>
                    <ringGeometry args={[p.orbitDistance - 0.1, p.orbitDistance + 0.1, 64]} />
                    <meshBasicMaterial color="#333" side={THREE.DoubleSide} transparent opacity={0.3} />
                </mesh>
            ))}

        </group>
    );
};

export default FileSystem;
