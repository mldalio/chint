// <chint-tag-feature> · Figma: tag/feature (414:913). Ver README.md.
import { ChintElement } from '../../base/chint-element.js';
import css from './tag-feature.css?inline';

export class ChintTagFeature extends ChintElement {
  static styles = css;

  render() {
    const tag = document.createElement('span');
    tag.className = 'tag role-label-strong';
    tag.setAttribute('part', 'tag');
    tag.append(document.createElement('slot'));
    this.shadowRoot.append(tag);
  }
}

ChintTagFeature.define('chint-tag-feature');
