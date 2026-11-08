import { readFileSync } from 'node:fs';

const FIELDS = ['vlag', 'wapen', 'kaart', 'inwoners', 'oppervlakte', 'provincie', 'burgemeester'];

const data: Record<string, Record<string, unknown>> = JSON.parse(
	readFileSync(new URL('../src/lib/server/gemeenten.json', import.meta.url), 'utf8')
);

const names = Object.keys(data).sort((a, b) => a.localeCompare(b, 'nl'));
const missing = Object.fromEntries(FIELDS.map((field) => [field, [] as string[]]));
const width = Math.max(...names.map((n) => n.length)) + 2;

const header = 'Gemeente'.padEnd(width) + FIELDS.map((f) => f.padEnd(12)).join('  ');
console.log(header);
console.log('-'.repeat(header.length));

for (const name of names) {
	const cells = FIELDS.map((field) => {
		if (data[name][field]) return 'ja'.padEnd(12);
		missing[field].push(name);
		return 'ONTBREEKT'.padEnd(12);
	});
	console.log(name.padEnd(width) + cells.join('  '));
}

const unknownNeighbours = names.flatMap((name) =>
	((data[name].buren as string[] | undefined) ?? [])
		.filter((buur) => !(buur in data))
		.map((buur) => `${name} → ${buur}`)
);

console.log('\nSamenvatting:');
for (const field of FIELDS) console.log(`  ${field}: ${missing[field].length} ontbrekend`);
console.log(`  onbekende buurgemeenten: ${unknownNeighbours.length}`);
for (const line of unknownNeighbours) console.log(`    ${line}`);
