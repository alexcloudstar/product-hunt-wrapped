import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { cache } from 'react';

import { getPublicProfile } from '@/lib/server/public-profile';
import PublicProfile from '@/components/PublicProfile';
import { selectPersona } from '@/lib/personas';
import { NOT_WRAPPED_TITLE } from '@/lib/styles/profile-ui';
import { getPublicProfilePath } from '@/lib/profile-view';
import { getPublicPageDescription, getPublicPageTitle } from '@/lib/share';
import { getPageMetadataWithOwnImages } from '@/lib/site-metadata';

type TPublicPageProps = {
  params: Promise<{ username: string }>;
};

const loadPublicProfile = cache(async (rawUsername: string) => {
  await connection();
  return getPublicProfile(rawUsername);
});

export async function generateMetadata({ params }: TPublicPageProps): Promise<Metadata> {
  const { username } = await params;
  const result = await loadPublicProfile(username);
  if (result.status === 'not_found') return { title: NOT_WRAPPED_TITLE };

  const { maker } = result;
  const [newestYear] = maker.years;
  return getPageMetadataWithOwnImages({
    title: getPublicPageTitle(maker.username),
    description: getPublicPageDescription(selectPersona(newestYear), newestYear.year),
    url: getPublicProfilePath(maker.username),
  });
}

const PublicPage = async ({ params }: TPublicPageProps) => {
  const { username } = await params;
  const result = await loadPublicProfile(username);
  if (result.status === 'not_found') notFound();

  return <PublicProfile maker={result.maker} />;
};

export default PublicPage;
