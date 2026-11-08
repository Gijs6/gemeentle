import { defineEnvVars } from '@sveltejs/kit/env';

const optional = (value: string | undefined) => value;

export const variables = defineEnvVars({
	SHUFFLE_SEED: {
		schema: optional,
		description: 'Secret seed for the daily order of gemeenten. Changing it changes every answer.'
	},
	IMAGE_CACHE_DIR: {
		schema: optional,
		description: 'Directory for cached flag, coat of arms and map images.'
	}
});
