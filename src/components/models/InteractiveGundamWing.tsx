'use client';

import { useRef, useMemo, useEffect, useLayoutEffect, useState, useCallback } from 'react';
import { useFrame } from '@react-three/fiber';
import { usePathname } from 'next/navigation';
import { Vector3 } from 'three';
import { GundamWing } from './GundamWing';
import { StatuePlaque } from './StatuePlaque';
import type { ModelHandle } from '@types';
import { useBackground } from '@contexts/BackgroundContext';

export function InteractiveGundamWing({
	position,
	rotation,
	scale = [1, 1, 1],
	label,
	slug,
	onNavigate,
	hitboxSize = [1, 1, 1],
}: {
	position: [number, number, number];
	rotation: [number, number, number];
	scale?: [number, number, number];
	label: string;
	slug: string;
	onNavigate: (path: string) => void;
	hitboxSize?: [number, number, number];
}) {
	const meshRef = useRef<ModelHandle>(null!);
	const hoverRef = useRef(false);
	const [isHovered, setIsHovered] = useState(false);
	const { cameraPosition } = useBackground();
	const pathname = usePathname();
	const location = { pathname: pathname || '/' };
	const canInteract =
		cameraPosition === 3 && location.pathname === '/portfolio';
	const initialPos = useMemo(() => new Vector3(...position), [position]);
	const targetPos = useMemo(() => new Vector3(), []);
	const initialScale = useMemo(() => new Vector3(...scale), [scale]);
	const targetScale = useMemo(() => new Vector3(), []);
	const currentScale = useRef(new Vector3(...scale));

	const plaquePosition: [number, number, number] = [
		position[0] + 0.35,
		position[1] - 0.51,
		position[2],
	];

	const setHovered = useCallback((nextHovered: boolean) => {
		hoverRef.current = nextHovered;
		setIsHovered(nextHovered);
		document.body.style.cursor = nextHovered ? 'pointer' : 'auto';
	}, []);

	useLayoutEffect(() => {
		currentScale.current.copy(initialScale);
		if (meshRef.current?.mesh) {
			meshRef.current.mesh.scale.copy(initialScale);
		}
	}, [initialScale]);

	useLayoutEffect(() => {
		if (meshRef.current?.mesh) {
			meshRef.current.mesh.scale.copy(currentScale.current);
		}
	});

	useFrame((_, delta) => {
		if (meshRef.current) {
			const hoverOffset = new Vector3(2, 0.5, -1);
			targetPos
				.copy(initialPos)
				.add(
					hoverRef.current && canInteract
						? hoverOffset
						: new Vector3(0, 0, 0),
				);

			const step = 5 * delta;
			meshRef.current.location.lerp(targetPos, step);

			if (meshRef.current.mesh) {
				const scaleMultiplier =
					hoverRef.current && canInteract ? 1.2 : 1;
				targetScale.copy(initialScale).multiplyScalar(scaleMultiplier);
				meshRef.current.mesh.scale.lerp(targetScale, step);
				currentScale.current.copy(meshRef.current.mesh.scale);
			}
		}
	});

	useEffect(() => {
		if (!canInteract) {
			hoverRef.current = false;
			document.body.style.cursor = 'auto';
		}
	}, [canInteract]);

	return (
		<group>
			<GundamWing
				ref={meshRef}
				position={position}
				rotation={rotation}
				receiveShadow={true}
				castShadow={true}
			/>
			<mesh
				position={[
					position[0],
					position[1] + hitboxSize[1] * 0.5,
					position[2],
				]}
				onPointerOver={(e) => {
					if (!canInteract) return;
					e.stopPropagation();
					setHovered(true);
				}}
				onPointerOut={() => {
					if (!hoverRef.current) return;
					setHovered(false);
				}}
				onClick={(e) => {
					if (!canInteract) return;
					e.stopPropagation();
					setHovered(false);
					onNavigate(`/portfolio/${slug}`);
				}}
			>
				<boxGeometry args={hitboxSize} />
				<meshBasicMaterial
					visible={false}
					color='red'
					opacity={0.3}
					transparent={true}
				/>
			</mesh>
			<StatuePlaque
				position={plaquePosition}
				label={label}
				slug={slug}
				isVisible={canInteract}
				isHighlighted={canInteract && isHovered}
				onHoverChange={setHovered}
				onNavigate={onNavigate}
			/>
		</group>
	);
}
