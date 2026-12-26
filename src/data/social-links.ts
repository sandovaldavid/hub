import type { SocialLink } from '@entities/social-link/model/types';
import { siteConfig } from './site.config';

const h = siteConfig.handle;

export const socialLinks: SocialLink[] = [
	{
		id: 'website',
		platform: 'website',
		label: 'Portfolio',
		url: siteConfig.portfolioUrl,
		username: `${h}.com`,
		priority: 'primary',
		analyticsId: 'social_portfolio_opened',
		conversionEvent: 'portfolio_opened',
	},
	{
		id: 'linkedin',
		platform: 'linkedin',
		label: 'LinkedIn',
		url: siteConfig.socialUrls.linkedin,
		username: siteConfig.socialUsernames.linkedin,
		priority: 'primary',
		analyticsId: 'social_linkedin_opened',
		conversionEvent: 'linkedin_opened',
	},
	{
		id: 'github',
		platform: 'github',
		label: 'GitHub',
		url: siteConfig.githubUrl,
		username: `@${h}`,
		priority: 'primary',
		analyticsId: 'social_github_opened',
		conversionEvent: 'github_opened',
	},
];

export const getRequiredSocialLink = (id: SocialLink['id']): SocialLink => {
	const link = socialLinks.find(item => item.id === id);
	if (!link) throw new Error(`Required social link "${id}" is not configured.`);
	return link;
};
