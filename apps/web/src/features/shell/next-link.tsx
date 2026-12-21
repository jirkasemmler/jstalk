'use client';

import type { LinkComponent } from '@jstalk/ui';
import Link from 'next/link';

/** Next's `Link`, wrapped so a Server Component can hand it to `LinkProvider` (a client context). */
export const NextLink: LinkComponent = ({ href, ...props }) => <Link href={href} {...props} />;
