import { defineEnvVars } from '@sveltejs/kit/env';

const optional = (value: string | undefined) => value;

export const variables = defineEnvVars({
	SHUFFLE_SEED: {
		schema: optional,
		description: 'Secret seed for the daily order of stations. Changing it changes every answer.'
	}
});
