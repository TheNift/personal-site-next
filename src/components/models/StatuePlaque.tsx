'use client';

import Link from 'next/link';
import { Html } from '@react-three/drei';

interface StatuePlaqueProps {
	position: [number, number, number];
	label: string;
	slug: string;
	isVisible: boolean;
	isHighlighted: boolean;
	onHoverChange: (hovered: boolean) => void;
	onNavigate: (path: string) => void;
}

export function StatuePlaque({
	position,
	label,
	slug,
	isVisible,
	isHighlighted,
	onHoverChange,
	onNavigate,
}: StatuePlaqueProps) {
	const href = `/portfolio/${slug}`;

	return (
		<group position={position}>
			<Html center>
				<Link
					href={href}
					tabIndex={isVisible ? 0 : -1}
					onMouseEnter={() => {
						if (!isVisible) return;
						onHoverChange(true);
					}}
					onMouseLeave={() => {
						onHoverChange(false);
					}}
					onClick={(e) => {
						if (!isVisible) {
							e.preventDefault();
							return;
						}
						e.preventDefault();
						onHoverChange(false);
						onNavigate(href);
					}}
					className={`block px-2.5 py-1 text-xs font-jetbrains-mono whitespace-nowrap border backdrop-blur-xs transition-all duration-150 ${
						isHighlighted
							? 'bg-site-bg/95 text-yorha border-yorha/80 scale-105'
							: 'bg-site-bg/70 text-yorha/75 border-yorha/30'
					}`}
					style={{
						opacity: isVisible ? 1 : 0,
						pointerEvents: isVisible ? 'auto' : 'none',
					}}
				>
					{label}
				</Link>
			</Html>
		</group>
	);
}
