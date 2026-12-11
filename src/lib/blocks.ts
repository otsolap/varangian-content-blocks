export interface ButtonLink {
	href: string;
	title: string;
	selectTheme: 'primary' | 'secondary' | 'tertiary' | 'link';
	isExternal: boolean;
}

export interface ThemeImage {
	src: string;
	alt: string;
	width?: number;
	height?: number;
	caption?: string;
}

export interface PartnerLogo {
	src: string;
	alt: string;
	href?: string;
	width?: number;
	height?: number;
}

export type CardContentType = 'page' | 'post';

export interface CardItem {
	title?: string;
	description?: string;
	href?: string;
	image?: ThemeImage;
	category?: string;
	date?: string;
	contentType?: CardContentType;
}

const buttonThemes = ['primary', 'secondary', 'tertiary', 'link'] as const;
const bandThemes = ['primary', 'secondary', 'tertiary'] as const;
const quoteThemes = [
	'primary',
	'secondary',
	'tertiary',
	'transparent',
] as const;
const alignValues = ['left', 'right'] as const;
const heroLayouts = ['left', 'right', 'full'] as const;
const imageStyles = ['default', 'brand'] as const;

export function text(value: unknown): string {
	return typeof value === 'string' ? value : '';
}

export function optionalText(value: unknown): string | undefined {
	const next = text(value).trim();
	return next || undefined;
}

export function flag(value: unknown): boolean {
	return value === true || value === 1;
}

function record(value: unknown): Record<string, unknown> | undefined {
	if (!value || typeof value !== 'object' || Array.isArray(value))
		return undefined;
	return value as Record<string, unknown>;
}

export function rows(value: unknown): Record<string, unknown>[] {
	if (!Array.isArray(value)) return [];
	return value.flatMap((item) => {
		const row = record(item);
		return row ? [row] : [];
	});
}

function fromList<T extends string>(
	values: readonly T[],
	value: unknown,
	fallback: T,
): T {
	return values.find((item) => item === value) ?? fallback;
}

function optionalNumber(value: unknown): number | undefined {
	return typeof value === 'number' ? value : undefined;
}

function mediaFileSrc(image: Record<string, unknown>): string | undefined {
	const direct = text(image.src).trim() || text(image.previewUrl).trim();
	if (direct) return direct;

	const storageKey = text(record(image.meta)?.storageKey).trim();
	const key = storageKey || text(image.id).trim();
	if (!key) return undefined;

	const provider = text(image.provider).trim();
	if (provider && provider !== 'local') return undefined;
	return `/_emdash/api/media/file/${key}`;
}

export function themeImage(value: unknown): ThemeImage | undefined {
	const image = record(value);
	if (!image) return undefined;

	const src = mediaFileSrc(image);
	if (!src) return undefined;

	const caption = optionalText(image.caption);
	return {
		src,
		alt: text(image.alt),
		width: optionalNumber(image.width),
		height: optionalNumber(image.height),
		...(caption ? { caption } : {}),
	};
}

export function imagesFrom(value: unknown): ThemeImage[] {
	return rows(value).flatMap((item) => {
		const image = 'image' in item ? themeImage(item.image) : themeImage(item);
		return image ? [image] : [];
	});
}

function httpHref(href: string): string | undefined {
	try {
		const url = new URL(href);
		if (url.protocol === 'https:' || url.protocol === 'http:') return href;
	} catch {
		return undefined;
	}
	return undefined;
}

function safeHref(value: unknown): string | undefined {
	const href = optionalText(value);
	if (!href) return undefined;
	if (href.startsWith('/') && !href.startsWith('//')) return href;
	return httpHref(href);
}

function partnerAlt(
	title: string | undefined,
	imageAlt: string,
	href: string | undefined,
): string {
	if (title) return title;
	const alt = imageAlt.trim();
	if (alt) return alt;
	if (!href) return '';
	if (href.startsWith('/')) return href;
	try {
		return new URL(href).hostname.replace(/^www\./, '');
	} catch {
		return '';
	}
}

export function partnerLogos(value: unknown): PartnerLogo[] {
	return rows(value).flatMap((item) => {
		const image = themeImage(item.image);
		if (!image) return [];
		const href = safeHref(item.href);
		return [
			{
				src: image.src,
				alt: partnerAlt(optionalText(item.title), image.alt, href),
				href,
				width: image.width,
				height: image.height,
			},
		];
	});
}

function buttonTheme(value: unknown): ButtonLink['selectTheme'] {
	return fromList(buttonThemes, value, 'primary');
}

export function bandTheme(value: unknown): (typeof bandThemes)[number] {
	return fromList(bandThemes, value, 'secondary');
}

export function galleryTheme(value: unknown): (typeof bandThemes)[number] {
	if (!optionalText(value)) return 'primary';
	return bandTheme(value);
}

export function quoteTheme(value: unknown): (typeof quoteThemes)[number] {
	return fromList(quoteThemes, value, 'secondary');
}

export function alignImage(value: unknown): (typeof alignValues)[number] {
	return fromList(alignValues, value, 'left');
}

