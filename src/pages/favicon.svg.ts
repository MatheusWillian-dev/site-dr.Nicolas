// Favicon gerado no build a partir da paleta, para não repetir HEX fora de src/styles/.
// Desenho (decisão 22): monograma "N" em Fraunces 500, champanhe sobre quadrado azul-petróleo.
// O N é o contorno do glifo da Fraunces 500 (licença OFL-1.1), convertido em vetor porque o favicon não
// carrega fonte: corpo 22 num quadro de 32, linha de base em 23,2 e centrado pela largura do glifo.
import type { APIRoute } from "astro";
import { cores } from "../styles/cores";

const N_FRAUNCES =
	"M13.41 22.75Q13.41 22.95 13.26 23.07Q13.11 23.2 12.8 23.2L9.09 23.2Q8.78 23.2 8.62 23.07Q8.47 22.95 8.47 22.75Q8.47 22.41 8.92 22.24L9.5 22.08Q10.01 21.9 10.19 21.69Q10.37 21.47 10.37 20.99L10.37 11.1Q10.37 10.76 10.29 10.54Q10.2 10.32 9.87 9.92L8.92 8.76Q8.76 8.54 8.7 8.42Q8.64 8.31 8.64 8.19Q8.64 8 8.77 7.9Q8.91 7.8 9.13 7.8L11.34 7.8Q11.64 7.8 11.84 7.9Q12.05 8.01 12.27 8.31L20.68 19.32L20.68 10.01Q20.68 9.54 20.52 9.32Q20.35 9.1 19.81 8.92L19.23 8.76Q18.78 8.57 18.78 8.25Q18.78 8.04 18.93 7.92Q19.09 7.8 19.38 7.8L23.1 7.8Q23.41 7.8 23.56 7.92Q23.72 8.04 23.72 8.25Q23.72 8.58 23.27 8.76L22.68 8.92Q22.18 9.09 21.99 9.3Q21.81 9.52 21.81 10.01L21.81 20.27Q21.81 20.6 21.88 20.84Q21.95 21.07 22.1 21.27L22.77 22.16Q22.96 22.4 23.01 22.52Q23.06 22.65 23.06 22.78Q23.06 22.97 22.92 23.08Q22.78 23.2 22.53 23.2L19.94 23.2Q19.47 23.2 19.47 22.81Q19.47 22.64 19.4 22.49Q19.34 22.34 19.03 21.93L11.51 12.05L11.51 20.99Q11.51 21.46 11.68 21.68Q11.85 21.89 12.38 22.08L12.96 22.24Q13.41 22.42 13.41 22.75Z";

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
<rect width="32" height="32" rx="7" fill="${cores.secundaria}"/>
<path d="${N_FRAUNCES}" fill="${cores.destaque}"/>
</svg>
`;

export const GET: APIRoute = () => new Response(svg, { headers: { "Content-Type": "image/svg+xml" } });
