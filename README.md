# varangian-content-blocks

EmDash page blocks for Varangian sites. A site keeps its own pages, posts, and media.

Version 0.1.0 ships the block type schema, the native plugin entry, and Astro components for the drawn blocks.

A site without EmDash does not install this package. Those sites use the blocks in `varangian-theme`.

## Package

The npm package name is `varangian-content-blocks`. The source is [otsolap/varangian-content-blocks](https://github.com/otsolap/varangian-content-blocks).

The package is private. It is not on the npm registry. Install it from GitHub, with the theme:

```
npm install varangian-theme github:otsolap/varangian-content-blocks
```

The site also needs these peers:

| Package | Version |
| --- | --- |
| `astro` | `^7.3.0` |
| `emdash` | `^1.7.0` |
| `varangian-theme` | any current version |

`varangian-theme` supplies layout, image helpers, and blocks for sites that do not run EmDash. This package does not replace that theme.

Install `swiper` in the site when a page uses a hero carousel.

## Register the plugin

Add the plugin to `emdash()` in `astro.config.mjs`.

```js
import { varangianContentBlocks } from 'varangian-content-blocks';

emdash({
	plugins: [varangianContentBlocks()],
});
```

Bundle this package in Vite. The plugin entry is TypeScript.

```js
vite: {
	ssr: {
		noExternal: ['varangian-content-blocks'],
	},
},
```

The plugin id is `varangian-content-blocks`. It does not add blocks to the rich-text slash menu. Page sections stay on the collection `blocks` field.

## Add the block types

The plugin does not write block types into the database. Put the schema in the site seed before the first boot.

```js
import blockTypes from 'varangian-content-blocks/schema/block-types.json' with { type: 'json' };
```

`blockTypes` is the seed `blockTypes` array. Copy it into the site seed. A new database reads that seed once.

`pageBlockTypes` is the page list. `postBlockTypes` is the post list. Read both from the package. A site can use either list, or a shorter one, on a collection `blocks` field.

```js
import {
	pageBlockTypes,
	postBlockTypes,
} from 'varangian-content-blocks/schema/allowed-types';
```

The slugs and fields live in `schema/block-types.json`. Editor labels are in Finnish. The slugs stay in English. Those slugs are the stored `_type` values.

A live database does not change when the seed file changes. Apply later schema edits with the EmDash schema API. Add a field as optional. Do not rename a slug that already has saved content.

Some schema types have no component. `BlockList` skips a type it does not draw.

## Render

Render `BlockList` from the package. Import the package CSS after the theme CSS.

```astro
---
import BlockList from 'varangian-content-blocks/components/BlockList.astro';
---

<BlockList blocks={blocks} />
```

```css
@import 'varangian-content-blocks/styles/blocks.css';
```

Import the files in `src/styles/` one by one when site CSS must sit between them. The package does not ship video-frame CSS. Style the video frame in the site.

Pass `card`, `resolveCards`, `loadContentType`, and `videoGate` only when the site has that data.

```astro
<BlockList
	blocks={blocks}
	currentId={id}
	card={Card}
	resolveCards={resolveCards}
	loadContentType={loadContentType}
	videoGate={ConsentGate}
/>
```

`card` is the card component. `resolveCards` replaces stored cards with site data. `loadContentType` loads entries for a content-type block. `videoGate` wraps a video. Without those props, cards show the stored fields, a content-type block draws nothing, and a video has no gate.

## Rights

MIT © [Otso Lappalainen](https://varangianventure.com)
