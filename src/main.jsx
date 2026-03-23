import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// 전역 에러 핸들러 - 화면에 에러 표시
window.onerror = (message, source, lineno, colno, error) => {
  const errorDiv = document.createElement('div');
  errorDiv.style.cssText = 'position:fixed;top:0;left:0;right:0;background:#f44;color:#fff;padding:10px;z-index:9999;font-family:monospace;font-size:12px;';
  errorDiv.innerHTML = `<strong>❌ Error:</strong> ${message}<br><small>${source}:${lineno}</small>`;
  document.body.prepend(errorDiv);
  console.error('Global Error:', { message, source, lineno, colno, error });
};

window.onunhandledrejection = (event) => {
  const errorDiv = document.createElement('div');
  errorDiv.style.cssText = 'position:fixed;top:0;left:0;right:0;background:#f80;color:#fff;padding:10px;z-index:9999;font-family:monospace;font-size:12px;';
  errorDiv.innerHTML = `<strong>⚠️ Promise Error:</strong> ${event.reason}`;
  document.body.prepend(errorDiv);
  console.error('Unhandled Promise:', event.reason);
};

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
