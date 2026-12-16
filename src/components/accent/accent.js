// <chint-accent> · Figma: accent (421:2476). Ver README.md.
// Acento gráfico de marca: barra en gradient/brand-vertical que acompaña títulos y menús. Decorativo (aria-hidden).
// Menu=Default (6 × 24, size/accent-sm-*) o Menu=Menu2 (8 × 32, size/accent-*).
import { ChintElement } from '../../base/chint-element.js';
import css from './accent.css?inline';

export class ChintAccent extends ChintElement {
  static styles = css;
  static observedAttributes = ['menu'];

  render() {
    this.setAttribute('aria-hidden', 'true');
  }
}

ChintAccent.define('chint-accent');
