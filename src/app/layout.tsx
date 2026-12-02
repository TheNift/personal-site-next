import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { Providers } from './providers';
import LoadingHandler from '@/components/LoadingHandler';
import PersonalSchema from '@/components/PersonalSchema';
import { getIsPersonalServer } from '@/app/host-server';
import { english, vietnamese } from '@/data/strings';
import {
	englishAnonymous,
	vietnameseAnonymous,
} from '@/data/strings_anonymous';
import type { StringsBundle, StringsType } from '@/contexts/LanguageContext';
import '@/assets/index.css';

const doto = localFont({
	src: '/fonts/Doto-Variable.ttf',
	display: 'swap',
	weight: '100 900',
	variable: '--font-doto',
	preload: true,
});

const jetbrainsMono = localFont({
	src: '/fonts/JetBrainsMono-Variable.ttf',
	display: 'swap',
	weight: '100 900',
	variable: '--font-jetbrains-mono',
	preload: true,
});

export const viewport: Viewport = {
	width: 'device-width',
	initialScale: 1,
};

export async function generateMetadata(): Promise<Metadata> {
	const isPersonal = await getIsPersonalServer();
	const source = isPersonal ? english : englishAnonymous;
	const ogImageUrl = new URL(source.seo.ogImage, source.seo.url).toString();

	return {
		metadataBase: new URL(source.seo.url),
		title: {
			default: source.seo.title,
			template: `%s | ${source.seo.siteName}`,
		},
		description: source.seo.description,
		icons: {
			icon: '/favicon.ico',
		},
		robots: isPersonal
			? {
					index: true,
					follow: true,
				}
			: {
					index: false,
					follow: false,
				},
		openGraph: {
			title: source.seo.title,
			description: source.seo.description,
			siteName: source.seo.siteName,
			type: 'website',
			locale: 'en_US',
			url: source.seo.url,
			images: [{ url: ogImageUrl }],
		},
		twitter: {
			card: 'summary_large_image',
			title: source.seo.title,
			description: source.seo.description,
			images: [ogImageUrl],
		},
	};
}

export default async function RootLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	const isPersonal = await getIsPersonalServer();

	const stringsBundle: StringsBundle = isPersonal
		? { english: english as StringsType, vietnamese }
		: {
				english: englishAnonymous as StringsType,
				vietnamese: vietnameseAnonymous,
			};

	return (
		<html
			lang='en'
			className={`${doto.variable} ${jetbrainsMono.variable} antialiased`}
			suppressHydrationWarning
		>
			<head>
				<PersonalSchema isPersonal={isPersonal} />
			</head>
			<body suppressHydrationWarning>
				<Providers stringsBundle={stringsBundle}>
					<LoadingHandler>{children}</LoadingHandler>
				</Providers>
			</body>
		</html>
	);
}
