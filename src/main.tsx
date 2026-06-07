import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';

const existingRoot = document.getElementById('root');
const rootElement = existingRoot || document.createElement('div');
if (!existingRoot) {
  rootElement.id = 'root';
  document.body.appendChild(rootElement);
}

ReactDOM.createRoot(rootElement).render(<App />);

export function renderPage(Page: React.ComponentType) {
  const element = document.getElementById('root') || document.body.appendChild(document.createElement('div'));
  const root = ReactDOM.createRoot(element);
  root.render(<Page />);
}
