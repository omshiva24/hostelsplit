// HostelSplit — © 2026 P Om Shiva. All rights reserved.
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

function App() {
  return (
    <main>
      <h1>HostelSplit</h1>
      <p>Split trip expenses with friends. Coming soon.</p>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
