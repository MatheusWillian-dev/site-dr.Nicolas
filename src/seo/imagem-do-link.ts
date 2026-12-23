// Imagem que aparece na prévia do link, por exemplo no WhatsApp. Quem gera o arquivo é `npm run imagem-do-link`, a
// partir da paleta, das fontes e dos dados do Dr. Se um deles mudar, gere de novo.
// PENDENTE — validação Dr. Nicolas: imagem. Ele aprova o nome, a profissão e o CRO (trecho H1 do documento 1); o dono
// aprova o visual, que é PROPOSTA da IA (docs/PENDENCIAS.md §2).
import { profissional } from "../data/profissional";

export const imagemDoLink = {
	caminho: "/imagem-do-link.png",
	largura: 1200,
	altura: 630,
	alt: `${profissional.nome}, ${profissional.profissao.toLowerCase()}, ${profissional.cro}`,
} as const;
