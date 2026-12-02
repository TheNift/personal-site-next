import { getIsPersonalServer } from '@/app/host-server';
import { english } from '@/data/strings';
import { PERSONAL_SAME_AS_URLS } from '@/utils/seo';

export async function GET(): Promise<Response> {
	const isPersonal = await getIsPersonalServer();
	if (!isPersonal) {
		return new Response('Not Found', { status: 404 });
	}

	const baseUrl = english.seo.url;
	const projectLines = Object.values(english.projects).map(
		(project) =>
			`- [${project.title}](${baseUrl}/portfolio/${project.slug}): ${project.description} ${project.body}`,
	);
	const experienceLines = english.experience.items.map(
		(item) =>
			`- **${item.role} at ${item.company}** (${item.date}, ${item.location}): ${item.lines[0]}`,
	);

	const content = [
		`# Jack Kill`,
		``,
		`> Full-stack software engineer based in Overland Park, Kansas (B.S. in Computer Science, University of Kansas). Builds high-performance web, mobile, and interactive 3D applications using React, TypeScript, Next.js, React Native, Go, Node.js, Three.js, and Cloudflare Workers.`,
		``,
		`## Core Pages`,
		``,
		`- [Home](${baseUrl}/): Interactive 3D portfolio room and overview of Jack Kill.`,
		`- [About](${baseUrl}/about): Background, education (University of Kansas), technical skills, design philosophy, languages (English, Vietnamese), and hobbies.`,
		`- [Experience](${baseUrl}/experience): Software engineering work history at Propaganda3, New York Presbyterian Hospital, and the KU SELF Engineering Fellowship.`,
		`- [Portfolio](${baseUrl}/portfolio): Selected engineering projects and interactive showcases.`,
		`- [Photography Gallery](${baseUrl}/gallery): Photography collection with EXIF camera details and locations.`,
		`- [Interactive Game](${baseUrl}/game): Browser-hosted Godot Engine multiplayer game.`,
		``,
		`## Projects`,
		``,
		...projectLines,
		``,
		`## Experience Summary`,
		``,
		...experienceLines,
		``,
		`## Technical Stack`,
		``,
		`- Skills: ${english.about.items.skills.content.join(', ')}`,
		`- Currently learning: ${english.about.items.currentlyLearning.content.join(', ')}`,
		`- Design philosophy: ${english.about.items.designPhilosophy.content.join('; ')}`,
		``,
		`## Official Profiles`,
		``,
		...PERSONAL_SAME_AS_URLS.map((url) => `- ${url}`),
		``,
	].join('\n');

	return new Response(content, {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Cache-Control': 'public, max-age=86400',
		},
	});
}
