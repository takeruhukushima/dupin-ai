import type { Action, Icon, Item, SearchContext } from 'dupin';

/** Dupin's limit for an item's `url` and an `open` action, in UTF-8 bytes. */
const MAX_URL_BYTES = 2048;
/** Dupin's limit for a `copy` action's text, in UTF-8 bytes. */
const MAX_COPY_BYTES = 64 * 1024;
const PREVIEW_CHARS = 60;

interface Service {
	id: string;
	name: string;
	icon: Icon;
	home: string;
	/** Builds a URL that pre-fills the prompt, for services that accept one. */
	promptUrl?: (prompt: string) => string;
}

const SERVICES: Service[] = [
	{
		id: 'chatgpt',
		name: 'ChatGPT',
		icon: 'sf:bubble.left.and.bubble.right',
		home: 'https://chatgpt.com/',
		promptUrl: (p) => `https://chatgpt.com/?q=${encodeURIComponent(p)}`,
	},
	{
		id: 'claude',
		name: 'Claude',
		icon: 'sf:sparkle',
		home: 'https://claude.ai/new',
		promptUrl: (p) => `https://claude.ai/new?q=${encodeURIComponent(p)}`,
	},
	{
		id: 'gemini',
		name: 'Gemini',
		icon: 'sf:sparkles',
		home: 'https://gemini.google.com/app',
	},
	{
		id: 'muse',
		name: 'Muse',
		icon: 'sf:wand.and.stars',
		home: 'https://muse.ai/',
	},
];

/** UTF-8 byte length, without relying on TextEncoder being present in the host. */
function utf8Bytes(s: string): number {
	let bytes = 0;
	for (const ch of s) {
		const cp = ch.codePointAt(0)!;
		bytes += cp < 0x80 ? 1 : cp < 0x800 ? 2 : cp < 0x10000 ? 3 : 4;
	}
	return bytes;
}

/** One-line, shortened prompt for a row title. */
function preview(prompt: string): string {
	const line = prompt.replace(/\s+/g, ' ').trim();
	const chars = Array.from(line);
	return chars.length > PREVIEW_CHARS ? `${chars.slice(0, PREVIEW_CHARS).join('')}…` : line;
}

function homeItem(s: Service): Item {
	return {
		id: s.id,
		title: s.name,
		subtitle: `Open ${s.name}`,
		icon: s.icon,
		url: s.home,
	};
}

function promptItem(s: Service, prompt: string): Item {
	const title = `Ask ${s.name}: ${preview(prompt)}`;
	const canCopy = utf8Bytes(prompt) <= MAX_COPY_BYTES;
	const openHome: Action = { title: `Open ${s.name}`, open: s.home };

	if (!canCopy) {
		return {
			id: s.id,
			title,
			subtitle: `Prompt is too long to copy (over 64 KiB) · Enter opens ${s.name}`,
			icon: s.icon,
			actions: [openHome],
		};
	}

	const copy: Action = { title: 'Copy Prompt', copy: prompt };
	const url = s.promptUrl?.(prompt);

	if (url !== undefined && utf8Bytes(url) <= MAX_URL_BYTES) {
		// Enter opens the pre-filled URL; Copy and plain Open stay in the action list.
		return {
			id: s.id,
			title,
			subtitle: `Open in ${s.name} with this prompt`,
			icon: s.icon,
			url,
			actions: [copy, openHome],
		};
	}

	// No pre-fill (Gemini, Muse) or the URL would exceed Dupin's limit. Enter must open the
	// site: a copy action hides the panel, so a copy-first Enter would leave nothing to open.
	const reason = url !== undefined ? 'Prompt too long for a link · ' : '';
	return {
		id: s.id,
		title,
		subtitle: `${reason}⌘Enter copies the prompt, then Enter opens ${s.name} · paste with ⌘V`,
		icon: s.icon,
		url: s.home,
		actions: [{ ...copy, alternate: true }],
	};
}

export function search(query: string, _ctx: SearchContext): Item[] {
	const prompt = query.trim();
	if (!prompt) return SERVICES.map(homeItem);
	return SERVICES.map((s) => promptItem(s, prompt));
}
