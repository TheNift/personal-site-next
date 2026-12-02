import type { MetadataRoute } from 'next';
import { getIsPersonalServer } from '@/app/host-server';
import { english } from '@/data/strings';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
	const isPersonal = await getIsPersonalServer();
	if (!isPersonal) {
		return [];
	}

	const baseUrl = english.seo.url;
	const lastModified = new Date();

	const staticRoutes: MetadataRoute.Sitemap = [
		{
			url: `${baseUrl}/`,
			lastModified,
			changeFrequency: 'monthly',
			priority: 1.0,
		},
		{
			url: `${baseUrl}/about`,
			lastModified,
			changeFrequency: 'monthly',
			priority: 0.9,
		},
		{
			url: `${baseUrl}/experience`,
			lastModified,
			changeFrequency: 'monthly',
			priority: 0.9,
		},
		{
			url: `${baseUrl}/portfolio`,
			lastModified,
			changeFrequency: 'monthly',
			priority: 0.9,
		},
		{
			url: `${baseUrl}/gallery`,
			lastModified,
			changeFrequency: 'weekly',
			priority: 0.7,
		},
		{
			url: `${baseUrl}/game`,
			lastModified,
			changeFrequency: 'monthly',
			priority: 0.5,
		},
	];

	const projectRoutes: MetadataRoute.Sitemap = Object.values(
		english.projects,
	).map((project) => ({
		url: `${baseUrl}/portfolio/${project.slug}`,
		lastModified,
		changeFrequency: 'monthly',
		priority: 0.8,
	}));

	return [...staticRoutes, ...projectRoutes];
}
