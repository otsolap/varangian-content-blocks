import type { PluginDescriptor } from 'emdash';

export function varangianContentBlocks(): PluginDescriptor {
	return {
		id: 'varangian-content-blocks',
		displayName: 'Varangian content blocks',
		description: 'Page block schema and renderers for Varangian EmDash sites.',
		version: '0.1.0',
		format: 'native',
		entrypoint: 'varangian-content-blocks/plugin',
	};
}
