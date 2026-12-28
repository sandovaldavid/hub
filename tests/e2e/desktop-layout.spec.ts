import { expect, test } from '@playwright/test';

const routes = ['/', '/es/'] as const;
const desktopViewports = [
	{ width: 1024, height: 768 },
	{ width: 1280, height: 900 },
	{ width: 1920, height: 1080 },
] as const;

for (const route of routes) {
	test.describe(`responsive layout for ${route}`, () => {
		test('keeps the desktop bento hierarchy balanced without horizontal overflow', async ({
			page,
		}) => {
			await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });

			for (const viewport of desktopViewports) {
				await page.setViewportSize(viewport);
				await page.goto(route);

				const overflow = await page.locator('html').evaluate(element => ({
					clientWidth: element.clientWidth,
					scrollWidth: element.scrollWidth,
				}));
				expect(
					overflow.scrollWidth,
					`${route} must not overflow horizontally at ${viewport.width}px`
				).toBeLessThanOrEqual(overflow.clientWidth);

				const profilePanel = page.locator('[data-layout-panel="profile"]');
				const quickAccessPanel = page.locator('[data-layout-panel="quick-access"]');
				const projectsSection = page.locator('[data-layout-section="projects"]');
				const [profileBox, quickAccessBox, projectsBox] = await Promise.all([
					profilePanel.boundingBox(),
					quickAccessPanel.boundingBox(),
					projectsSection.boundingBox(),
				]);
				expect(profileBox).not.toBeNull();
				expect(quickAccessBox).not.toBeNull();
				expect(projectsBox).not.toBeNull();
				expect(Math.abs((profileBox?.y ?? 0) - (quickAccessBox?.y ?? 0))).toBeLessThanOrEqual(2);
				expect(
					Math.abs((profileBox?.height ?? 0) - (quickAccessBox?.height ?? 0))
				).toBeLessThanOrEqual(2);

				const ratio =
					(profileBox?.width ?? 0) / ((profileBox?.width ?? 0) + (quickAccessBox?.width ?? 0));
				expect(Math.abs(ratio - 0.6)).toBeLessThanOrEqual(0.04);

				const [shareBox, themeBox] = await Promise.all([
					page.locator('#share-button').boundingBox(),
					page.locator('#theme-toggle').boundingBox(),
				]);
				expect(shareBox).not.toBeNull();
				expect(themeBox).not.toBeNull();
				expect(Math.abs((shareBox?.x ?? 0) - (profileBox?.x ?? 0))).toBeLessThanOrEqual(2);
				const themeRight = (themeBox?.x ?? 0) + (themeBox?.width ?? 0);
				const quickAccessRight = (quickAccessBox?.x ?? 0) + (quickAccessBox?.width ?? 0);
				expect(Math.abs(themeRight - quickAccessRight)).toBeLessThanOrEqual(2);
				expect((shareBox?.y ?? 0) + (shareBox?.height ?? 0)).toBeLessThanOrEqual(
					profileBox?.y ?? 0
				);

				const avatar = page.locator('.hero-card__avatar-wrapper .avatar-size-5xl');
				const avatarBox = await avatar.boundingBox();
				expect(avatarBox).not.toBeNull();
				expect(avatarBox?.width ?? 0).toBeGreaterThanOrEqual(200);
				expect(avatarBox?.height ?? 0).toBeGreaterThanOrEqual(200);

				await expect(page.locator('.hero-card__availability')).toHaveCount(0);
				await expect(page.locator('.hero-card__primary-action')).toHaveCount(0);
				await expect(page.locator('#quick-access-heading')).toBeVisible();
				await expect(page.locator('[data-layout-section="actions"]')).toHaveCount(0);

				const metadataItems = page.locator('.hero-card__metadata-item');
				await expect(metadataItems).toHaveCount(3);
				await expect(metadataItems.locator('dt').first()).toHaveClass(/sr-only/);
				await expect(page.locator('.hero-card__separator')).toHaveCount(1);

				const socialItems = page.locator('.social-grid__item');
				await expect(socialItems).toHaveCount(2);
				await expect(page.locator('.social-grid__item--wide')).toHaveCount(0);
				const socialRowCount = await socialItems.evaluateAll(elements => {
					const rows = elements.map(element => Math.round(element.getBoundingClientRect().top));
					return new Set(rows).size;
				});
				expect(socialRowCount).toBe(1);

				expect(projectsBox?.y ?? 0).toBeGreaterThan(
					Math.max(
						(profileBox?.y ?? 0) + (profileBox?.height ?? 0),
						(quickAccessBox?.y ?? 0) + (quickAccessBox?.height ?? 0)
					)
				);

				const primaryPortfolio = page.locator(
					'.quick-access__primary[data-conversion-item="portfolio"]'
				);
				await expect(primaryPortfolio).toHaveCount(1);
				await expect(primaryPortfolio).toHaveAttribute('data-conversion-position', 'hero');
				await expect(
					page.locator('.quick-access__secondary[data-conversion-item="resume"]')
				).toHaveCount(1);
				await expect(
					page.locator('.quick-access__secondary[data-conversion-item="email"]')
				).toHaveCount(1);

				const projectCards = page.locator('[data-project-card]');
				await expect(projectCards).toHaveCount(3);
				await expect(page.locator('.featured-project-section__subtitle')).toHaveCount(0);
				const projectRowCount = await projectCards.evaluateAll(elements => {
					const rows = elements.map(element => Math.round(element.getBoundingClientRect().top));
					return new Set(rows).size;
				});
				expect(projectRowCount).toBe(viewport.width >= 1280 ? 1 : 2);

				if (viewport.width >= 1280) {
					const cardMetrics = await projectCards.evaluateAll(cards =>
						cards.map(card => {
							const rect = card.getBoundingClientRect();
							const title = card.querySelector('.featured-project-card__title');
							const summary = card.querySelector('.featured-project-card__summary');
							const actions = card.querySelector('.featured-project-card__actions');
							const buttonHeights = Array.from(
								card.querySelectorAll('.featured-project-card__button')
							).map(button => Math.round(button.getBoundingClientRect().height));
							return {
								height: Math.round(rect.height),
								titleTop: Math.round(title?.getBoundingClientRect().top ?? 0),
								summaryTop: Math.round(summary?.getBoundingClientRect().top ?? 0),
								actionsTop: Math.round(actions?.getBoundingClientRect().top ?? 0),
								actionsBottom: Math.round(actions?.getBoundingClientRect().bottom ?? 0),
								buttonHeights,
							};
						})
					);

					expect(new Set(cardMetrics.map(item => item.height)).size).toBe(1);
					expect(
						Math.max(...cardMetrics.map(item => item.titleTop)) -
							Math.min(...cardMetrics.map(item => item.titleTop))
					).toBeLessThanOrEqual(2);
					expect(
						Math.max(...cardMetrics.map(item => item.summaryTop)) -
							Math.min(...cardMetrics.map(item => item.summaryTop))
					).toBeLessThanOrEqual(2);
					expect(
						Math.max(...cardMetrics.map(item => item.actionsTop)) -
							Math.min(...cardMetrics.map(item => item.actionsTop))
					).toBeLessThanOrEqual(2);
					expect(
						Math.max(...cardMetrics.map(item => item.actionsBottom)) -
							Math.min(...cardMetrics.map(item => item.actionsBottom))
					).toBeLessThanOrEqual(2);

					const allButtonHeights = cardMetrics.flatMap(item => item.buttonHeights);
					expect(Math.max(...allButtonHeights) - Math.min(...allButtonHeights)).toBeLessThanOrEqual(
						2
					);
				}

				const projectRadii = await projectCards.evaluateAll(elements =>
					elements.map(element => Number.parseFloat(getComputedStyle(element).borderTopLeftRadius))
				);
				expect(projectRadii.every(radius => radius >= 16)).toBe(true);
			}
		});

		test('keeps the iPhone 12 Pro layout compact and readable', async ({ page }) => {
			await page.emulateMedia({ reducedMotion: 'reduce' });
			await page.setViewportSize({ width: 390, height: 844 });
			await page.goto(route);

			const overflow = await page.locator('html').evaluate(element => ({
				clientWidth: element.clientWidth,
				scrollWidth: element.scrollWidth,
			}));
			expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth);

			const profilePanel = page.locator('[data-layout-panel="profile"]');
			const quickAccessPanel = page.locator('[data-layout-panel="quick-access"]');
			const projectsSection = page.locator('[data-layout-section="projects"]');
			const [profileBox, quickAccessBox, projectsBox] = await Promise.all([
				profilePanel.boundingBox(),
				quickAccessPanel.boundingBox(),
				projectsSection.boundingBox(),
			]);
			expect(profileBox).not.toBeNull();
			expect(quickAccessBox).not.toBeNull();
			expect(projectsBox).not.toBeNull();
			expect(quickAccessBox?.y ?? 0).toBeGreaterThan(
				(profileBox?.y ?? 0) + (profileBox?.height ?? 0)
			);
			expect(projectsBox?.y ?? 0).toBeGreaterThan(
				(quickAccessBox?.y ?? 0) + (quickAccessBox?.height ?? 0)
			);
			await expect(page.locator('.quick-access__primary')).toBeVisible();

			const metadataItems = page.locator('.hero-card__metadata-item');
			await expect(metadataItems).toHaveCount(3);

			const mobileSocialItems = page.locator('.social-grid__item');
			await expect(mobileSocialItems).toHaveCount(2);
			const mobileSocialRows = await mobileSocialItems.evaluateAll(elements => {
				const rows = elements.map(element => Math.round(element.getBoundingClientRect().top));
				return new Set(rows).size;
			});
			expect(mobileSocialRows).toBe(1);

			const projectCards = page.locator('[data-project-card]');
			await expect(projectCards).toHaveCount(3);
			await expect(page.locator('[data-project-evidence]')).toHaveCount(0);
			await expect(page.locator('.featured-project-card__index')).toHaveCount(0);

			const mobileProjectRows = await projectCards.evaluateAll(elements => {
				const rows = elements.map(element => Math.round(element.getBoundingClientRect().top));
				return new Set(rows).size;
			});
			expect(mobileProjectRows).toBe(3);

			const projectActionRows = await projectCards.evaluateAll(cards =>
				cards.map(card => {
					const actions = Array.from(
						card.querySelectorAll<HTMLElement>('.featured-project-card__actions > *')
					);
					const rows = actions.map(action => Math.round(action.getBoundingClientRect().top));
					return new Set(rows).size;
				})
			);
			expect(projectActionRows).toEqual([1, 1, 1]);
		});
	});
}
