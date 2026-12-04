'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Page from '@components/Page';
import GalleryLightbox from '@components/GalleryLightbox';
import type { GalleryImage } from '@/types/gallery';
import { formatGalleryImageAlt } from '@/utils/gallery';
import { preload } from 'react-dom';

const INITIAL_EAGER_COUNT = 9;
const SCROLL_LOOKAHEAD_PX = 500;
const TOUCH_DRAG_THRESHOLD_PX = 6;
const SAFARI_USER_AGENT_REGEX =
	/^((?!chrome|chromium|android|crios|fxios|edgios).)*safari/i;

const thumbnailUrl = (key: string) =>
	`/api/gallery/thumbnail/${encodeURIComponent(key)}`;
const fullUrl = (key: string) =>
	`/api/gallery/image/${encodeURIComponent(key)}`;

interface GalleryViewProps {
	initialImages?: GalleryImage[];
	isProjectedIn3D?: boolean;
}

function GalleryView({
	initialImages,
	isProjectedIn3D = false,
}: GalleryViewProps) {
	const hasInitialImages = Boolean(initialImages && initialImages.length > 0);
	if (!hasInitialImages) {
		preload('/api/gallery', { as: 'fetch', crossOrigin: 'anonymous' });
	}

	const [images, setImages] = useState<GalleryImage[]>(
		() => initialImages ?? [],
	);
	const [loading, setLoading] = useState(!hasInitialImages);
	const [error, setError] = useState<string | null>(null);
	const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
	const [loadedImageKeys, setLoadedImageKeys] = useState<Set<string>>(
		new Set(),
	);
	const [eagerLoadLimit, setEagerLoadLimit] = useState(INITIAL_EAGER_COUNT);
	const scrollContainerRef = useRef<HTMLDivElement>(null);
	const gridRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (hasInitialImages) return;
		fetch('/api/gallery')
			.then((res) => {
				if (!res.ok) throw new Error('Failed to load gallery');
				return res.json() as Promise<GalleryImage[]>;
			})
			.then((data) => {
				if (data.length > 0) {
					const firstImgUrl = thumbnailUrl(data[0].key);
					const preloadLink = document.createElement('link');
					preloadLink.rel = 'preload';
					preloadLink.as = 'image';
					preloadLink.href = firstImgUrl;
					preloadLink.fetchPriority = 'high';
					document.head.appendChild(preloadLink);
				}
				setImages(data);
				setLoading(false);
			})
			.catch((err) => {
				setError(err.message);
				setLoading(false);
			});
	}, [hasInitialImages]);

	const handleThumbnailHover = useCallback((key: string) => {
		const img = new window.Image();
		img.src = fullUrl(key);
	}, []);

	const handleOpenLightbox = useCallback((index: number) => {
		setLightboxIndex(index);
	}, []);

	const handleCloseLightbox = useCallback(() => {
		setLightboxIndex(null);
	}, []);

	const handleNavigateLightbox = useCallback((index: number) => {
		setLightboxIndex(index);
	}, []);

	const handleImageLoad = useCallback((key: string) => {
		setLoadedImageKeys((prev) => {
			if (prev.has(key)) return prev;
			const next = new Set(prev);
			next.add(key);
			return next;
		});
	}, []);

	const initialLoadCount = Math.min(images.length, INITIAL_EAGER_COUNT);
	const initialImagesLoaded =
		images.length > 0 &&
		images
			.slice(0, initialLoadCount)
			.every((img) => loadedImageKeys.has(img.key));

	const updateVisibleImageLimit = useCallback(() => {
		const scrollContainer = scrollContainerRef.current;
		const grid = gridRef.current;
		if (!scrollContainer || !grid) return;

		const visibleBottom =
			scrollContainer.scrollTop +
			scrollContainer.clientHeight +
			SCROLL_LOOKAHEAD_PX;
		const gridOffsetTop = grid.offsetTop;
		const items = grid.children;
		let nextLimit = INITIAL_EAGER_COUNT;

		for (let i = 0; i < items.length; i++) {
			const item = items[i] as HTMLElement;
			if (gridOffsetTop + item.offsetTop < visibleBottom) {
				nextLimit = i + 1;
			} else {
				break;
			}
		}

		setEagerLoadLimit((prev) => (nextLimit > prev ? nextLimit : prev));
	}, []);

	useEffect(() => {
		if (!initialImagesLoaded) return;
		const scrollContainer = scrollContainerRef.current;
		if (!scrollContainer) return;

		const frameId = requestAnimationFrame(updateVisibleImageLimit);
		const resizeObserver = new ResizeObserver(updateVisibleImageLimit);
		resizeObserver.observe(scrollContainer);

		return () => {
			cancelAnimationFrame(frameId);
			resizeObserver.disconnect();
		};
	}, [initialImagesLoaded, images.length, updateVisibleImageLimit]);

	useEffect(() => {
		if (!isProjectedIn3D) return;
		const scrollContainer = scrollContainerRef.current;
		if (!scrollContainer) return;

		const isSafari =
			typeof navigator !== 'undefined' &&
			SAFARI_USER_AGENT_REGEX.test(navigator.userAgent);

		const handleWheel = (event: WheelEvent) => {
			if (event.ctrlKey) return;
			event.stopPropagation();

			if (!isSafari) return;
			if (scrollContainer.scrollHeight <= scrollContainer.clientHeight) {
				return;
			}

			event.preventDefault();
			const deltaMultiplier =
				event.deltaMode === 1 ? 16
				: event.deltaMode === 2 ? scrollContainer.clientHeight
				: 1;
			scrollContainer.scrollTop += event.deltaY * deltaMultiplier;
			updateVisibleImageLimit();
		};

		let lastTouchY: number | null = null;
		let isTouchScrolling = false;

		const handleTouchStart = (event: TouchEvent) => {
			if (!isSafari || event.touches.length !== 1) return;
			lastTouchY = event.touches[0].clientY;
			isTouchScrolling = false;
		};

		const handleTouchMove = (event: TouchEvent) => {
			if (
				!isSafari ||
				lastTouchY === null ||
				event.touches.length !== 1
			) {
				return;
			}
			if (scrollContainer.scrollHeight <= scrollContainer.clientHeight) {
				return;
			}
			const currentY = event.touches[0].clientY;
			const deltaY = lastTouchY - currentY;
			if (!isTouchScrolling && Math.abs(deltaY) < TOUCH_DRAG_THRESHOLD_PX) {
				return;
			}
			isTouchScrolling = true;
			lastTouchY = currentY;
			event.stopPropagation();
			event.preventDefault();
			const rect = scrollContainer.getBoundingClientRect();
			const scaleFactor =
				rect.height > 0 ? scrollContainer.clientHeight / rect.height : 1;
			scrollContainer.scrollTop += deltaY * scaleFactor;
			updateVisibleImageLimit();
		};

		const handleTouchEnd = () => {
			lastTouchY = null;
			isTouchScrolling = false;
		};

		scrollContainer.addEventListener('wheel', handleWheel, {
			passive: false,
		});
		if (isSafari) {
			scrollContainer.addEventListener('touchstart', handleTouchStart, {
				passive: true,
			});
			scrollContainer.addEventListener('touchmove', handleTouchMove, {
				passive: false,
			});
			scrollContainer.addEventListener('touchend', handleTouchEnd, {
				passive: true,
			});
			scrollContainer.addEventListener('touchcancel', handleTouchEnd, {
				passive: true,
			});
		}

		return () => {
			scrollContainer.removeEventListener('wheel', handleWheel);
			if (isSafari) {
				scrollContainer.removeEventListener(
					'touchstart',
					handleTouchStart,
				);
				scrollContainer.removeEventListener(
					'touchmove',
					handleTouchMove,
				);
				scrollContainer.removeEventListener('touchend', handleTouchEnd);
				scrollContainer.removeEventListener(
					'touchcancel',
					handleTouchEnd,
				);
			}
		};
	}, [isProjectedIn3D, updateVisibleImageLimit]);

	return (
		<Page className='relative flex flex-col items-center justify-start min-h-0 pointer-events-auto overflow-hidden'>
			<div
				ref={scrollContainerRef}
				onScroll={updateVisibleImageLimit}
				className='relative w-full h-full flex flex-col items-center pt-0 md:pt-6 overflow-y-auto overflow-x-hidden hidden-scrollbar'
				style={{
					overscrollBehavior: 'contain',
					transformStyle: 'flat',
					touchAction: 'pan-y',
				}}
			>
				<motion.div
					initial={{ opacity: 0, y: -10 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.4, delay: 0.1 }}
					className='sticky md:static top-0 z-20 w-full shrink-0 flex items-center justify-center py-5 md:pt-0 md:pb-6 bg-black/60 md:bg-transparent backdrop-blur-md md:backdrop-blur-none mb-2 md:mb-0'
				>
					<h1 className='text-yorha/80 text-sm tracking-[0.3em] uppercase font-light font-jetbrains-mono m-0'>
						Gallery
					</h1>
				</motion.div>

				{(loading || (!initialImagesLoaded && images.length > 0)) && (
					<div className='gallery-grid w-full shrink-0 max-w-350 px-4 md:px-8'>
						{Array.from({ length: INITIAL_EAGER_COUNT }).map((_, i) => (
							<div
								key={i}
								className='gallery-skeleton'
								style={{ animationDelay: `${i * 0.1}s` }}
							/>
						))}
					</div>
				)}

				{error && (
					<motion.p
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						className='text-yorha/60 text-sm mt-8'
					>
						{error}
					</motion.p>
				)}

				{!loading && !error && images.length === 0 && (
					<motion.p
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						className='text-yorha/60 text-sm mt-8'
					>
						No photos yet — check back soon.
					</motion.p>
				)}

				{!loading && images.length > 0 && (
					<motion.div
						ref={gridRef}
						className={`gallery-grid w-full shrink-0 lg:px-50 px-4 md:px-8 pb-8 ${initialImagesLoaded ? 'relative' : 'absolute opacity-0 pointer-events-none'}`}
						variants={{
							hidden: {},
							visible: {
								transition: { staggerChildren: 0.1 },
							},
						}}
						initial='hidden'
						animate={initialImagesLoaded ? 'visible' : 'hidden'}
					>
						{images.map((image, index) => {
							const descriptiveAlt = formatGalleryImageAlt(image);
							const shouldLoadImage =
								index < INITIAL_EAGER_COUNT ||
								(initialImagesLoaded && index < eagerLoadLimit);
							return (
								<motion.button
									key={image.key}
									variants={{
										hidden: { opacity: 0, scale: 0.95 },
										visible: {
											opacity: 1,
											scale: 1,
											transition: { duration: 0.3 },
										},
									}}
									className='gallery-thumbnail'
									onClick={() => handleOpenLightbox(index)}
									onMouseEnter={() => handleThumbnailHover(image.key)}
									aria-label={descriptiveAlt}
								>
									{shouldLoadImage ? (
										<img
											ref={(node) => {
												if (
													node &&
													node.complete &&
													node.naturalWidth > 0
												) {
													handleImageLoad(image.key);
												}
											}}
											src={thumbnailUrl(image.key)}
											alt={descriptiveAlt}
											className='gallery-thumbnail-img'
											onLoad={() => handleImageLoad(image.key)}
											onError={() => handleImageLoad(image.key)}
											loading='eager'
											fetchPriority={index === 0 ? 'high' : 'auto'}
											draggable={false}
										/>
									) : (
										<div className='gallery-skeleton w-full h-full' />
									)}
									{image.title && (
										<div className='gallery-thumbnail-overlay'>
											<span className='gallery-thumbnail-title'>
												{image.title}
											</span>
										</div>
									)}
								</motion.button>
							);
						})}
					</motion.div>
				)}
			</div>

			<AnimatePresence>
				{lightboxIndex !== null && (
					<GalleryLightbox
						images={images}
						currentIndex={lightboxIndex}
						onClose={handleCloseLightbox}
						onNavigate={handleNavigateLightbox}
					/>
				)}
			</AnimatePresence>
		</Page>
	);
}

export default GalleryView;
