import type { Metadata } from 'next';
import About from '@views/About';
import { generateRouteMetadata } from '@/utils/seo';

export async function generateMetadata(): Promise<Metadata> {
	return generateRouteMetadata({
		pageKey: 'about',
		pathname: '/about',
	});
}

export default function Page() {
	return <About />;
}
