import { test, expect, type Page } from '@playwright/test';

async function expectProfileMetadata(page: Page, expectedGroups: string[][]) {
	const metadataItems = page.locator('.hero-card__metadata-item');
	await expect(metadataItems).toHaveCount(expectedGroups.length);

	for (let itemIndex = 0; itemIndex < expectedGroups.length; itemIndex++) {
		const expectedParts = expectedGroups[itemIndex];
		const parts = metadataItems.nth(itemIndex).locator('dd > span:not(.hero-card__separator)');
		await expect(parts).toHaveCount(expectedParts.length);

		for (let partIndex = 0; partIndex < expectedParts.length; partIndex++) {
			await expect(parts.nth(partIndex)).toHaveText(expectedParts[partIndex]);
		}
	}

	const separators = page.locator('.hero-card__separator');
	await expect(separators).toHaveCount(1);
	await expect(separators.first()).toHaveText('·');
	await expect(separators.first()).toHaveAttribute('aria-hidden', 'true');
}

test.describe('Home page', () => {
	test('loads with correct professional title and metadata', async ({ page }) => {
		await page.goto('/');
		await expect(page).toHaveTitle(/David Sandoval.*Software Engineer/);
		await expect(page.locator('meta[name="description"]')).toHaveAttribute(
			'content',
			/Software Engineer/
		);
		await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
			'content',
			'David Sandoval | Software Engineer (.NET & Angular)'
		);
		await expect(page.locator('meta[property="og:description"]')).toHaveAttribute(
			'content',
			/David Sandoval.*Software Engineer \(\.NET & Angular\)/
		);
		await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /.+/);
		await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute(
			'content',
			'David Sandoval | Software Engineer (.NET & Angular)'
		);
	});

	test('renders the compact bento and featured projects sections', async ({ page }) => {
		await page.goto('/');
		await expect(page.locator('main')).toBeVisible();
		await expect(page.locator('[aria-labelledby="hero-heading"]')).toBeVisible();
		await expect(page.locator('[aria-labelledby="quick-access-heading"]')).toBeVisible();
		await expect(page.locator('[aria-labelledby="featured-projects-title"]')).toBeVisible();
		await expect(page.locator('[data-layout-section="actions"]')).toHaveCount(0);
	});

	test('uses a clear human-first heading hierarchy', async ({ page }) => {
		await page.goto('/');

		await expect(page.getByRole('heading', { level: 1, name: 'David Sandoval' })).toHaveCount(1);
		await expect(page.getByRole('heading', { level: 2, name: 'Quick access' })).toBeVisible();
		await expect(page.getByRole('heading', { level: 2, name: 'Featured projects' })).toBeVisible();
		await expect(page.getByRole('heading', { level: 2, name: 'About' })).toHaveCount(0);
		await expect(page.getByRole('heading', { level: 2, name: 'Work & contact' })).toHaveCount(0);
		await expect(page.locator('.work-route-card__title')).toHaveCount(0);
	});

	test('hero bento exposes clear positioning and quick access routes without duplication', async ({
		page,
	}) => {
		await page.setViewportSize({ width: 1280, height: 900 });
		await page.goto('/');

		await expect(page.getByRole('heading', { level: 1, name: 'David Sandoval' })).toBeVisible();
		await expect(page.getByText('Software Engineer (.NET & Angular)')).toBeVisible();
		await expect(page.locator('.hero-card__availability')).toHaveCount(0);
		await expect(page.locator('.hero-card__primary-action')).toHaveCount(0);
		await expectProfileMetadata(page, [['Piura, Peru', 'UTC-5'], ['Remote'], ['ES / EN']]);
		await expect(
			page.getByText(
				'Backend-oriented Software Engineer (.NET, SQL Server, MongoDB) with hands-on frontend experience (Angular, TypeScript).'
			)
		).toBeVisible();

		const portfolioLink = page.locator('.quick-access__primary[href="https://sandovaldavid.com"]');
		await expect(portfolioLink).toBeVisible();
		await expect(portfolioLink).toHaveText('View portfolio');
		await expect(portfolioLink).toHaveAttribute('target', '_blank');
		await expect(portfolioLink).toHaveAttribute('rel', /noopener/);
		await expect(portfolioLink).toHaveAttribute('data-conversion-event', 'portfolio_opened');
		await expect(portfolioLink).toHaveAttribute('data-conversion-position', 'hero');
		await expect(portfolioLink).toHaveAttribute('data-conversion-item', 'portfolio');

		const resumeLink = page.locator(
			'.quick-access__secondary[href="https://sandovaldavid.com/resume/david-sandoval-resume.pdf"]'
		);
		await expect(resumeLink).toBeVisible();
		await expect(resumeLink).toContainText('Download resume');
		await expect(resumeLink).toHaveAttribute('data-conversion-event', 'resume_downloaded');
		await expect(resumeLink).toHaveAttribute('data-conversion-position', 'primary-cta');

		const emailLink = page.locator(
			'.quick-access__secondary[href^="mailto:hello@sandovaldavid.com"]'
		);
		await expect(emailLink).toBeVisible();
		await expect(emailLink).toContainText('Send email');
		await expect(emailLink).toHaveAttribute(
			'href',
			'mailto:hello@sandovaldavid.com?subject=Software%20engineering%20inquiry'
		);
		await expect(emailLink).toHaveAttribute('data-conversion-event', 'contact_clicked');
		await expect(emailLink).toHaveAttribute('data-conversion-position', 'contact');

		await page.setViewportSize({ width: 390, height: 844 });
		await expect(portfolioLink).toBeVisible();
		await expect(resumeLink).toBeVisible();
		await expect(emailLink).toBeVisible();
	});

	test('keeps professional profiles focused on LinkedIn and GitHub', async ({ page }) => {
		await page.goto('/');

		const socialItems = page.locator('.social-grid__item');
		await expect(socialItems).toHaveCount(2);
		await expect(page.locator('.social-grid__item--wide')).toHaveCount(0);
		await expect(page.locator('.social-button[href="https://sandovaldavid.com"]')).toHaveCount(0);
		await expect(
			page.locator('.social-button[href="https://www.linkedin.com/in/jdsandovals"]')
		).toHaveCount(1);
		await expect(
			page.locator('.social-button[href="https://github.com/sandovaldavid"]')
		).toHaveCount(1);
		await expect(socialItems.filter({ hasText: 'LinkedIn' })).toHaveAttribute(
			'data-priority',
			'primary'
		);
		await expect(socialItems.filter({ hasText: 'GitHub' })).toHaveAttribute(
			'data-priority',
			'primary'
		);

		const externalLinks = page.locator('main a[target="_blank"]');
		const count = await externalLinks.count();
		expect(count).toBeGreaterThan(0);
		for (let index = 0; index < count; index++) {
			await expect(externalLinks.nth(index)).toHaveAttribute('rel', /noopener/);
		}
	});

	test('share, language and theme controls remain available in the page layout', async ({
		page,
	}) => {
		await page.goto('/');
		await expect(page.locator('[data-layout-section="global-controls"]')).toBeVisible();
		await expect(page.locator('#share-button')).toBeVisible();
		await expect(page.locator('.language-toggle')).toBeVisible();
		await expect(page.locator('#theme-toggle')).toBeVisible();
		const skipLink = page.locator('.skip-link');
		await expect(skipLink).toBeAttached();
		await expect(skipLink).toHaveAttribute('href', '#main-content');
	});

	test('footer back-to-top returns to the page controls above main content', async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await page.goto('/');

		const backToTop = page.locator('#site-footer .back-to-top');
		await expect(backToTop).toHaveAttribute('href', '#page-top');
		await backToTop.scrollIntoViewIfNeeded();
		await backToTop.click();

		await expect
			.poll(() =>
				page.evaluate(() => document.querySelector('#page-top')?.getBoundingClientRect().top)
			)
			.toBe(0);
		await expect(page.locator('#share-button')).toBeInViewport();
		await expect(page.locator('.language-toggle')).toBeInViewport();
		await expect(page.locator('#theme-toggle')).toBeInViewport();
	});

	test('all images have alt text', async ({ page }) => {
		await page.goto('/');
		const images = page.locator('img');
		const count = await images.count();
		for (let index = 0; index < count; index++) {
			expect(await images.nth(index).getAttribute('alt')).not.toBeNull();
		}
	});
});

