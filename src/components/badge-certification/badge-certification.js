// <chint-badge-certification> · Figma: badge/certification (860:313). Ver README.md.
// Slot «logo»: el <img> del logo oficial con alt (nombre de la norma). Slot por defecto: el texto.
import { ChintElement } from '../../base/chint-element.js';
import css from './badge-certification.css?inline';

export class ChintBadgeCertification extends ChintElement {
  static styles = css;

  render() {
    const badge = document.createElement('span');
    badge.className = 'badge';
    badge.setAttribute('part', 'badge');
    const logo = document.createElement('span');
    logo.className = 'logo';
    const logoSlot = document.createElement('slot');
    logoSlot.name = 'logo';
    logo.append(logoSlot);
    const label = document.createElement('span');
    label.className = 'label role-label-lg-strong';
    label.append(document.createElement('slot'));
    badge.append(logo, label);
    this.shadowRoot.append(badge);
    // Sin logo no queda el hueco.
    logoSlot.addEventListener('slotchange', () => { logo.hidden = !logoSlot.assignedElements().length; });
    logo.hidden = true;
  }
}

ChintBadgeCertification.define('chint-badge-certification');
