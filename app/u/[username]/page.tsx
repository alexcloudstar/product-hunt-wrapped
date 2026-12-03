import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { cache } from 'react';

import { getPublicProfile } from '@/app/actions/getPublicProfile';
import PublicProfile from '@/components/PublicProfile';
import { selectPersona } from '@/lib/personas';
import { NOT_WRAPPED_TITLE } from '@/lib/profile-ui';
import { getPublicProfilePath } from '@/lib/profile-view';
import { getPublicPageDescription, getPublicPageTitle } from '@/lib/share';

type TPublicPageProps = {
  params: Promise<{ username: string }>;
};

const LARGE_IMAGE_CARD = 'summary_large_image';

const loadPublicProfile = cache(async (rawUsername: string) => {
  await connection();
  return getPublicProfile(rawUsername);
});

export async function generateMetadata({
  params,
}: TPublicPageProps): Promise<Metadata> {
  const { username } = await params;
  const result = await loadPublicProfile(username);
  if (result.status === 'not_found') return { title: NOT_WRAPPED_TITLE };

  const { maker } = result;
  const [newestYear] = maker.years;
  const title = getPublicPageTitle(maker.username);
  const description = getPublicPageDescription(
    selectPersona(newestYear),
    newestYear.year
  );

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'website',
      url: getPublicProfilePath(maker.username),
    },
    twitter: { card: LARGE_IMAGE_CARD, title, description },
  };
}

const PublicPage = async ({ params }: TPublicPageProps) => {
  const { username } = await params;
  const result = await loadPublicProfile(username);
  if (result.status === 'not_found') notFound();

  return <PublicProfile maker={result.maker} />;
};

export default PublicPage;
