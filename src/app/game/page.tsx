import type { Metadata } from 'next';
import GameView from '@views/GameView';
import { generateRouteMetadata } from '@/utils/seo';

export async function generateMetadata(): Promise<Metadata> {
	return generateRouteMetadata({
		pageKey: 'game',
		pathname: '/game',
	});
}

export default function Page() {
	return <GameView />;
}
