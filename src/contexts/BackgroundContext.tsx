'use client';

import React, {
	createContext,
	useContext,
	useState,
	useCallback,
	useMemo,
	useSyncExternalStore,
} from 'react';
import type { ReactNode } from 'react';
import { useLanguage } from '@contexts/LanguageContext';
import { usePathname } from 'next/navigation';

interface BackgroundContextType {
	cameraPosition: number;
	setCameraPosition: (index: number) => void;
	currentPageIndex: number;
	setCurrentPageIndex: (index: number) => void;
	isAssetsLoading: boolean;
	setIsAssetsLoading: (loading: boolean) => void;
	loadingProgress: number;
	setLoadingProgress: (progress: number) => void;
	isCameraMoving: boolean;
	setIsCameraMoving: (index: boolean) => void;
}

export const BackgroundContext = createContext<BackgroundContextType | undefined>(
	undefined,
);

const ASSETS_LOADED_STORAGE_KEY = 'assets-loaded';
const ASSETS_LOADED_CHANGE_EVENT = 'assets-loaded-change';

let cachedAssetsLoadingOverride: boolean | null = null;

function subscribeAssetsLoading(onStoreChange: () => void) {
	if (typeof window === 'undefined') return () => {};
	window.addEventListener(ASSETS_LOADED_CHANGE_EVENT, onStoreChange);
	return () => {
		window.removeEventListener(ASSETS_LOADED_CHANGE_EVENT, onStoreChange);
	};
}

function getClientAssetsLoadingSnapshot(): boolean {
	if (cachedAssetsLoadingOverride !== null) {
		return cachedAssetsLoadingOverride;
	}
	try {
		if (sessionStorage.getItem(ASSETS_LOADED_STORAGE_KEY) === 'true') {
			cachedAssetsLoadingOverride = false;
			return false;
		}
	} catch {
		return true;
	}
	return true;
}

function getServerAssetsLoadingSnapshot(): boolean {
	return true;
}

function resolveRouteIndex(
	pathname: string,
	navItems?: ReadonlyArray<{ to: string }>,
): number {
	if (pathname === '/gallery') return 5;
	if (!navItems?.length) return 0;

	for (let i = 0; i < navItems.length; i++) {
		const navItem = navItems[i];
		if (pathname === navItem.to) return i;
		if (navItem.to !== '/' && pathname.startsWith(navItem.to + '/')) {
			return i;
		}
	}

	return 0;
}

interface RouteScopedIndexOverride {
	pathname: string;
	index: number;
}

function persistAssetsLoadedFlag() {
	try {
		sessionStorage.setItem(ASSETS_LOADED_STORAGE_KEY, 'true');
	} catch {
		return;
	}
}

export const BackgroundProvider: React.FC<{ children: ReactNode }> = ({
	children,
}) => {
	const { strings } = useLanguage();
	const pathname = usePathname() || '/';
	const resolvedRouteIndex = resolveRouteIndex(pathname, strings.ui?.nav);

	const [cameraOverride, setCameraOverride] =
		useState<RouteScopedIndexOverride | null>(null);
	const [pageIndexOverride, setPageIndexOverride] =
		useState<RouteScopedIndexOverride | null>(null);

	const cameraPosition =
		cameraOverride?.pathname === pathname ?
			cameraOverride.index
		:	resolvedRouteIndex;
	const currentPageIndex =
		pageIndexOverride?.pathname === pathname ?
			pageIndexOverride.index
		:	resolvedRouteIndex;

	const isAssetsLoading = useSyncExternalStore(
		subscribeAssetsLoading,
		getClientAssetsLoadingSnapshot,
		getServerAssetsLoadingSnapshot,
	);

	const setCameraPosition = useCallback(
		(index: number) => {
			setCameraOverride({ pathname, index });
		},
		[pathname],
	);

	const setCurrentPageIndex = useCallback(
		(index: number) => {
			setPageIndexOverride({ pathname, index });
		},
		[pathname],
	);

	const setIsAssetsLoading = useCallback((loading: boolean) => {
		cachedAssetsLoadingOverride = loading;
		if (!loading) {
			persistAssetsLoadedFlag();
		}
		if (typeof window !== 'undefined') {
			window.dispatchEvent(new Event(ASSETS_LOADED_CHANGE_EVENT));
		}
	}, []);

	const [loadingProgress, setLoadingProgress] = useState(0);
	const [isCameraMoving, setIsCameraMoving] = useState(true);

	const value = useMemo(
		() => ({
			cameraPosition,
			setCameraPosition,
			currentPageIndex,
			setCurrentPageIndex,
			isAssetsLoading,
			setIsAssetsLoading,
			loadingProgress,
			setLoadingProgress,
			isCameraMoving,
			setIsCameraMoving,
		}),
		[
			cameraPosition,
			setCameraPosition,
			currentPageIndex,
			setCurrentPageIndex,
			isAssetsLoading,
			setIsAssetsLoading,
			loadingProgress,
			setLoadingProgress,
			isCameraMoving,
			setIsCameraMoving,
		],
	);

	return (
		<BackgroundContext.Provider value={value}>
			{children}
		</BackgroundContext.Provider>
	);
};

export const useBackground = (): BackgroundContextType => {
	const context = useContext(BackgroundContext);
	if (context === undefined) {
		return {
			cameraPosition: 0,
			setCameraPosition: () => {},
			currentPageIndex: 0,
			setCurrentPageIndex: () => {},
			isAssetsLoading: false,
			setIsAssetsLoading: () => {},
			loadingProgress: 100,
			setLoadingProgress: () => {},
			isCameraMoving: false,
			setIsCameraMoving: () => {},
		};
	}
	return context;
};
