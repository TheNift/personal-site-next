import type { Metadata } from 'next';
import Experience from '@views/Experience';
import { generateRouteMetadata } from '@/utils/seo';

export async function generateMetadata(): Promise<Metadata> {
	return generateRouteMetadata({
		pageKey: 'experience',
		pathname: '/experience',
	});
}

export default function Page() {
	return <Experience />;
}
