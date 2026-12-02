import type { Metadata } from 'next';
import { english } from '@/data/strings';
import { englishAnonymous } from '@/data/strings_anonymous';
import { getIsPersonalServer } from '@/app/host-server';

export const PERSONAL_SAME_AS_URLS = [
	'https://www.linkedin.com/in/jgkillbusiness',
	'https://github.com/TheNift',
] as const;

export type SeoPageKey = keyof typeof english.seo.pages;

interface BuildRouteMetadataOptions {
	pageKey?: SeoPageKey;
	pathname: string;
	title?: string;
	absoluteTitle?: string;
	description?: string;
	ogImage?: string;
	noIndex?: boolean;
}

export async function generateRouteMetadata(
	options: BuildRouteMetadataOptions,
): Promise<Metadata> {
	const isPersonal = await getIsPersonalServer();
	const source = isPersonal ? english : englishAnonymous;
	const pageSeo = options.pageKey ? source.seo.pages[options.pageKey] : undefined;

	const resolvedDescription =
		options.description ?? pageSeo?.description ?? source.seo.description;
	const resolvedTitleText =
		options.absoluteTitle ??
		options.title ??
		pageSeo?.title ??
		source.seo.title;
	const fullTitle =
		options.absoluteTitle || options.pathname === '/'
			? resolvedTitleText
			: `${resolvedTitleText} | ${source.seo.siteName}`;

	const ogImagePath = options.ogImage ?? source.seo.ogImage;
	const ogImageUrl = new URL(ogImagePath, source.seo.url).toString();
	const canonicalUrl = new URL(options.pathname, source.seo.url).toString();
	const shouldNoIndex = Boolean(options.noIndex || !isPersonal);

	return {
		title:
			options.absoluteTitle || options.pathname === '/'
				? { absolute: resolvedTitleText }
				: resolvedTitleText,
		description: resolvedDescription,
		alternates: isPersonal
			? {
					canonical: options.pathname,
				}
			: undefined,
		robots: shouldNoIndex
			? {
					index: false,
					follow: false,
				}
			: {
					index: true,
					follow: true,
				},
		openGraph: {
			title: fullTitle,
			description: resolvedDescription,
			url: canonicalUrl,
			siteName: source.seo.siteName,
			type: 'website',
			locale: 'en_US',
			images: [{ url: ogImageUrl }],
		},
		twitter: {
			card: 'summary_large_image',
			title: fullTitle,
			description: resolvedDescription,
			images: [ogImageUrl],
		},
	};
}
