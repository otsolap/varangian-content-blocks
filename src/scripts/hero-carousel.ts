import type { Swiper as SwiperInstance } from 'swiper';

const SPEED = 600;
const FIRST_FADE_MS = 5000;
const START_LEAD_MS = 2500;
const MIN_FIRST_DELAY_MS = 800;

function hideIdleSlides(swiper: SwiperInstance) {
	for (const slide of swiper.slides) {
		const current = slide.classList.contains('swiper-slide-active');
		if (current) slide.removeAttribute('aria-hidden');
		else slide.setAttribute('aria-hidden', 'true');
	}
}

function revealPending(root: HTMLElement) {
	for (const template of root.querySelectorAll<HTMLTemplateElement>(
		'template[data-hero-pending]',
	)) {
		template.parentElement?.append(template.content);
		template.remove();
	}
}

function mountOne(
	root: HTMLElement,
	Swiper: typeof import('swiper').default,
	modules: Pick<typeof import('swiper/modules'), 'Autoplay' | 'EffectFade'>,
	firstDelay: number,
) {
	if (root.dataset.heroReady === 'true') return;

	root.dataset.heroReady = 'true';
	const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
	const swiper = new Swiper(root, {
		modules: [modules.Autoplay, modules.EffectFade],
		effect: 'fade',
		fadeEffect: { crossFade: true },
		loop: true,
		speed: motion.matches ? 0 : SPEED,
		slidesPerView: 1,
		allowTouchMove: false,
		simulateTouch: false,
		autoplay: {
			enabled: !motion.matches,
			delay: firstDelay,
			disableOnInteraction: false,
		},
	});

	const sync = () => {
		const reduce = motion.matches;
		swiper.params.speed = reduce ? 0 : SPEED;
		if (reduce) swiper.autoplay.stop();
		else if (!swiper.autoplay.running) swiper.autoplay.start();
		hideIdleSlides(swiper);
	};

	swiper.on('slideChange', () => {
		const autoplay = swiper.params.autoplay;
		if (typeof autoplay === 'object') autoplay.delay = FIRST_FADE_MS;
		hideIdleSlides(swiper);
	});
	motion.addEventListener('change', sync);
	sync();
}

function loadCarousels(roots: HTMLElement[], startedAt: number) {
	for (const root of roots) revealPending(root);

	void Promise.all([
		import('swiper'),
		import('swiper/modules'),
		import('swiper/css'),
	]).then(([swiper, modules]) => {
		const elapsed = performance.now() - startedAt;
		const firstDelay = Math.max(MIN_FIRST_DELAY_MS, FIRST_FADE_MS - elapsed);
		for (const root of roots) {
			mountOne(root, swiper.default, modules, firstDelay);
		}
	});
}

export function initHeroCarousels() {
	const roots = [
		...document.querySelectorAll<HTMLElement>('[data-hero-carousel]'),
	];
	if (roots.length === 0) return;

	const startedAt = performance.now();
	let started = false;
	const start = () => {
		if (started) return;
		started = true;
		loadCarousels(roots, startedAt);
	};

	const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
	if (motion.matches) {
		motion.addEventListener(
			'change',
			() => {
				if (!motion.matches) start();
			},
			{ once: true },
		);
		return;
	}

	// The first slide is already painted. Load Swiper after the page, in an idle gap.
	const arm = () => {
		const elapsed = performance.now() - startedAt;
		const wait = Math.max(0, FIRST_FADE_MS - START_LEAD_MS - elapsed);
		window.setTimeout(() => {
			if ('requestIdleCallback' in window) {
				window.requestIdleCallback(start, { timeout: START_LEAD_MS });
			} else {
				start();
			}
		}, wait);
	};

	if (document.readyState === 'complete') arm();
	else window.addEventListener('load', arm, { once: true });
}
