import type { MetadataRoute } from 'next';
import { getIsPersonalServer } from '@/app/host-server';
import { english } from '@/data/strings';

export default async function robots(): Promise<MetadataRoute.Robots> {
	const isPersonal = await getIsPersonalServer();

	if (!isPersonal) {
		return {
			rules: [
				{
					userAgent: '*',
					disallow: '/',
				},
			],
		};
	}

	return {
		rules: [
			{
				userAgent: '*',
				allow: '/',
				disallow: ['/api/'],
			},
		],
		sitemap: `${english.seo.url}/sitemap.xml`,
	};
}
