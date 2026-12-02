import type { Metadata } from 'next';
import PortfolioHome from '@views/PortfolioHome';
import { generateRouteMetadata } from '@/utils/seo';

export async function generateMetadata(): Promise<Metadata> {
	return generateRouteMetadata({
		pageKey: 'portfolio',
		pathname: '/portfolio',
	});
}

export default function Page() {
	return <PortfolioHome />;
}
