'use client';

import Link from 'next/link';
import Page from '@components/Page';
import ScrambleText from '@components/ScrambleText';
import useGetProjects from '@utils/GetProjects';
import { useLanguage } from '@contexts/LanguageContext';

function PortfolioHome() {
	const { strings } = useLanguage();
	const projects = useGetProjects();

	return (
		<Page className='flex flex-col items-center justify-start p-4 pt-[120px] md:pt-[40px]'>
			<h1 className='text-[50px] leading-[50px] sm:text-[75px] sm:leading-[75px] lg:text-[100px] lg:leading-[100px] text-yorha font-doto tracking-tighter font-[800] mb-4'>
				<ScrambleText scramble={8} preventLayoutShift>
					{strings.portfolio.title}
				</ScrambleText>
			</h1>
			<p className='text-yorha/60 text-sm sm:text-md font-medium'>
				<ScrambleText scramble={10} preventLayoutShift>
					Click an object to see project info!
				</ScrambleText>
			</p>
			<nav aria-label='Portfolio projects' className='sr-only'>
				<ul>
					{projects.map((project) => (
						<li key={project.key || project.slug}>
							<Link href={`/portfolio/${project.slug}`}>{project.title}</Link>
						</li>
					))}
				</ul>
			</nav>
		</Page>
	);
}

export default PortfolioHome;