test.describe('Spanish version (/es/)', () => {
	test('loads natural Spanish positioning and quick access routing', async ({ page }) => {
		await page.goto('/es/');
		await expect(page).toHaveTitle('David Sandoval | Software Engineer (.NET & Angular)');
		await expect(page.getByText('Software Engineer (.NET & Angular)')).toBeVisible();
		await expect(page.locator('.hero-card__availability')).toHaveCount(0);
		await expect(page.locator('.hero-card__primary-action')).toHaveCount(0);
		await expectProfileMetadata(page, [['Piura, Perú', 'UTC-5'], ['Remoto'], ['ES / EN']]);
		await expect(
			page.getByText(
				'Ingeniero de Software orientado a backend (.NET, SQL Server, MongoDB) con experiencia práctica en frontend (Angular, TypeScript).'
			)
		).toBeVisible();
		await expect(page.getByRole('heading', { level: 2, name: 'Acceso directo' })).toBeVisible();
		await expect(
			page.getByRole('heading', { level: 2, name: 'Proyectos destacados' })
		).toBeVisible();
		await expect(page.getByRole('heading', { level: 2, name: 'Sobre mí' })).toHaveCount(0);
		await expect(page.getByRole('heading', { level: 2, name: 'Trabajo y contacto' })).toHaveCount(
			0
		);

		const portfolioLink = page.locator('.quick-access__primary[href="https://sandovaldavid.com"]');
		await expect(portfolioLink).toHaveText('Ver portafolio');
		await expect(portfolioLink).toHaveAttribute('data-conversion-event', 'portfolio_opened');

		const resumeLink = page.locator(
			'.quick-access__secondary[href="https://sandovaldavid.com/resume/david-sandoval-resume-es.pdf"]'
		);
		await expect(resumeLink).toContainText('Descargar CV');
		await expect(resumeLink).toHaveAttribute('data-conversion-event', 'resume_downloaded');

		const emailLink = page.locator(
			'.quick-access__secondary[href^="mailto:hello@sandovaldavid.com"]'
		);
		await expect(emailLink).toContainText('Enviar correo');
		await expect(emailLink).toHaveAttribute(
			'href',
			'mailto:hello@sandovaldavid.com?subject=Consulta%20de%20ingenier%C3%ADa%20de%20software'
		);
	});

	test('uses localized semantics and hreflang', async ({ page }) => {
		await page.goto('/es/');
		await expect(page.locator('html')).toHaveAttribute('lang', 'es');
		await expect(page.locator('main')).toHaveAttribute(
			'aria-label',
			'Perfil profesional de David Sandoval'
		);

		await page.goto('/');
		await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toBeAttached();
		await expect(page.locator('link[rel="alternate"][hreflang="es"]')).toBeAttached();
	});
});
