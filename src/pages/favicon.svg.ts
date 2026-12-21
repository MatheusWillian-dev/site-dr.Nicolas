// Favicon gerado no build a partir da paleta, para não repetir HEX fora de src/styles/.
// Desenho: o arco do selo do hero, em champanhe, sobre azul-petróleo (docs/DESIGN_SYSTEM.md §1).
import type { APIRoute } from "astro";
import { cores } from "../styles/cores";

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
<rect width="32" height="32" rx="7" fill="${cores.secundaria}"/>
<path d="M8 22a9 9 0 1 1 16 0" fill="none" stroke="${cores.destaque}" stroke-width="2.75" stroke-linecap="round"/>
</svg>
`;

export const GET: APIRoute = () => new Response(svg, { headers: { "Content-Type": "image/svg+xml" } });
