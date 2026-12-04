import type { Metadata } from 'next';

import NotFoundView from '@/components/NotFoundView';
import { NOT_FOUND_METADATA, NOT_FOUND_TITLE } from '@/lib/site-metadata';

export const metadata: Metadata = NOT_FOUND_METADATA;

const NotFound = () => <NotFoundView title={NOT_FOUND_TITLE} />;

export default NotFound;
