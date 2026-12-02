'use client';

import React, { createContext, useContext, useCallback, useSyncExternalStore } from 'react';
import type { ReactNode } from 'react';
import type { english as englishType } from '@/data/strings';

type Language = 'eng' | 'viet';
export type StringsType = Omit<typeof englishType, 'projects'> & {
	projects: {
		[K in keyof typeof englishType['projects']]: Omit<
			typeof englishType['projects'][K],
			'image'
		> & {
			image?: string;
		};
	};
};

export interface StringsBundle {
	english: StringsType;
	vietnamese: Record<string, unknown>;
}

interface LanguageContextType {
	language: Language;
	setLanguage: (language: Language) => void;
	strings: StringsType;
}

const LANGUAGE_STORAGE_KEY = 'preferred-language';
const LANGUAGE_CHANGE_EVENT = 'preferred-language-change';

const LanguageContext = createContext<LanguageContextType | undefined>(
	undefined,
);

const getBrowserLanguage = (): Language => {
	if (typeof window === 'undefined') return 'eng';

	const browserLang = navigator.language.toLowerCase();

	if (browserLang.startsWith('vi')) {
		return 'viet';
	}

	return 'eng';
};

const getClientLanguageSnapshot = (): Language => {
	if (typeof window === 'undefined') return 'eng';
	try {
		const stored = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
		if (stored === 'eng' || stored === 'viet') {
			return stored;
		}
	} catch {
		return getBrowserLanguage();
	}
	return getBrowserLanguage();
};

const getServerLanguageSnapshot = (): Language => 'eng';

const subscribeLanguageStore = (onStoreChange: () => void) => {
	if (typeof window === 'undefined') return () => {};
	window.addEventListener('storage', onStoreChange);
	window.addEventListener(LANGUAGE_CHANGE_EVENT, onStoreChange);
	return () => {
		window.removeEventListener('storage', onStoreChange);
		window.removeEventListener(LANGUAGE_CHANGE_EVENT, onStoreChange);
	};
};

type MergeableRecord = Record<string, unknown>;

const isPlainObject = (value: unknown): value is MergeableRecord =>
	typeof value === 'object' && value !== null && !Array.isArray(value);

const mergeDeep = (base: unknown, override: unknown): unknown => {
	if (override === undefined || override === null) return base;

	if (!isPlainObject(base) || !isPlainObject(override)) {
		return override;
	}

	const result: MergeableRecord = { ...base };

	Object.keys(override).forEach((key) => {
		const baseValue = base[key];
		const overrideValue = override[key];

		if (
			typeof baseValue === 'object' &&
			baseValue !== null &&
			typeof overrideValue === 'object' &&
			overrideValue !== null &&
			!Array.isArray(baseValue) &&
			!Array.isArray(overrideValue)
		) {
			result[key] = mergeDeep(baseValue, overrideValue);
		} else {
			result[key] = overrideValue;
		}
	});

	return result;
};

export const LanguageProvider: React.FC<{
	children: ReactNode;
	stringsBundle: StringsBundle;
}> = ({ children, stringsBundle }) => {
	const language = useSyncExternalStore(
		subscribeLanguageStore,
		getClientLanguageSnapshot,
		getServerLanguageSnapshot,
	);

	const setLanguage = useCallback((nextLanguage: Language) => {
		try {
			window.localStorage.setItem(LANGUAGE_STORAGE_KEY, nextLanguage);
		} catch {
			return;
		}
		window.dispatchEvent(new Event(LANGUAGE_CHANGE_EVENT));
	}, []);

	const strings = React.useMemo(() => {
		if (!stringsBundle?.english) return {} as StringsType;
		if (language === 'viet') {
			return mergeDeep(
				stringsBundle.english,
				stringsBundle.vietnamese,
			) as StringsType;
		}
		return stringsBundle.english;
	}, [language, stringsBundle]);

	return (
		<LanguageContext.Provider
			value={{
				language,
				setLanguage,
				strings,
			}}
		>
			{children}
		</LanguageContext.Provider>
	);
};

export const useLanguage = (): LanguageContextType => {
	const context = useContext(LanguageContext);
	if (context === undefined) {
		throw new Error('useLanguage must be used within a LanguageProvider');
	}
	return context;
};
