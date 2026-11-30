// Punto de entrada de dist/chint.js y dist/chint.css (lo que carga Webflow).
// tokens.css define las variables --chint-* en :root; los Shadow DOM las heredan.
import './styles/tokens.css';

window.Chint = window.Chint ?? {};

import './components/button/button.js';
import './components/button-icon/button-icon.js';
import './components/tag-feature/tag-feature.js';
import './components/text-eyebrow/text-eyebrow.js';
import './components/badge-certification/badge-certification.js';
import './components/control-checkbox/control-checkbox.js';
import './components/control-radio/control-radio.js';
import './components/chip-filter/chip-filter.js';
import './components/carousel-dot/carousel-dot.js';
import './components/carousel-arrow/carousel-arrow.js';
import './components/pagination-item/pagination-item.js';
import './components/tab/tab.js';
import './components/tab-list/tab-list.js';
import './components/tooltip/tooltip.js';
import './components/filter-option/filter-option.js';
import './components/filter-group-header/filter-group-header.js';
import './components/filter-group/filter-group.js';
import './components/filter-panel-header/filter-panel-header.js';
import './components/filter-panel/filter-panel.js';
import './components/filter-drawer/filter-drawer.js';
import './components/dropdown-option/dropdown-option.js';
import './components/dropdown-menu/dropdown-menu.js';
import './components/field-dropdown/field-dropdown.js';
import './components/variant-option/variant-option.js';
import './components/variant-selector/variant-selector.js';
import './components/variant-table-row/variant-table-row.js';
import './components/control-view-switcher/control-view-switcher.js';
import './components/product-spec-row/product-spec-row.js';
import './components/product-table-header/product-table-header.js';
import './components/product-spec-group/product-spec-group.js';
import './components/product-related-row/product-related-row.js';
import './components/product-see-more/product-see-more.js';
import './components/product-group-header/product-group-header.js';
import './components/product-compatibility-link/product-compatibility-link.js';
import './components/list-check-item/list-check-item.js';
import './components/stat-item/stat-item.js';
import './components/section-heading/section-heading.js';
import './components/faq-item/faq-item.js';
import './components/document-row/document-row.js';
import './components/logo/logo.js';
import './components/menu-primary/menu-primary.js';
import './components/menu-family/menu-family.js';
import './components/card-family/card-family.js';
