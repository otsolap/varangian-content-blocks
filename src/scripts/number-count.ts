const MIN_MS = 700;
const MAX_MS = 1600;
const EDITOR = '[contenteditable="true"]';

function placesOf(text: string): number {
	const dot = text.indexOf('.');
	if (dot === -1) return 0;
	return text.length - dot - 1;
}

function durationFor(target: number): number {
	const magnitude = Math.abs(target);
	if (magnitude === 0) return 0;
	const scaled = 400 + Math.log10(magnitude + 1) * 500;
	return Math.min(MAX_MS, Math.max(MIN_MS, Math.round(scaled)));
}

function frameText(value: number, places: number): string {
	const rounded = places === 0 ? Math.round(value) : value;
	const shown = rounded.toFixed(places);
	if (Number(shown) === 0) return (0).toFixed(places);
	return shown;
}

function run(live: HTMLElement, motion: MediaQueryList): void {
	const target = Number(live.dataset.target);
	const endText = live.dataset.text;
	if (!Number.isFinite(target) || !endText) return;

	const duration = durationFor(target);
	if (duration === 0) {
		live.textContent = endText;
		return;
	}

	const places = placesOf(endText);
	const start = performance.now();
	let frame = 0;
	live.textContent = frameText(0, places);

	const stop = () => {
		cancelAnimationFrame(frame);
		motion.removeEventListener('change', onMotion);
		live.textContent = endText;
	};

	const onMotion = () => {
		if (motion.matches) return;
		stop();
	};

	motion.addEventListener('change', onMotion);

	const tick = (now: number) => {
		const progress = Math.min(1, (now - start) / duration);
		if (progress >= 1) {
			stop();
			return;
		}
		const eased = 1 - (1 - progress) ** 3;
		live.textContent = frameText(target * eased, places);
		frame = requestAnimationFrame(tick);
	};

	frame = requestAnimationFrame(tick);
}

export function startNumberCounts(): void {
	if (typeof document === 'undefined') return;

	const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
	const forced = window.matchMedia('(forced-colors: active)');
	if (!motion.matches || forced.matches) return;

	const observer = new IntersectionObserver(
		(entries) => {
			for (const entry of entries) {
				if (!entry.isIntersecting) continue;
				const count = entry.target;
				if (!(count instanceof HTMLElement)) continue;
				observer.unobserve(count);
				const live = count.querySelector('.numbers__count-live');
				if (!(live instanceof HTMLElement)) continue;
				if (live.closest(EDITOR)) continue;
				run(live, motion);
			}
		},
		{ threshold: 0.5 },
	);

	for (const count of document.querySelectorAll('.numbers__count')) {
		if (!(count instanceof HTMLElement)) continue;
		if (count.dataset.counted === 'true') continue;
		if (count.closest(EDITOR)) continue;
		count.dataset.counted = 'true';
		observer.observe(count);
	}
}
