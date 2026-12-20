import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './globals.css';

/** Skeleton. The control center UI replaces it (2.3). */
function App() {
  return (
    <main className="p-8">
      <h1 className="text-2xl font-semibold">JSTalk control center</h1>
      <p>Plays the phone system. Coming in step 2.</p>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
