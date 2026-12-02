import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ProjectDetail from '@views/ProjectDetail';
import { getIsPersonalServer } from '@/app/host-server';
import { english } from '@/data/strings';
import { englishAnonymous } from '@/data/strings_anonymous';
import { generateRouteMetadata } from '@/utils/seo';

interface ProjectPageProps {
	params: Promise<{ pid: string }>;
}

interface ProjectEntry {
	title: string;
	slug: string;
	description: string;
	body: string;
	image?: string;
}

async function findProjectBySlug(pid: string): Promise<ProjectEntry | undefined> {
	const isPersonal = await getIsPersonalServer();
	const source = isPersonal ? english : englishAnonymous;
	const projects = Object.values(source.projects) as ProjectEntry[];
	return projects.find((project) => project.slug === pid);
}

export async function generateMetadata({
	params,
}: ProjectPageProps): Promise<Metadata> {
	const { pid } = await params;
	const project = await findProjectBySlug(pid);

	if (!project) {
		return generateRouteMetadata({
			pathname: `/portfolio/${pid}`,
			title: 'Project Not Found',
			noIndex: true,
		});
	}

	return generateRouteMetadata({
		pathname: `/portfolio/${project.slug}`,
		title: project.title,
		description: `${project.description} ${project.body}`,
		ogImage: project.image ? `/images/projects/${project.image}` : undefined,
	});
}

export default async function Page({ params }: ProjectPageProps) {
	const { pid } = await params;
	const project = await findProjectBySlug(pid);
	if (!project) {
		notFound();
	}
	return <ProjectDetail pid={pid} />;
}
