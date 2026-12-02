'use client';

import { useSyncExternalStore } from 'react';
import GalleryView from '@views/GalleryView';
import PageComponent from '@components/Page';
import type { GalleryImage } from '@/types/gallery';
import { formatGalleryImageAlt } from '@/utils/gallery';

const MOBILE_BREAKPOINT = 768;

function detectHardwareAcceleration(): boolean {
	if (typeof document === 'undefined') return true;
	try {
		const canvas = document.createElement('canvas');
		const gl = (canvas.getContext('webgl', {
			failIfMajorPerformanceCaveat: true,
		}) ||
			canvas.getContext('experimental-webgl', {
				failIfMajorPerformanceCaveat: true,
			})) as WebGLRenderingContext | null;
		if (!gl) return false;
		const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
		if (debugInfo) {
			const renderer =
				gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)?.toLowerCase() || '';
			if (
				renderer.includes('swiftshader') ||
				renderer.includes('llvmpipe') ||
				renderer.includes('crosvm') ||
				renderer.includes('software')
			) {
				return false;
			}
		}
		return true;
	} catch {
		return false;
	}
}

let cachedHasWebGL: boolean | null = null;

function getHasWebGL(): boolean {
	if (cachedHasWebGL === null) {
		cachedHasWebGL = detectHardwareAcceleration();
	}
	return cachedHasWebGL;
}

function subscribeViewport(onStoreChange: () => void) {
	if (typeof window === 'undefined') return () => {};
	window.addEventListener('resize', onStoreChange);
	return () => window.removeEventListener('resize', onStoreChange);
}

function shouldRenderOverlayClient(): boolean {
	if (typeof window === 'undefined') return false;
	return window.innerWidth < MOBILE_BREAKPOINT || !getHasWebGL();
}

function shouldRenderOverlayServer(): boolean {
	return false;
}

export default function GalleryPage({
	initialImages,
}: {
	initialImages: GalleryImage[];
}) {
	const renderFullscreenOverlay = useSyncExternalStore(
		subscribeViewport,
		shouldRenderOverlayClient,
		shouldRenderOverlayServer,
	);

	if (renderFullscreenOverlay) {
		return (
			<PageComponent className='bg-[rgba(0,0,0,0.92)] pointer-events-auto max-md:pb-[calc(3rem_+_100vh_-_100dvh)]'>
				<GalleryView initialImages={initialImages} />
			</PageComponent>
		);
	}

	return (
		<section aria-label='Photography Gallery' className='sr-only'>
			<h1>Photography Gallery</h1>
			{initialImages.map((image) => (
				<figure key={image.key}>
					<img
						src={`/api/gallery/thumbnail/${encodeURIComponent(image.key)}`}
						alt={formatGalleryImageAlt(image)}
						loading='lazy'
					/>
					<figcaption>
						{image.title && <h2>{image.title}</h2>}
						{image.description && <p>{image.description}</p>}
						{image.location && <p>{image.location}</p>}
						{image.camera_name && <p>{image.camera_name}</p>}
					</figcaption>
				</figure>
			))}
		</section>
	);
}
