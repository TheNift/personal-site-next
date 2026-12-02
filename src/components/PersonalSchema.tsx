import { PERSONAL_SAME_AS_URLS } from '@/utils/seo';

const SITE_URL = 'https://jackkill.com';
const PERSON_ID = `${SITE_URL}/#person`;
const WEBSITE_ID = `${SITE_URL}/#website`;
const PROFILE_PAGE_ID = `${SITE_URL}/#profilepage`;

export default function PersonalSchema({ isPersonal }: { isPersonal: boolean }) {
	if (!isPersonal) return null;

	const structuredData = {
		'@context': 'https://schema.org',
		'@graph': [
			{
				'@type': 'WebSite',
				'@id': WEBSITE_ID,
				url: SITE_URL,
				name: 'Jack Kill',
				description:
					'Personal portfolio and engineering site of Jack Kill, a full-stack software engineer in Overland Park, Kansas.',
				inLanguage: ['en-US', 'vi-VN'],
				publisher: {
					'@id': PERSON_ID,
				},
			},
			{
				'@type': 'ProfilePage',
				'@id': PROFILE_PAGE_ID,
				url: SITE_URL,
				name: 'Jack Kill — Software Engineer',
				isPartOf: {
					'@id': WEBSITE_ID,
				},
				mainEntity: {
					'@id': PERSON_ID,
				},
			},
			{
				'@type': 'Person',
				'@id': PERSON_ID,
				name: 'Jack Kill',
				alternateName: 'TheNift',
				jobTitle: 'Software Engineer',
				url: SITE_URL,
				image: `${SITE_URL}/images/meta_image.webp`,
				description:
					'Full-stack software engineer in Overland Park, Kansas with a B.S. in Computer Science from the University of Kansas, specializing in React, TypeScript, Next.js, React Native, Go, Node.js, and Cloudflare Workers.',
				sameAs: [...PERSONAL_SAME_AS_URLS],
				address: {
					'@type': 'PostalAddress',
					addressLocality: 'Overland Park',
					addressRegion: 'KS',
					addressCountry: 'US',
				},
				worksFor: {
					'@type': 'Organization',
					name: 'Propaganda3',
					address: {
						'@type': 'PostalAddress',
						addressLocality: 'Overland Park',
						addressRegion: 'KS',
						addressCountry: 'US',
					},
				},
				hasOccupation: [
					{
						'@type': 'Role',
						hasOccupation: {
							'@type': 'Occupation',
							name: 'Software Engineer',
							occupationalCategory: '15-1252.00',
						},
						startDate: '2024-07-01',
					},
					{
						'@type': 'Role',
						hasOccupation: {
							'@type': 'Occupation',
							name: 'Technology Intern',
							occupationalCategory: '15-1299.09',
						},
						startDate: '2023-07-01',
						endDate: '2023-08-31',
					},
					{
						'@type': 'Role',
						hasOccupation: {
							'@type': 'Occupation',
							name: 'Software Engineer Intern',
							occupationalCategory: '15-1252.00',
						},
						startDate: '2022-07-01',
						endDate: '2024-01-31',
					},
					{
						'@type': 'Role',
						hasOccupation: {
							'@type': 'Occupation',
							name: 'SELF Fellow',
							occupationalCategory: '25-1199.00',
						},
						startDate: '2019-08-01',
						endDate: '2024-05-31',
					},
				],
				knowsLanguage: [
					{ '@type': 'Language', name: 'English', alternateName: 'Tiếng Anh' },
					{ '@type': 'Language', name: 'Vietnamese', alternateName: 'Tiếng Việt' },
				],
				knowsAbout: [
					{ '@type': 'Thing', name: 'Software Engineering' },
					{ '@type': 'Thing', name: 'Full-Stack Development' },
					{ '@type': 'Thing', name: 'Frontend Development' },
					{ '@type': 'Thing', name: 'Backend Development' },
					{ '@type': 'Thing', name: 'TypeScript' },
					{ '@type': 'Thing', name: 'JavaScript' },
					{ '@type': 'Thing', name: 'React' },
					{ '@type': 'Thing', name: 'Next.js' },
					{ '@type': 'Thing', name: 'React Native' },
					{ '@type': 'Thing', name: 'Go' },
					{ '@type': 'Thing', name: 'Node.js' },
					{ '@type': 'Thing', name: 'Python' },
					{ '@type': 'Thing', name: 'C++' },
					{ '@type': 'Thing', name: 'PHP' },
					{ '@type': 'Thing', name: 'PostgreSQL' },
					{ '@type': 'Thing', name: 'MongoDB' },
					{ '@type': 'Thing', name: 'Three.js' },
					{ '@type': 'Thing', name: 'Tailwind CSS' },
					{ '@type': 'Thing', name: 'Cloudflare Workers' },
					{ '@type': 'Thing', name: 'AWS' },
					{ '@type': 'Thing', name: 'Docker' },
					{ '@type': 'Thing', name: 'Shopify' },
					{ '@type': 'Thing', name: 'Godot Engine' },
					{ '@type': 'Thing', name: 'Rust' },
				],
				alumniOf: {
					'@type': 'CollegeOrUniversity',
					name: 'University of Kansas',
					sameAs: 'https://ku.edu',
				},
				hasCredential: {
					'@type': 'EducationalOccupationalCredential',
					credentialCategory: 'degree',
					educationalLevel: 'Bachelor of Science',
					about: 'Computer Science',
					recognizedBy: {
						'@type': 'CollegeOrUniversity',
						name: 'University of Kansas',
					},
				},
			},
		],
	};

	return (
		<script
			type='application/ld+json'
			dangerouslySetInnerHTML={{
				__html: JSON.stringify(structuredData),
			}}
		/>
	);
}
