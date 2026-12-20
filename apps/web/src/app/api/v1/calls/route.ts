import { corsPreflight } from '@/server/http/cors';
import { stubRoute } from '@/server/http/route';

export const dynamic = 'force-dynamic';

export const POST = stubRoute({ auth: 'sessionOrApiKey', cors: true });
export const OPTIONS = corsPreflight;
