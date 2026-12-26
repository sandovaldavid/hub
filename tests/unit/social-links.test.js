import { describe, expect, test } from 'bun:test';
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { getRequiredSocialLink, socialLinks } from '@data/social-links';

const repositoryRoot = join(dirname(fileURLToPath(import.meta.url)), '../..');

describe('social link configuration', () => {
	test('resolves a link by id regardless of array position', () => {
		const linkedin = getRequiredSocialLink('linkedin');

		expect(linkedin.id).toBe('linkedin');
		expect(linkedin.url).toContain('linkedin.com');
		expect(socialLinks.indexOf(linkedin)).toBeGreaterThanOrEqual(0);
	});

	test('throws a clear error when a required link is missing', () => {
		expect(() => getRequiredSocialLink('missing-link')).toThrow(
			'Required social link "missing-link" is not configured.'
		);
	});

	test('keeps the primary category focused on recruiter-relevant links', () => {
		const primary = socialLinks.filter(link => link.priority === 'primary');

		expect(primary.map(link => link.id)).toEqual(['website', 'linkedin', 'github']);
		expect(socialLinks.map(link => link.id)).toEqual(['website', 'linkedin', 'github']);
	});

	test('keeps profile labels aligned with their public profile slugs', () => {
		const link = getRequiredSocialLink('linkedin');
		const slug = new URL(link.url).pathname.split('/').filter(Boolean).at(-1);
		const normalizedSlug = slug?.startsWith('@') ? slug : `@${slug}`;

		expect(link.username).toBe(normalizedSlug);
	});

	test('excludes secondary non-recruiter social channels', () => {
		const secondary = socialLinks.filter(link => link.priority === 'secondary');

		expect(secondary).toEqual([]);
		for (const id of ['facebook', 'youtube', 'tiktok', 'instagram', 'twitter']) {
			expect(socialLinks.some(link => link.id === id)).toBe(false);
		}
	});

	test('defines analytics metadata for every link', () => {
		for (const link of socialLinks) {
			expect(link.analyticsId).toMatch(/^social_/);
		}
	});

	test('ensures every active social platform has a brand class and hover styles', async () => {
		const [gridSource, stylesSource] = await Promise.all([
			readFile(join(repositoryRoot, 'src/widgets/social-grid/ui/SocialGrid.astro'), 'utf8'),
			readFile(join(repositoryRoot, 'src/entities/social-link/ui/SocialButton.css'), 'utf8'),
		]);

		const activePlatforms = new Set(socialLinks.map(link => link.platform));
		for (const platform of activePlatforms) {
			expect(gridSource).toContain(`${platform}: { brand: 'social-button--`);
		}

		for (const platformClass of [
			'social-button--website',
			'social-button--linkedin',
			'social-button--github',
		]) {
			expect(stylesSource).toContain(`.${platformClass}`);
			expect(stylesSource).toContain(`.${platformClass}:hover`);
		}
	});
});
