export function normalize(value: string): string {
	return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/\s+/g, ' ').trim();
}

export function suggest(
	names: string[],
	query: string,
	exclude: string[] = [],
	limit = 8
): string[] {
	const q = normalize(query);
	if (!q) return [];
	const skip = new Set(exclude.map(normalize));
	const starts: string[] = [];
	const contains: string[] = [];
	for (const name of names) {
		const n = normalize(name);
		if (skip.has(n)) continue;
		if (n.startsWith(q)) starts.push(name);
		else if (n.includes(q)) contains.push(name);
	}
	return [...starts, ...contains].slice(0, limit);
}

export function canonical(names: string[], value: string): string | null {
	const n = normalize(value);
	return names.find((name) => normalize(name) === n) ?? null;
}
