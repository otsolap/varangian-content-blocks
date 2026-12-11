# varangian-content-blocks

EmDash page blocks for Varangian sites. A site keeps its own pages, posts, and media.

Version 0.1.0 ships the block type schema, the native plugin entry, and Astro components for the shared blocks.

A site without EmDash does not install this package. Those sites use the blocks in `varangian-theme`.

## Package

The npm package name is `varangian-content-blocks`. The source is [otsolap/varangian-content-blocks](https://github.com/otsolap/varangian-content-blocks).

```
npm install varangian-content-blocks
```

The site also needs these peers:

| Package | Version |
| --- | --- |
| `astro` | `^7.3.0` |
| `emdash` | `^1.7.0` |
| `varangian-theme` | any current version |

`varangian-theme` supplies layout, image helpers, and blocks for sites that do not run EmDash. This package does not replace that theme.

## Register the plugin

Add the plugin to `emdash()` in `astro.config.mjs`.

```js
import { varangianContentBlocks } from 'varangian-content-blocks';

emdash({
	plugins: [varangianContentBlocks()],
});
```

The plugin id is `varangian-content-blocks`. It does not add blocks to the rich-text slash menu. Page sections stay on the collection `blocks` field.

## Add the block types

The plugin does not write block types into the database. Put the schema in the site seed before the first boot.

```js
import blockTypes from 'varangian-content-blocks/schema/block-types.json' with { type: 'json' };
```

`blockTypes` is the seed `blockTypes` array. Copy it into the site seed. A new database reads that seed once.

`pageBlockTypes` is the page list. `postBlockTypes` is the post list. A site can use either list, or a shorter one, on a collection `blocks` field.

```js
import {
	pageBlockTypes,
	postBlockTypes,
} from 'varangian-content-blocks/schema/allowed-types';
```

A live database does not change when the seed file changes. Apply later schema edits with the EmDash schema API. Add a field as optional. Do not rename a slug that already has saved content.

Editor labels are in Finnish. The slugs stay in English. Those slugs are the stored `_type` values.

## Block types

The page list allows these types:

| Slug | Role |
| --- | --- |
| `hero` | Heading, text, one image, and buttons |
| `hero_carousel` | Heading, text, buttons, and several images |
| `cards` | A list of linked cards |
| `image_title` | A title on an image |
| `markdown` | A rich-text section |
| `image_gallery` | A title, text, buttons, and images |
| `accordion` | A list of open and closed items |
| `banner` | A title, text, image, and one button |
| `text_and_image` | Rich text beside an image |
| `partners` | A title, text, and logos |
| `text_and_video` | Rich text beside a video |
| `two_column_text` | Two rich-text columns |
| `content_type` | A titled list of pages or posts |
| `numbers` | A title and a row of figures |

The post list allows these types:

| Slug | Role |
| --- | --- |
| `markdown` | A rich-text section |
| `image` | One image and a caption |
| `text_and_image` | Rich text beside an image |
| `accordion` | A list of open and closed items |
| `video_embed` | A video URL |
| `quote` | A quotation |
| `sidestory` | A short rich-text aside |

The schema also defines `buttons`, `contact_form`, and `subscribe_form`. The page list and the post list do not include those three. Saved entries can still contain them.

## This version

- 21 block types, with the same slugs and fields as the source seed.
- A native EmDash plugin entry.
- Astro components for `accordion`, `banner`, `image`, `quote`, `image_gallery`, `image_title`, `markdown`, `numbers`, `partners`, `sidestory`, and `two_column_text`.
- `hero`, `cards`, `content_type`, `text_and_image`, `text_and_video`, and `video_embed` are still drawn by the site.
- No rich-text slash-menu blocks.
- No sample pages, menus, or media.

## Rights

MIT © [Otso Lappalainen](https://varangianventure.com)
