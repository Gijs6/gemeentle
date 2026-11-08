import type { Board, GuessOutcome } from '../types.ts';

async function post<T>(path: string, body: unknown, ok: number[] = []): Promise<T> {
	const response = await fetch(path, {
		method: 'POST',
		headers: { 'content-type': 'application/json' },
		body: JSON.stringify(body)
	});
	if (!response.ok && !ok.includes(response.status)) {
		throw new Error(`${path} failed with ${response.status}`);
	}
	return response.json();
}

export function sendGuess(board: Board, guess: string): Promise<GuessOutcome> {
	const guesses = board.guesses.map((g) => g.name);
	return post('/api/guess', { date: board.date, guesses, guess }, [409, 422]);
}

export async function setDevAnswer(answer: string | null): Promise<string | null> {
	const result = await post<{ answer: string | null }>('/api/dev', { answer });
	return result.answer;
}
