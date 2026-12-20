import { stubRoute } from '@/server/http/route';

export const dynamic = 'force-dynamic';

export const POST = stubRoute({ auth: 'session' });
