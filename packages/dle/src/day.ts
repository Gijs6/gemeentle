const DAY_MS = 86_400_000;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function utc(date: string): number {
	const [y, m, d] = date.split('-').map(Number);
	return Date.UTC(y, m - 1, d);
}

function iso(ms: number): string {
	return new Date(ms).toISOString().slice(0, 10);
}

export function isDate(value: string): boolean {
	return ISO_DATE.test(value) && iso(utc(value)) === value;
}

export function addDays(date: string, days: number): string {
	return iso(utc(date) + days * DAY_MS);
}

export function daysBetween(from: string, to: string): number {
	return Math.round((utc(to) - utc(from)) / DAY_MS);
}

export function dayNumber(epoch: string, date: string): number {
	return daysBetween(epoch, date) + 1;
}

function zonedParts(timezone: string, at: Date) {
	const parts = new Intl.DateTimeFormat('en-US', {
		timeZone: timezone,
		hourCycle: 'h23',
		year: 'numeric',
		month: '2-digit',
		day: '2-digit',
		hour: '2-digit',
		minute: '2-digit',
		second: '2-digit'
	}).formatToParts(at);
	const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
	return {
		year: get('year'),
		month: get('month'),
		day: get('day'),
		hour: get('hour'),
		minute: get('minute'),
		second: get('second')
	};
}

export function today(timezone: string, at: Date = new Date()): string {
	const p = zonedParts(timezone, at);
	return iso(Date.UTC(p.year, p.month - 1, p.day));
}

function offsetMs(timezone: string, at: number): number {
	const p = zonedParts(timezone, new Date(at));
	const wall = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
	return wall - Math.floor(at / 1000) * 1000;
}

export function nextDayStart(timezone: string, at: Date = new Date()): number {
	const wallMidnight = utc(addDays(today(timezone, at), 1));
	let instant = wallMidnight - offsetMs(timezone, at.getTime());
	instant = wallMidnight - offsetMs(timezone, instant);
	return instant;
}

export function formatDate(
	date: string,
	locale: string,
	options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' }
): string {
	return new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' }).format(utc(date));
}

export function weekday(date: string): number {
	return (new Date(utc(date)).getUTCDay() + 6) % 7;
}
