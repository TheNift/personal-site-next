import type { GalleryImage } from '@/types/gallery';

export const IMAGE_EXTENSIONS = new Set([
	'jpg',
	'jpeg',
	'png',
	'webp',
	'avif',
	'gif',
	'tiff',
	'bmp',
]);

export const THUMBNAIL_PREFIX = '_thumbnails/';

export function isImageKey(key: string): boolean {
	const ext = key.split('.').pop()?.toLowerCase() ?? '';
	return IMAGE_EXTENSIONS.has(ext) && !key.startsWith(THUMBNAIL_PREFIX);
}

export function mapR2ObjectToGalleryImage(obj: R2Object): GalleryImage {
	return {
		key: obj.key,
		title: obj.customMetadata?.title || undefined,
		date: obj.customMetadata?.date || undefined,
		description: obj.customMetadata?.description || undefined,
		camera_name: obj.customMetadata?.camera_name || undefined,
		location: obj.customMetadata?.location || undefined,
		focal_length: obj.customMetadata?.focal_length || undefined,
		aperture: obj.customMetadata?.aperture || undefined,
		resolution: obj.customMetadata?.resolution || undefined,
		size: obj.size,
	};
}

function parseNumericMetric(value?: string): number {
	if (!value) return Number.MAX_VALUE;
	const match = value.match(/[\d.]+/);
	return match ? parseFloat(match[0]) : Number.MAX_VALUE;
}

function parseResolutionPixels(resolution?: string): number {
	if (!resolution) return 0;
	const parts = resolution.toLowerCase().split('x');
	if (parts.length !== 2) return 0;
	const width = parseInt(parts[0], 10);
	const height = parseInt(parts[1], 10);
	return !isNaN(width) && !isNaN(height) ? width * height : 0;
}

export function compareGalleryImages(a: GalleryImage, b: GalleryImage): number {
	if (a.date !== b.date) {
		if (a.date && b.date) {
			const diff = b.date.localeCompare(a.date);
			if (diff !== 0) return diff;
		} else if (a.date) {
			return -1;
		} else if (b.date) {
			return 1;
		}
	}

	const camA = (a.camera_name || '').trim().toLowerCase();
	const camB = (b.camera_name || '').trim().toLowerCase();
	if (camA !== camB) {
		if (camA && camB) {
			const diff = camA.localeCompare(camB);
			if (diff !== 0) return diff;
		} else if (camA) {
			return -1;
		} else if (camB) {
			return 1;
		}
	}

	const focalDiff =
		parseNumericMetric(a.focal_length) - parseNumericMetric(b.focal_length);
	if (focalDiff !== 0) return focalDiff;

	const apertureDiff =
		parseNumericMetric(a.aperture) - parseNumericMetric(b.aperture);
	if (apertureDiff !== 0) return apertureDiff;

	const resolutionDiff =
		parseResolutionPixels(b.resolution) - parseResolutionPixels(a.resolution);
	if (resolutionDiff !== 0) return resolutionDiff;

	return a.key.localeCompare(b.key);
}

function humanizeImageFilename(key: string): string {
	return key
		.replace(/\.[^.]+$/, '')
		.replace(/[-_]+/g, ' ')
		.trim();
}

export function formatGalleryImageAlt(image: GalleryImage): string {
	const subject = image.title?.trim() || humanizeImageFilename(image.key);
	const details: string[] = [];
	if (image.description?.trim()) details.push(image.description.trim());
	if (image.location?.trim()) details.push(image.location.trim());
	if (image.camera_name?.trim()) details.push(`shot on ${image.camera_name.trim()}`);
	if (details.length === 0) return subject || 'Gallery photograph';
	return `${subject} — ${details.join(', ')}`;
}
