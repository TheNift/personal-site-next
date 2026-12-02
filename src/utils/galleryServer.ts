import type { GalleryImage } from '@/types/gallery';
import {
	compareGalleryImages,
	isImageKey,
	mapR2ObjectToGalleryImage,
} from '@/utils/gallery';

interface GalleryWorkerEnv {
	GALLERY_BUCKET?: R2Bucket;
}

export async function getServerGalleryImages(): Promise<GalleryImage[]> {
	try {
		const workersModule = (await import('cloudflare:workers')) as {
			env?: GalleryWorkerEnv;
		};
		const bucket = workersModule.env?.GALLERY_BUCKET;
		if (!bucket) return [];

		const listed = await bucket.list({
			limit: 1000,
			include: ['customMetadata', 'httpMetadata'],
		});

		const images = listed.objects
			.filter((obj) => isImageKey(obj.key))
			.map(mapR2ObjectToGalleryImage);

		images.sort(compareGalleryImages);
		return images;
	} catch {
		return [];
	}
}
