import { describe, expect, test } from 'bun:test';
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const repositoryRoot = join(dirname(fileURLToPath(import.meta.url)), '../..');

describe('Navigation and i18n control contracts (#90, #91)', () => {
	test('ShareButton localizes action labels without injecting share copy', async () => {
		const shareContent = await readFile(
			join(repositoryRoot, 'src/features/share-button/ui/ShareButton.astro'),
			'utf8'
		);
		const themeContent = await readFile(
			join(repositoryRoot, 'src/features/theme-toggle/ui/ThemeToggle.astro'),
			'utf8'
		);

		expect(shareContent).toContain('useTranslations');
		expect(shareContent).toContain('data-share-label-webshare');
		expect(shareContent).toContain('data-share-label-clipboard');
		expect(shareContent).not.toContain('data-share-text');
		expect(shareContent).not.toContain("t('share.text')");
		expect(shareContent).toContain('await share()');
		expect(themeContent).toContain('useTranslations');
		expect(themeContent).toContain('data-label-light');
		expect(themeContent).toContain('data-label-dark');
	});

	test('LanguageToggle keeps accessible naming and visual tooltip text independent', async () => {
		const [component, styles] = await Promise.all([
			readFile(
				join(repositoryRoot, 'src/features/language-toggle/ui/LanguageToggle.astro'),
				'utf8'
			),
			readFile(join(repositoryRoot, 'src/features/language-toggle/ui/LanguageToggle.css'), 'utf8'),
		]);

		expect(component).toContain('useTranslations');
		expect(component).toContain("t('nav.switchLanguage')");
		expect(component).toContain('class="language-toggle__tooltip" aria-hidden="true"');
		expect(component).toContain('data-conversion-event="language_changed"');
		expect(component).toContain('data-conversion-position="navigation"');
		expect(component).toContain('targetLang.toUpperCase()');
		expect(component).not.toContain('aria-label={switchDescription}');
		expect(component).not.toContain('data-tooltip={switchDescription}');
		expect(styles).toContain('.language-toggle__tooltip');
		expect(styles).toContain('.language-toggle:hover .language-toggle__tooltip');
		expect(styles).toContain('.language-toggle:focus-visible .language-toggle__tooltip');
		expect(styles).not.toContain('content: attr(');
	});

	test('HeroCard stays focused on identity while QuickAccessPanel owns the primary CTA', async () => {
		const [heroAstro, heroCss, quickAccessAstro] = await Promise.all([
			readFile(join(repositoryRoot, 'src/widgets/hero-section/ui/HeroCard.astro'), 'utf8'),
			readFile(join(repositoryRoot, 'src/widgets/hero-section/ui/HeroCard.css'), 'utf8'),
			readFile(join(repositoryRoot, 'src/widgets/quick-access/ui/QuickAccessPanel.astro'), 'utf8'),
		]);

		expect(heroAstro).not.toContain('hero-card__primary-action');
		expect(heroCss).not.toContain('hero-card__primary-action');
		expect(heroAstro).not.toContain('hero-card__availability');
		expect(heroCss).not.toContain('hero-card__availability');
		expect(quickAccessAstro).toContain('quick-access__primary');
		expect(quickAccessAstro).toContain("t('cta.portfolio.label')");
	});
});
