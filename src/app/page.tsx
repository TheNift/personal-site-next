import type { Metadata } from 'next';
import Home from '@views/Home';
import { generateRouteMetadata } from '@/utils/seo';

export async function generateMetadata(): Promise<Metadata> {
	return generateRouteMetadata({
		pageKey: 'home',
		pathname: '/',
	});
}

export default function Page() {
	return <Home />;
}
