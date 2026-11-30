// Punto de entrada de dist/chint.js y dist/chint.css (lo que carga Webflow).
// tokens.css define las variables --chint-* en :root; los Shadow DOM las heredan.
import './styles/tokens.css';

window.Chint = window.Chint ?? {};

import './components/button/button.js';
import './components/button-icon/button-icon.js';