export function heroLayout(value: unknown): (typeof heroLayouts)[number] {
	return fromList(heroLayouts, value, 'full');
}

export function imageStyle(value: unknown): (typeof imageStyles)[number] {
	return fromList(imageStyles, value, 'default');
}

// Same address shapes as the theme Video block. The embed address uses the id only.
// The privacy host still sets cookies when the player loads, so the page keeps it
// inside a template until the visitor allows marketing cookies.
// Autoplay is not in this address. The consent script adds it when the visitor
// allows motion. The player stays muted and the control bar stays hidden.
export function youtubeEmbedSrc(
	value: unknown,
	autoplay = false,
): string | undefined {
	const raw = optionalText(value);
	if (!raw) return undefined;

	const parts = raw.split(/(vi\/|v=|\/v\/|youtu\.be\/|\/embed\/|\/shorts\/)/);
	const afterMarker = parts[2];
	const videoId =
		afterMarker !== undefined ? afterMarker.split(/[^0-9a-z_-]/i)[0] : parts[0];
	if (!videoId || /[^0-9a-z_-]/i.test(videoId)) return undefined;

	const params = new URLSearchParams({
		rel: '0',
		modestbranding: '1',
	});
	if (autoplay) {
		params.set('mute', '1');
		params.set('controls', '0');
		params.set('fs', '0');
		params.set('playsinline', '1');
		params.set('iv_load_policy', '3');
	}
	return `https://www.youtube-nocookie.com/embed/${videoId}?${params}`;
}

export function cardItems(value: unknown): CardItem[] {
	return rows(value).flatMap((item) => {
		const title = optionalText(item.title);
		const description = optionalText(item.description);
		const image = themeImage(item.image);
		const href = safeHref(item.href);
		if (!title && !description && !image) return [];
		return [{ title, description, href, image }];
	});
}

export function buttonsFrom(value: unknown): ButtonLink[] {
	return rows(value).flatMap((item) => {
		const href = safeHref(item.href);
		const title = text(item.title);
		if (!href || !title) return [];
		return [
			{
				href,
				title,
				selectTheme: buttonTheme(item.select_theme),
				isExternal: flag(item.is_external),
			},
		];
	});
}

export function bannerButton(
	block: Record<string, unknown>,
): ButtonLink | undefined {
	const href = safeHref(block.button_href);
	const title = text(block.button_title);
	if (!href || !title) return undefined;
	return {
		href,
		title,
		selectTheme: buttonTheme(block.button_theme),
		isExternal: flag(block.button_external),
	};
}

export interface NumberStat {
	value: number;
	text: string;
	valueType?: string;
	title?: string;
}

function finiteNumber(value: unknown): number | undefined {
	if (typeof value === 'number') {
		return Number.isFinite(value) ? value : undefined;
	}
	if (typeof value !== 'string') return undefined;

	const normalized = value.trim().replace(',', '.');
	if (!normalized) return undefined;
	const parsed = Number(normalized);
	return Number.isFinite(parsed) ? parsed : undefined;
}

export function formatStat(value: number): string {
	if (!Number.isFinite(value) || Object.is(value, -0)) return '0';

	const printed = String(value);
	if (!printed.includes('e') && !printed.includes('E')) return printed;

	const fixed = value.toFixed(6).replace(/\.?0+$/, '');
	if (fixed === '-0') return '0';
	return fixed;
}

export function numberItems(value: unknown): NumberStat[] {
	return rows(value).flatMap((item) => {
		const parsed = finiteNumber(item.value);
		if (parsed === undefined) return [];
		const valueType = optionalText(item.value_type);
		const title = optionalText(item.title);
		return [
			{
				value: parsed,
				text: formatStat(parsed),
				...(valueType ? { valueType } : {}),
				...(title ? { title } : {}),
			},
		];
	});
}

export function accordionItems(value: unknown) {
	return rows(value).flatMap((item) => {
		const title = text(item.title);
		if (!title) return [];
		return [
			{
				title,
				description: optionalText(item.description),
				open: flag(item.open),
			},
		];
	});
}

export function links(items: readonly ButtonLink[]): ButtonLink[] {
	return items.filter((item) => item.href && item.title);
}

function blockHasText(block: unknown): boolean {
	if (!block || typeof block !== 'object') return false;
	const children = (block as { children?: unknown }).children;
	if (!Array.isArray(children)) return true;
	return children.some((child) => spanHasText(child));
}

function spanHasText(child: unknown): boolean {
	if (!child || typeof child !== 'object') return false;
	const body = (child as { text?: unknown }).text;
	return typeof body === 'string' && body.trim().length > 0;
}

export function hasPortableText(value: unknown): boolean {
	if (!Array.isArray(value)) return false;
	return value.some((block) => blockHasText(block));
}

const headingStyle = /^h[1-6]$/;

export function withoutHeadings(value: unknown): unknown {
	if (!Array.isArray(value)) return value;
	return value.map((item) => {
		const block = record(item);
		if (!block) return item;
		const style = block.style;
		if (typeof style !== 'string' || !headingStyle.test(style)) return item;
		return { ...block, style: 'normal' };
	});
}
