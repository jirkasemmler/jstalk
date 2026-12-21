import { LinkProvider, TimeProvider } from '@jstalk/ui';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './styles.css';

document.title = 'JSTalk control center';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <TimeProvider locale="en-GB" timeZone="Europe/Prague">
      <LinkProvider component={(props) => <a {...props} />}>
        <App />
      </LinkProvider>
    </TimeProvider>
  </StrictMode>,
);
