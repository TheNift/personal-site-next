import type { Metadata } from 'next';
import GalleryPage from '@views/GalleryPage';
import { generateRouteMetadata } from '@/utils/seo';
import { getServerGalleryImages } from '@/utils/galleryServer';

export async function generateMetadata(): Promise<Metadata> {
	return generateRouteMetadata({
		pageKey: 'gallery',
		pathname: '/gallery',
	});
}

export default async function Page() {
	const initialImages = await getServerGalleryImages();
	return <GalleryPage initialImages={initialImages} />;
}
