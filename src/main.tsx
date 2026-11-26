import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { App } from './app/App';
import { runner } from './engine/runner';

runner.attach(); // drives the virtual clock (Pause / Speed live in the Demo Controls bar)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
