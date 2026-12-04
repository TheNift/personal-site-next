'use client';
import {
	useRef,
	useEffect,
	useState,
	useMemo,
	useCallback,
	startTransition,
} from 'react';
import { Canvas, useThree, useFrame, useLoader } from '@react-three/fiber';
import { useGLTF, Html } from '@react-three/drei';
import { useRouter, usePathname } from 'next/navigation';
import { motion } from 'motion/react';
import { Vector3, Color } from 'three';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';
import {
	ArcadeMachine,
	ArcadePlayPrompt,
	Motorcycle,
	Desk,
	Monitor,
	Chair,
	Keyboard,
	Mouse,
	Plant,
	Shelf,
	Phone,
	InteractiveRay,
	InteractiveGundamWing,
	ContactForm3D,
} from '@models';
import { SpinningMaxwell } from '@components/SpinningMaxwell';
import { useHomeHotspot, HomeHotspotTooltip } from '@components/HomeHotspot';
import { useBackground } from '@contexts/BackgroundContext';
import { useLanguage } from '@contexts/LanguageContext';
import { bayer8x8Shader } from '@components/shaders';
import { ShaderLayer } from './ShaderLayer';
import { preloadThreeJSAssets } from '@/utils/sceneLoader';
import GalleryView from '@views/GalleryView';

export const preloadAssets = (onProgress: (progress: number) => void) =>
	preloadThreeJSAssets(
		{
			gltf: useGLTF.preload,
			obj: (path) => useLoader.preload(OBJLoader, path),
		},
		onProgress,
	);

function LightSource() {
	return (
		<>
			<pointLight
				color='white'
				intensity={100}
				position={[5, 8, 5]}
				castShadow={true}
			/>
			<pointLight
				color='white'
				intensity={20}
				position={[-3.8, 5, 4.2]}
				castShadow={true}
			/>
			<pointLight
				color='white'
				intensity={5}
				position={[-6, 7, 1]}
				castShadow={true}
			/>
			<ambientLight
				color='white'
				intensity={5}
			/>
		</>
	);
}

interface CameraConfig {
	position: Vector3;
	lookAt: Vector3;
	mobilePosition?: Vector3;
	mobileLookAt?: Vector3;
}

const MOBILE_BREAKPOINT = 768;

const INITIAL_CANVAS_CAMERA = {
	position: [0, 8, -5] as [number, number, number],
	fov: 75,
	near: 0.1,
	far: 1000,
};

const CANVAS_RESIZE_OPTIONS = {
	offsetSize: true,
} as const;

function CameraController({
	cameraConfigs,
	activeIndex,
}: {
	cameraConfigs: CameraConfig[];
	activeIndex: number;
}) {
	const { camera, size } = useThree();
	const isMobile = size.width < MOBILE_BREAKPOINT;

	const targetPosition = useRef(new Vector3());
	const currentPosition = useRef(new Vector3());
	const targetLookAt = useRef(new Vector3());
	const currentLookAt = useRef(new Vector3());
	const isInitialized = useRef(false);
	const prevIsMoving = useRef(false);

	const { setIsCameraMoving } = useBackground();

	useEffect(() => {
		if (cameraConfigs[activeIndex]) {
			const config = cameraConfigs[activeIndex];
			const targetPos =
				isMobile && config.mobilePosition ?
					config.mobilePosition
				:	config.position;
			const targetLook =
				isMobile && config.mobileLookAt ?
					config.mobileLookAt
				:	config.lookAt;

			targetPosition.current.copy(targetPos);
			targetLookAt.current.copy(targetLook);

			if (!isInitialized.current) {
				currentPosition.current.copy(targetPos);
				currentLookAt.current.copy(targetLook);
				camera.position.copy(targetPos);
				camera.lookAt(targetLook);
				if (activeIndex === 4) {
					camera.rotation.z = 0.9 * Math.PI;
				}
				camera.updateMatrixWorld();
				isInitialized.current = true;
			} else {
				setIsCameraMoving(true);
			}
		}
	}, [cameraConfigs, activeIndex, camera, isMobile, setIsCameraMoving]);

	useFrame(() => {
		const MOVEMENT_THRESHOLD = 0.005;

		currentPosition.current.lerp(targetPosition.current, 0.05);
		currentLookAt.current.lerp(targetLookAt.current, 0.05);

		camera.position.copy(currentPosition.current);
		camera.lookAt(currentLookAt.current);
		if (activeIndex === 4) {
			camera.rotation.z = 0.9 * Math.PI;
		}

		const positionDistance = currentPosition.current.distanceTo(
			targetPosition.current,
		);
		const lookAtDistance = currentLookAt.current.distanceTo(
			targetLookAt.current,
		);

		const isMoving =
			positionDistance > MOVEMENT_THRESHOLD ||
			lookAtDistance > MOVEMENT_THRESHOLD;

		if (isMoving !== prevIsMoving.current) {
			prevIsMoving.current = isMoving;
			setIsCameraMoving(isMoving);
		}
	});

	return null;
}

