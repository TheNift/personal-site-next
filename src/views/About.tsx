'use client';

import Page from '@components/Page';
import { useLanguage } from '@contexts/LanguageContext';
import ScrambleText from '@components/ScrambleText';
import { AnimatePresence, motion } from 'motion/react';
import moment from 'moment';
import { useState, useEffect } from 'react';

function calculateWholeYears(isoDate: string): number {
	const [yearStr, monthStr, dayStr] = isoDate.split('-');
	const startYear = Number(yearStr);
	const startMonth = Number(monthStr);
	const startDay = Number(dayStr);
	if (!startYear || !startMonth || !startDay) {
		return Math.max(0, moment().diff(isoDate, 'years', false));
	}

	const now = new Date();
	let years = now.getUTCFullYear() - startYear;
	const currentMonth = now.getUTCMonth() + 1;
	const currentDay = now.getUTCDate();
	if (
		currentMonth < startMonth ||
		(currentMonth === startMonth && currentDay < startDay)
	) {
		years -= 1;
	}
	return Math.max(0, years);
}

function About() {
	const { strings } = useLanguage();
	return (
		<Page className='flex flex-col items-center justify-start p-4 w-full h-full relative'>
			<div className='w-full md:px-50 h-[60vh] flex flex-col items-center justify-start mask-[linear-gradient(to_bottom,black_calc(100%-96px),transparent_100%)] [-webkit-mask-image:linear-gradient(to_bottom,black_calc(100%-96px),transparent_100%)]'>
				<h1 className='text-[50px] sm:text-[75px] lg:text-[100px] mb-2 text-yorha font-doto font-extrabold'>
					<ScrambleText scramble={8} preventLayoutShift>
						{strings.about.title}
					</ScrambleText>
				</h1>
				<AboutCards />
			</div>
		</Page>
	);
}

function AboutCards() {
	const { strings } = useLanguage();
	return (
		<div className='grid grid-cols-1 lg:grid-cols-[repeat(2,fit-content(30rem))] justify-center content-start min-h-0 flex-1 overflow-y-auto overflow-x-hidden gap-y-7.5 lg:gap-x-5 items-stretch'>
			{Object.entries(strings.about.items).map(([key, section], index) => (
				<AnimatePresence mode='wait' key={key}>
					<AboutCard title={section.title} items={section.content} index={index} />
				</AnimatePresence>
			))}
			<hr className='h-12.5 bg-transparent text-transparent lg:col-span-2' />
		</div>
	);
}

function AboutCard({
	title,
	items,
	index,
}: {
	title: string;
	items: string[] | Record<string, string | { title: string; value: string }>;
	index: number;
}) {
	if (Array.isArray(items)) {
		return (
			<motion.div
				className='flex flex-col justify-start align-start text-yorha w-120 lg:w-auto max-w-full h-full'
				initial={{ opacity: 0 }}
				animate={{ opacity: 1 }}
				exit={{ opacity: 0 }}
				transition={{
					duration: 0.3,
					ease: 'easeInOut',
					delay: index * 0.1,
				}}
			>
				<h2 className='text-2xl font-bold font-jetbrains-mono'>
					<ScrambleText preventLayoutShift>{title}</ScrambleText>
				</h2>
				<ul className='list-disc list-inside mt-2'>
					{items.map((item: string) => (
						<li className='text-sm sm:text-md' key={item}>
							<ScrambleText
								speed={1}
								step={4}
								scramble={2}
								overdrive={true}
							>
								{item}
							</ScrambleText>
						</li>
					))}
				</ul>
			</motion.div>
		);
	}

	return (
		<motion.div
			className='flex flex-col justify-start align-start text-yorha w-120 lg:w-auto max-w-full h-full'
			initial={{ opacity: 0 }}
			animate={{ opacity: 1 }}
			exit={{ opacity: 0 }}
			transition={{
				duration: 0.3,
				ease: 'easeInOut',
				delay: index * 0.1,
			}}
		>
			<h2 className='text-2xl font-bold mb-2 font-jetbrains-mono'>
				<ScrambleText preventLayoutShift>{title}</ScrambleText>
			</h2>
			<ul className='list-disc list-inside'>
				{Object.entries(items).map(([key, entry]) => {
					const isTitleValue =
						typeof entry === 'object' &&
						entry !== null &&
						'title' in entry &&
						'value' in entry;
					const label = isTitleValue
						? (entry as { title: string; value: string }).title
						: key;
					const content = isTitleValue
						? (entry as { title: string; value: string }).value
						: (entry as string);
					return (
						<li className='text-sm' key={key}>
							<span className='font-bold'>
								<ScrambleText
									speed={1}
									step={4}
									scramble={2}
									overdrive={true}
								>
									{label}
								</ScrambleText>
								:
							</span>{' '}
							{key.toLowerCase() === 'age' ? (
								<AgeDisplay value={content} />
							) : key.toLowerCase() === 'years of experience' ? (
								<PreciseAgeDisplay value={content} />
							) : (
								<ScrambleText
									speed={1}
									step={4}
									scramble={2}
									overdrive={true}
								>
									{content}
								</ScrambleText>
							)}
						</li>
					);
				})}
			</ul>
		</motion.div>
	);
}

function AgeDisplay({ value }: { value: string }) {
	return <span suppressHydrationWarning>{calculateWholeYears(value)}</span>;
}

function PreciseAgeDisplay({ value }: { value: string }) {
	const [display, setDisplay] = useState<string>(
		() => `${calculateWholeYears(value)}+`,
	);

	useEffect(() => {
		const interval = setInterval(() => {
			setDisplay(moment().diff(value, 'years', true).toFixed(9));
		}, 30);
		return () => clearInterval(interval);
	}, [value]);

	return <span suppressHydrationWarning>{display}</span>;
}

export default About;
