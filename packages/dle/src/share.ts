import type { GameConfig } from './config.ts';
import type { Board } from './types.ts';

export function shareText(config: GameConfig, board: Board): string {
	const max = config.maxGuesses;
	const used = board.guesses.length;
	const squares =
		board.status === 'won'
			? '🟥'.repeat(used - 1) + '🟩' + '⬛'.repeat(max - used)
			: '🟥'.repeat(max);
	return `${config.name} #${board.number}\n${squares}\n${config.url}`;
}
