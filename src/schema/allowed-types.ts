/** Block types allowed on the Terramek pages collection. */
export const pageBlockTypes = [
	'hero',
	'hero_carousel',
	'cards',
	'image_title',
	'markdown',
	'image_gallery',
	'accordion',
	'banner',
	'text_and_image',
	'partners',
	'text_and_video',
	'two_column_text',
	'content_type',
	'numbers',
] as const;

/** Block types allowed on the Terramek posts collection. */
export const postBlockTypes = [
	'markdown',
	'image',
	'text_and_image',
	'accordion',
	'video_embed',
	'quote',
	'sidestory',
] as const;
