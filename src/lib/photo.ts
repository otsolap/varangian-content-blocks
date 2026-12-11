/** Width steps for a photo srcset. Never wider than the file or the slot. */
const STEPS = [640, 750, 828, 960, 1080, 1280, 1600, 1920] as const;

export type PhotoFrame =
	'hero-full' | 'hero-split' | 'article-header' | 'post' | 'page';

const FRAMES: Record<PhotoFrame, { sizes: string; cap: number }> = {
	'hero-full': { sizes: '100vw', cap: 1920 },
	'hero-split': {
		sizes: '(min-width: 768px) 50vw, 100vw',
		cap: 1280,
	},
	'article-header': {
		sizes: '(min-width: 1280px) 54rem, (min-width: 768px) 60vw, 100vw',
		cap: 1920,
	},
	post: {
		sizes: '(min-width: 768px) 22.5rem, min(100vw, 56.25rem)',
		cap: 1280,
	},
	page: {
		sizes: '(min-width: 1280px) 45rem, (min-width: 768px) 50vw, 100vw',
		cap: 1600,
	},
};

export function photoFrame(frame: PhotoFrame): { sizes: string; cap: number } {
	return FRAMES[frame];
}

export function photoWidths(
	originalWidth: number | undefined,
	cap: number,
): number[] {
	const original =
		originalWidth && originalWidth > 0 ? Math.round(originalWidth) : undefined;
	const limit = original ? Math.min(original, cap) : cap;
	if (!(limit >= 1)) return [];

	const widths = STEPS.filter((step) => step <= limit);
	if (!widths.includes(limit)) widths.push(limit);
	return widths.sort((left, right) => left - right);
}

/** Absolute URL for a same-origin CMS file. Other addresses stay as they are. */
export function mediaAbsolute(src: string, origin: string): string {
	if (/^https?:\/\//i.test(src)) return src;
	if (!src.startsWith('/') || src.startsWith('//') || !origin) return src;

	try {
		const resolved = new URL(src, origin);
		if (resolved.origin !== new URL(origin).origin) return src;
		return resolved.href;
	} catch {
		return src;
	}
}
