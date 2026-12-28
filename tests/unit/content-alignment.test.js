import { describe, expect, test } from 'bun:test';
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { getCtaButtons } from '@data/cta.ts';
import { profile } from '@data/profile.ts';
import { siteConfig } from '@data/site.config.ts';
import { getFeaturedProjects } from '@data/featured-projects.ts';

const repositoryRoot = join(dirname(fileURLToPath(import.meta.url)), '../..');
const readJson = async path => JSON.parse(await readFile(join(repositoryRoot, path), 'utf8'));

describe('Hub messaging alignment contract', () => {
	test('keeps David as the public identity instead of branding the Hub as a separate entity', () => {
		expect(profile.name).toBe(siteConfig.name);
		expect(siteConfig.name).toBe('David Sandoval');
		expect(siteConfig.shortName).toBe('David Sandoval');
	});

	test('keeps canonical positioning aligned while allowing market-specific EN and ES copy', async () => {
		const [english, spanish] = await Promise.all([
			readJson('src/shared/i18n/locales/en.json'),
			readJson('src/shared/i18n/locales/es.json'),
		]);

		expect(english.profile.tagline).toBe('Software Engineer (.NET & Angular)');
		expect(spanish.profile.tagline).toBe('Software Engineer (.NET & Angular)');
		expect(english.profile.tagline).not.toMatch(/full.?stack|\bjr\.?\b|junior/i);
		expect(spanish.profile.tagline).not.toMatch(/full.?stack|\bjr\.?\b|junior/i);

		expect(english.profile.bio).toBe(
			'Backend-oriented Software Engineer (.NET, SQL Server, MongoDB) with hands-on frontend experience (Angular, TypeScript).'
		);
		expect(spanish.profile.bio).toBe(
			'Ingeniero de Software orientado a backend (.NET, SQL Server, MongoDB) con experiencia práctica en frontend (Angular, TypeScript).'
		);
		expect(english.profile.bio).not.toMatch(/remote|utc-5/i);
		expect(spanish.profile.bio).not.toMatch(/remoto|utc-5/i);
		expect(english.profile.bio).not.toMatch(
			/reliable systems|structured problem solving|evidence-driven|complex problems|engineering excellence|debugging|validation/i
		);
		expect(spanish.profile.bio).not.toMatch(
			/sistemas confiables|resolución estructurada|evidencia|problemas complejos|excelencia.*ingeniería|depuración|validación/i
		);

		expect(english.profile).not.toHaveProperty('availability');
		expect(spanish.profile).not.toHaveProperty('availability');
		expect(english.profile).not.toHaveProperty('snapshotHeading');
		expect(spanish.profile).not.toHaveProperty('snapshotHeading');
		expect(english.profile).not.toHaveProperty('portfolioAction');
		expect(spanish.profile).not.toHaveProperty('portfolioAction');
		expect(english.contact.emailSubject).toBe('Software engineering inquiry');
		expect(spanish.contact.emailSubject).toBe('Consulta de ingeniería de software');
		expect(JSON.stringify(english)).not.toMatch(
			/open to work|available for hire|open to international roles|opportunities/i
		);
		expect(JSON.stringify(spanish)).not.toMatch(
			/open to work|available for hire|open to international roles|disponible para oportunidades|oportunidades/i
		);
		expect(english.profile.location).toBe('Piura, Peru · UTC-5');
		expect(spanish.profile.location).toBe('Piura, Perú · UTC-5');
		expect(english.profile.workMode).toBe('Remote');
		expect(spanish.profile.workMode).toBe('Remoto');
		expect(english.profile.languages).toBe('ES / EN');
		expect(spanish.profile.languages).toBe('ES / EN');
		expect(english.quickAccess.heading).toBe('Quick access');
		expect(spanish.quickAccess.heading).toBe('Acceso directo');
		expect(english.cta).not.toHaveProperty('heading');
		expect(spanish.cta).not.toHaveProperty('heading');
		expect(english.cta).not.toHaveProperty('description');
		expect(spanish.cta).not.toHaveProperty('description');
		expect(english.cta.portfolio.label).toBe('View portfolio');
		expect(spanish.cta.portfolio.label).toBe('Ver portafolio');
		expect(english.cta.resume.label).toBe('Download resume');
		expect(english.cta.resume.meta).toBe('PDF · EN');
		expect(spanish.cta.resume.label).toBe('Descargar CV');
		expect(spanish.cta.resume.meta).toBe('PDF · ES');
		expect(english.contact.buttonText).toBe('Send email');
		expect(spanish.contact.buttonText).toBe('Enviar correo');
		expect(english.projects).not.toHaveProperty('description');
		expect(spanish.projects).not.toHaveProperty('description');
		expect(english.projects.projectSite).toBe('Live site');
		expect(spanish.projects.projectSite).toBe('Ver sitio');
		expect(english.projects.openSource).toBe('Open source');
		expect(spanish.projects.openSource).toBe('Código abierto');
		expect(JSON.stringify(english)).not.toMatch(/résumé/i);
		expect(english.page.mainLabel).toBe('David Sandoval professional profile');
		expect(spanish.page.mainLabel).toBe('Perfil profesional de David Sandoval');
		expect(english.seo.ogImageAlt).toBe('David Sandoval | Software Engineer (.NET & Angular)');
		expect(spanish.seo.ogImageAlt).toBe('David Sandoval | Software Engineer (.NET & Angular)');

		const publicMessaging = JSON.stringify({
			english: {
				profile: english.profile,
				quickAccess: english.quickAccess,
				cta: english.cta,
				projects: english.projects,
				seo: english.seo,
				share: english.share,
			},
			spanish: {
				profile: spanish.profile,
				quickAccess: spanish.quickAccess,
				cta: spanish.cta,
				projects: spanish.projects,
				seo: spanish.seo,
				share: spanish.share,
			},
		});
		expect(publicMessaging).not.toMatch(
			/public engineering evidence|pending evidence|production unconfirmed|claim not verified|not visible to recruiter|evidencia técnica pública|evidencia pendiente|producción no confirmada|brand architecture|arquitectura de marca/i
		);
	});

	test('renders profile metadata separators as semantic HTML entities instead of CSS text content', async () => {
		const [heroCard, heroCardCss] = await Promise.all([
			readFile(join(repositoryRoot, 'src/widgets/hero-section/ui/HeroCard.astro'), 'utf8'),
			readFile(join(repositoryRoot, 'src/widgets/hero-section/ui/HeroCard.css'), 'utf8'),
		]);

		expect(heroCard).toContain('&middot;');
		expect(heroCard).toContain('aria-hidden="true"');
		expect(heroCardCss).not.toContain("content: '·'");
	});

	test('keeps quick access CTA routes focused on portfolio and resume', () => {
		for (const lang of ['en', 'es']) {
			const buttons = getCtaButtons(lang);
			expect(buttons.map(button => button.id)).toEqual(['portfolio', 'resume']);
			expect(buttons.find(button => button.id === 'portfolio')?.href).toBe(siteConfig.portfolioUrl);
			expect(buttons.find(button => button.id === 'resume')?.href).toBe(siteConfig.resume[lang]);
		}
	});

	test('keeps CTA route metadata separate from localized public copy', () => {
		for (const lang of ['en', 'es']) {
			for (const button of getCtaButtons(lang)) {
				expect(button).not.toHaveProperty('title');
				expect(button).not.toHaveProperty('description');
				expect(button).not.toHaveProperty('label');
				expect(button.id).toBeTruthy();
				expect(button.href).toBeTruthy();
				expect(button.conversionEvent).toBeTruthy();
			}
		}
	});

	test('keeps localized profile facts owned solely by the i18n catalog, not duplicated in profile.ts', () => {
		for (const field of ['displayName', 'location', 'timezone', 'languages']) {
			expect(profile).not.toHaveProperty(field);
		}
		expect(profile.logo).not.toHaveProperty('alt');
	});

	test('keeps the selected project set purposeful, compact and complementary', () => {
		const englishProjects = getFeaturedProjects('en');
		const spanishProjects = getFeaturedProjects('es');
		const expectedProjectIds = ['kioku', 'yukidoke', 'oci-arm-hunter'];

		expect(englishProjects.map(project => project.id)).toEqual(expectedProjectIds);
		expect(spanishProjects.map(project => project.id)).toEqual(expectedProjectIds);

		for (const project of [...englishProjects, ...spanishProjects]) {
			expect(project.summary.length).toBeGreaterThan(40);
			expect(project.summary.length).toBeLessThan(230);
			expect(project).not.toHaveProperty('problem');
			expect(project).not.toHaveProperty('contribution');
			expect(project).not.toHaveProperty('outcome');
			expect(project).not.toHaveProperty('technologies');
			expect(project).not.toHaveProperty('status');
		}
	});

	test('keeps recruiter-facing project copy about the projects instead of David positioning', () => {
		for (const lang of ['en', 'es']) {
			for (const project of getFeaturedProjects(lang)) {
				const publicCopy = `${project.title} ${project.summary}`;
				expect(publicCopy).not.toMatch(
					/production unconfirmed|pending evidence|real-stack release evidence|claim not verified|not visible to recruiter|producción no confirmada|evidencia pendiente|evidencia final real-stack|release-ready|production-ready|lista para release|lista para producción|demonstrates|showcases|highlights my ability|this project demonstrates|demuestra|demuestra mi capacidad/i
				);
			}
		}
	});

	test('keeps Kioku routing public and durable without lifecycle copy', () => {
		const englishKioku = getFeaturedProjects('en').find(project => project.id === 'kioku');
		const spanishKioku = getFeaturedProjects('es').find(project => project.id === 'kioku');

		expect(englishKioku?.summary).toMatch(/local-first.*\.NET MCP server.*AI-agent sessions/i);
		expect(spanishKioku?.summary).toMatch(/MCP.*local-first.*\.NET.*agentes de IA/i);
		expect(englishKioku?.projectUrl).toBe('https://kioku.sandovaldavid.com');
		expect(englishKioku?.githubUrl).toBe('https://github.com/sandovaldavid/kioku');
		expect(englishKioku?.projectAvailability).toBe('public');
		expect(englishKioku?.repositoryAvailability).toBe('public');
	});

	test('keeps Yukidoke private while routing readers to localized public case studies', () => {
		const englishYukidoke = getFeaturedProjects('en').find(project => project.id === 'yukidoke');
		const spanishYukidoke = getFeaturedProjects('es').find(project => project.id === 'yukidoke');

		expect(englishYukidoke?.title).toBe('Yukidoke · Household finance platform');
		expect(spanishYukidoke?.title).toBe('Yukidoke · Plataforma financiera para hogares');
		expect(englishYukidoke?.summary).toBe(
			'A private household finance app with a .NET backend and Angular frontend.'
		);
		expect(spanishYukidoke?.summary).toBe(
			'Una aplicación privada de finanzas para hogares con backend .NET y frontend Angular.'
		);
		expect(englishYukidoke?.summary).not.toMatch(
			/v1 complete|release-ready|production-ready|scalable|multi-user/i
		);
		expect(spanishYukidoke?.summary).not.toMatch(
			/v1 completa|lista para release|lista para producción|escalable|multiusuario/i
		);
		expect(englishYukidoke?.projectAvailability).toBe('unavailable');
		expect(spanishYukidoke?.projectAvailability).toBe('unavailable');
		expect(englishYukidoke?.repositoryAvailability).toBe('private');
		expect(spanishYukidoke?.repositoryAvailability).toBe('private');
		expect(englishYukidoke?.projectUrl).toBeUndefined();
		expect(englishYukidoke?.githubUrl).toBeUndefined();
		expect(englishYukidoke?.caseStudyUrl).toBe('https://sandovaldavid.com/projects/yukidoke');
		expect(spanishYukidoke?.caseStudyUrl).toBe('https://sandovaldavid.com/es/projects/yukidoke');
	});

	test('keeps OCI ARM Hunter bounded to its public automation', () => {
		const englishOci = getFeaturedProjects('en').find(project => project.id === 'oci-arm-hunter');
		const spanishOci = getFeaturedProjects('es').find(project => project.id === 'oci-arm-hunter');

		expect(englishOci?.title).toBe('OCI ARM Hunter · Oracle Cloud capacity automation');
		expect(spanishOci?.title).toBe('OCI ARM Hunter · Automatización de capacidad en Oracle Cloud');
		expect(englishOci?.summary).toBe(
			'A Bash and OCI CLI tool that retries ARM instance creation across Oracle Cloud Availability Domains.'
		);
		expect(spanishOci?.summary).toBe(
			'Una herramienta en Bash y OCI CLI que reintenta la creación de instancias ARM entre Availability Domains de Oracle Cloud.'
		);
		expect(englishOci?.summary).not.toMatch(
			/guaranteed capacity|guaranteed provisioning|SLA|fleet|adoption/i
		);
		expect(spanishOci?.summary).not.toMatch(
			/capacidad garantizada|aprovisionamiento garantizado|SLA|flota|adopción/i
		);
		expect(englishOci?.projectUrl).toBe('https://oci.sandovaldavid.com');
		expect(englishOci?.githubUrl).toBe('https://github.com/sandovaldavid/oci-arm-hunter');
		expect(englishOci?.projectAvailability).toBe('public');
		expect(englishOci?.repositoryAvailability).toBe('public');
	});
});
