// <chint-pattern-circuit> · fondo decorativo: pistas de circuito con pulsos de luz lentos (exploración 2026-12-16).
// Sin nodo en Figma (TODO diseño). Se coloca detrás del contenido (position: absolute; inset: 0) y no recibe eventos.
// Atributos: `seed` (número, otra distribución de pistas), `density` (cantidad de pistas, 40 por defecto).
import { ChintElement } from '../../base/chint-element.js';
import css from './pattern-circuit.css?inline';

const W = 1440, H = 900, CELL = 48;
const DIRS = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]]; // 8 rumbos, de a 45°

export class ChintPatternCircuit extends ChintElement {
  static styles = css;
  static observedAttributes = ['seed', 'density'];

  render() {
    this.setAttribute('aria-hidden', 'true');
    this._svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    this._svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    this._svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    this.shadowRoot.append(this._svg);
  }

  update() {
    let s = (Number(this.getAttribute('seed')) || 11) % 2147483647 || 11;
    const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
    const n = Number(this.getAttribute('density')) || 40;
    let base = '';
    let nodes = '';
    let pulses = '';
    for (let t = 0; t < n; t++) {
      let x = Math.round(rnd() * (W / CELL)) * CELL;
      let y = Math.round(rnd() * (H / CELL)) * CELL;
      let dir = Math.floor(rnd() * 4) * 2; // arranca en rumbo recto
      let d = `M${x} ${y}`;
      const start = [x, y];
      for (let seg = 0; seg < 4 + Math.floor(rnd() * 4); seg++) {
        const len = 1 + Math.floor(rnd() * 3);
        x += DIRS[dir][0] * CELL * len;
        y += DIRS[dir][1] * CELL * len;
        d += `L${x} ${y}`;
        dir = (dir + (rnd() < 0.5 ? 1 : 7)) % 8; // gira 45° a un lado u otro
      }
      base += `<path class="trace" d="${d}"/>`;
      nodes += `<circle class="node" cx="${start[0]}" cy="${start[1]}" r="4"/><circle class="node" cx="${x}" cy="${y}" r="4"/>`;
      const dur = (14 + rnd() * 14).toFixed(1);
      const delay = (-rnd() * 20).toFixed(1);
      pulses += `<path class="pulse" pathLength="100" d="${d}" style="animation-duration:${dur}s;animation-delay:${delay}s"/>`;
    }
    this._svg.innerHTML = base + nodes + pulses;
  }
}

ChintPatternCircuit.define('chint-pattern-circuit');
