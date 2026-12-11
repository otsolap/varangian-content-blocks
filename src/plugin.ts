import { definePlugin } from 'emdash';

const id = 'varangian-content-blocks';
const version = '0.1.0';

export function createPlugin() {
	return definePlugin({
		id,
		version,
		displayName: 'Varangian content blocks',
		description: 'Page block schema and renderers for Varangian EmDash sites.',
	});
}