function SceneReadyDetector({ onReady }: { onReady: () => void }) {
	const { gl } = useThree();

	useEffect(() => {
		onReady();
	}, [gl, onReady]);

	return null;
}

const BackgroundScene = () => {
	const [isSceneReady, setIsSceneReady] = useState(false);
	const [isMobile, setIsMobile] = useState(false);
	const [isGalleryVisible, setIsGalleryVisible] = useState(false);

	useEffect(() => {
		const checkMobile = () => setIsMobile(window.innerWidth < 768);
		checkMobile();
		window.addEventListener('resize', checkMobile);
		return () => window.removeEventListener('resize', checkMobile);
	}, []);

	const { cameraPosition, isAssetsLoading } = useBackground();
	const isFullyLoaded = !isAssetsLoading && isSceneReady;
	const { strings } = useLanguage();
	const router = useRouter();
	const navigate = useCallback(
		(path: string) => startTransition(() => router.push(path)),
		[router],
	);

	const navLabel = (to: string) =>
		strings.ui.nav.find((item) => item.to === to)?.text ?? '';
	const galleryHotspot = useHomeHotspot('/gallery', navigate);
	const aboutHotspot = useHomeHotspot('/about', navigate);
	const contactHotspot = useHomeHotspot('/contact', navigate);
	const gameHotspot = useHomeHotspot('/game', navigate);
	const portfolioHotspot = useHomeHotspot('/portfolio', navigate);

	useEffect(() => {
		router.prefetch('/about');
		router.prefetch('/experience');
		router.prefetch('/portfolio');
		router.prefetch('/contact');
		router.prefetch('/gallery');
		router.prefetch('/game');
	}, [router]);
	const pathname = usePathname();
	const location = { pathname: pathname || '/' };
	const sceneBackground = useMemo(
		() => new Color(strings.colors.siteBg),
		[strings.colors.siteBg],
	);
	const handleSceneReady = useCallback(() => setIsSceneReady(true), []);

	useEffect(() => {
		if (location.pathname !== '/gallery') return;
		const visibilityTimer = setTimeout(() => {
			setIsGalleryVisible(true);
		}, 600);

		return () => {
			clearTimeout(visibilityTimer);
			setIsGalleryVisible(false);
		};
	}, [location.pathname]);

	const cameraConfigs: CameraConfig[] = useMemo(
		() => [
			{
				position: new Vector3(0, 8, -5),
				lookAt: new Vector3(1, 0, 6),
				mobilePosition: new Vector3(-3, 6, -5),
				mobileLookAt: new Vector3(-3.5, 2, 3.5),
			},
			{
				position: new Vector3(0, 5, 0.5),
				lookAt: new Vector3(8, 4, 3),
				mobilePosition: new Vector3(-5, 5, -1),
				mobileLookAt: new Vector3(8, 6, 3),
			},
			{
				position: new Vector3(0, 5, -1),
				lookAt: new Vector3(-3.5, 2.85, 4.2),
			},
			{
				position: new Vector3(-3, 6, 1.5),
				lookAt: new Vector3(-6, 6, 2.5),
				mobilePosition: new Vector3(-3, 6, 2),
				mobileLookAt: new Vector3(-6, 6, 2.3),
			},
			{
				position: new Vector3(-1.1, 3.4, 3),
				lookAt: new Vector3(-1.1, 2.85, 3),
			},
			{
				position: new Vector3(-3.48, 4.7, 2.5),
				lookAt: new Vector3(-3.48, 4.35, 4.2),
				mobilePosition: new Vector3(-3.48, 4.35, 2.5),
				mobileLookAt: new Vector3(-3.48, 4.35, 4.2),
			},
			{
				position: new Vector3(2.27, 3.45, 4.24),
				lookAt: new Vector3(2.82, 3.4, 5.95),
				mobilePosition: new Vector3(2.02, 3.45, 3.48),
				mobileLookAt: new Vector3(2.82, 3.4, 5.95),
			},
		],
		[],
	);

	return (
		<div className='w-full h-full relative overflow-hidden'>
			<motion.div
				initial={{ opacity: 0, scale: 0.95 }}
				animate={{
					opacity: isFullyLoaded ? 1 : 0,
					scale: isFullyLoaded ? 1 : 0.95,
				}}
				exit={{ opacity: 0, scale: 0.95 }}
				transition={{
					duration: 0.5,
					ease: 'easeInOut',
					delay: isFullyLoaded ? 0.1 : 0,
				}}
				style={{ width: '100%', height: '100%' }}
			>
				<Canvas
					camera={INITIAL_CANVAS_CAMERA}
					resize={CANVAS_RESIZE_OPTIONS}
					style={{
						width: '100%',
						height: '100%',
					}}
					gl={{
						alpha: true,
						antialias: false,
					}}
					scene={{
						background: sceneBackground,
					}}
					onCreated={({ gl }) => {
						gl.domElement.addEventListener(
							'webglcontextlost',
							(event) => {
								event.preventDefault();
							},
							false,
						);
						gl.domElement.addEventListener(
							'webglcontextrestored',
							() => {
								gl.resetState();
							},
							false,
						);
					}}
				>
					<SceneReadyDetector onReady={handleSceneReady} />
					<CameraController
						cameraConfigs={cameraConfigs}
						activeIndex={cameraPosition}
					/>
					<LightSource />

					<Motorcycle
						position={[8, 0, 3]}
						rotation={[0, -0.1 * Math.PI, -0.05 * Math.PI]}
						receiveShadow={true}
						suspense={true}
						{...aboutHotspot.handlers}
					/>
					<ArcadeMachine
						position={[3, 0, 6.5]}
						rotation={[0, 0.6 * Math.PI, 0]}
						scale={[1.8, 1.8, 1.8]}
						receiveShadow={true}
						castShadow={true}
						suspense={true}
						{...gameHotspot.handlers}
					>
						{location.pathname === '/game' && <ArcadePlayPrompt />}
					</ArcadeMachine>

					<Desk
						position={[-3.5, 0, 3.5]}
						scale={[3, 3, 3]}
						rotation={[0, 0.5 * Math.PI, 0]}
						color='green'
						receiveShadow={true}
						castShadow={true}
						suspense={true}
					/>
					<Monitor
						position={[-3.5, 2.85, 4.2]}
						rotation={[0, 0.5 * Math.PI, 0]}
						scale={[0.04, 0.04, 0.04]}
						color='white'
						receiveShadow={true}
						castShadow={true}
						suspense={true}
					>
						<group position={[6.25, 37.5, 0.5]}>
							<group rotation={[0, 0.5 * Math.PI, 0]}>
								<group rotation={[-0.06 * Math.PI, 0, 0]}>
									<mesh {...galleryHotspot.handlers}>
										<boxGeometry args={[55, 35, 2.5]} />
										<meshBasicMaterial visible={false} />
									</mesh>

									<HomeHotspotTooltip
										position={[0, 23.75, 0]}
										label={navLabel('/gallery')}
										isVisible={galleryHotspot.isHovered}
									/>

									<SpinningMaxwell />
									{location.pathname === '/gallery' && !isMobile && (
										<Html
											transform
											position={[0.74, -0.40, 0.0]}
											scale={(91 / 1280) / 0.04}
										>
											<div
												style={{
													opacity: isGalleryVisible && cameraPosition === 5 ? 1 : 0,
													transition: 'opacity 300ms ease',
													pointerEvents: isGalleryVisible && cameraPosition === 5 ? 'auto' : 'none',
												}}
											>
												<div
													className='bg-site-bg overflow-hidden relative'
													style={{
														width: '1280px',
														height: '720px',
														transformStyle: 'flat',
													}}
												>
													<GalleryView isProjectedIn3D />
												</div>
											</div>
										</Html>
									)}
								</group>
							</group>
						</group>
					</Monitor>
					<Keyboard
						position={[-2.9, 2.85, 2.9]}
						rotation={[0, -0.57 * Math.PI, 0]}
						scale={[0.006, 0.006, 0.006]}
						color='white'
						receiveShadow={true}
						castShadow={true}
						suspense={true}
					/>
					<Mouse
						position={[-4.5, 3, 2.9]}
						rotation={[0, 1.1 * Math.PI, 0]}
						scale={[0.004, 0.004, 0.004]}
						color='white'
						receiveShadow={true}
						castShadow={true}
						suspense={true}
					/>
					<Chair
						position={[-4, 0, 0]}
						rotation={[0, 0.3 * Math.PI, 0]}
						scale={[4, 4, 4]}
						color='white'
						receiveShadow={true}
						castShadow={true}
						suspense={true}
					/>
					<Plant
						position={[-1, 3.85, 4]}
						rotation={[0, 0 * Math.PI, 0]}
						scale={[1, 1, 1]}
						color='white'
						receiveShadow={true}
						castShadow={true}
						suspense={true}
					/>
					<group {...portfolioHotspot.handlers}>
						<Shelf
							position={[-6, 5, 2.5]}
							rotation={[0, 0 * Math.PI, 0]}
							size={[1, 1, 1]}
							scale={[1.2, 1, 1.2]}
							color='white'
							receiveShadow={true}
							castShadow={true}
							suspense={true}
						/>
						<InteractiveRay
							position={[-6, 5.32, 2.9]}
							rotation={[0, 1.5 * Math.PI, 0]}
							scale={[0.75, 0.75, 0.75]}
							label={strings.projects.personalSite.title}
							slug={strings.projects.personalSite.slug}
							onNavigate={navigate}
						/>
						<InteractiveGundamWing
							position={[-6.3, 5.28, 1.6]}
							rotation={[
								0.05 * Math.PI,
								0.5 * Math.PI,
								-0.05 * Math.PI,
							]}
							scale={[0.3, 0.3, 0.3]}
							label={strings.projects.p3Projects.title}
							slug={strings.projects.p3Projects.slug}
							onNavigate={navigate}
						/>
					</group>
					<Phone
						position={[-1.1, 2.85, 3]}
						rotation={[0.5 * Math.PI, 1 * Math.PI, -0.1 * Math.PI]}
						scale={[0.8, 0.8, 0.8]}
						color='white'
						receiveShadow={true}
						castShadow={true}
						suspense={true}
						{...contactHotspot.handlers}
					>
						{location.pathname === '/contact' && <ContactForm3D />}
					</Phone>
					<HomeHotspotTooltip
						position={[8, 2.6, 3]}
						label={navLabel('/about')}
						isVisible={aboutHotspot.isHovered}
					/>
					<HomeHotspotTooltip
						position={[-1.1, 3.3, 3]}
						label={navLabel('/contact')}
						isVisible={contactHotspot.isHovered}
					/>
					<HomeHotspotTooltip
						position={[2.85, 4.9, 6.2]}
						label={navLabel('/game')}
						isVisible={gameHotspot.isHovered}
					/>
					<HomeHotspotTooltip
						position={[-6, 6.7, 2.3]}
						label={navLabel('/portfolio')}
						isVisible={portfolioHotspot.isHovered}
					/>
					<ShaderLayer shader={bayer8x8Shader} />
				</Canvas>
			</motion.div>
		</div>
	);
};

export default BackgroundScene;
