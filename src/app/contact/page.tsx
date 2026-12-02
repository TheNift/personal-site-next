import type { Metadata } from 'next';
import Contact from '@views/Contact';
import { generateRouteMetadata } from '@/utils/seo';

export async function generateMetadata(): Promise<Metadata> {
	return generateRouteMetadata({
		pageKey: 'contact',
		pathname: '/contact',
		noIndex: true,
	});
}

export default function Page() {
	return <Contact />;
}
