// Consumes the package the way an app does: by name, through its `exports`.
import '@jstalk/ui/styles.css';
import { Button, TimeProvider } from '@jstalk/ui';
import { createRoot } from 'react-dom/client';

createRoot(document.getElementById('root')!).render(
  <TimeProvider now="2026-12-20T10:00:00+01:00">
    <Button>Smoke</Button>
  </TimeProvider>,
);
