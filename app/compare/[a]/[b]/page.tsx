import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { connection } from 'next/server';
import { cache } from 'react';

import { getComparison } from '@/app/actions/getComparison';
import CompareNotReady from '@/components/CompareNotReady';
import CompareView from '@/components/CompareView';
import {
  getCompareDescription,
  getComparePath,
  getCompareTitle,
  getNotReadyMetadata,
  getYearPair,
  selectCompareYear,
} from '@/lib/compare';
import { selectPersona } from '@/lib/personas';
import { NOT_WRAPPED_TITLE } from '@/lib/profile-ui';
import { getPublicProfilePath } from '@/lib/profile-view';
import { getPageMetadataWithOwnImages } from '@/lib/site-metadata';

type TComparePageProps = {
  params: Promise<{ a: string; b: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

const loadComparison = cache(async (rawLeft: string, rawRight: string) => {
  await connection();
  return getComparison(rawLeft, rawRight);
});

export async function generateMetadata({ params }: TComparePageProps): Promise<Metadata> {
  const { a, b } = await params;
  const result = await loadComparison(a, b);
  if (result.status === 'invalid' || result.status === 'same') {
    return { title: NOT_WRAPPED_TITLE };
  }
  if (result.status !== 'ready') return getNotReadyMetadata(result.usernames);

  const { usernames, makers, sharedYears } = result;
  const [newestYear] = sharedYears;
  const summaries = getYearPair(makers, newestYear);
  if (summaries === null) return getNotReadyMetadata(usernames);

  return getPageMetadataWithOwnImages({
    title: getCompareTitle(usernames),
    description: getCompareDescription(
      { left: selectPersona(summaries.left), right: selectPersona(summaries.right) },
      newestYear,
    ),
    url: getComparePath(usernames.left, usernames.right),
  });
}

const ComparePage = async ({ params, searchParams }: TComparePageProps) => {
  const { a, b } = await params;
  const result = await loadComparison(a, b);
  if (result.status === 'invalid') notFound();
  if (result.status === 'same') redirect(getPublicProfilePath(result.username));
  if (result.status !== 'ready') return <CompareNotReady state={result} />;

  const { year: requestedYear } = await searchParams;
  const year = selectCompareYear(result.sharedYears, requestedYear);
  const summaries = getYearPair(result.makers, year);
  if (summaries === null) notFound();

  return (
    <CompareView
      usernames={result.usernames}
      makers={result.makers}
      sharedYears={result.sharedYears}
      year={year}
      summaries={summaries}
    />
  );
};

export default ComparePage;
