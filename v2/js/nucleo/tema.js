/* Tema atual: acampamento (padrão), valhala ou egito. Fica em <html data-tema>. */
import { ler, gravar, ouvir } from './estado.js';

export const TEMAS = [
  { id: 'acampamento', nome: 'Acampamento Meio-Sangue' },
  { id: 'valhala', nome: 'Hotel Valhala' },
  { id: 'egito', nome: 'Casa do Brooklyn' },
];

export function atual() {
  const t = ler('preferencias.tema', 'acampamento');
  return TEMAS.some(x => x.id === t) ? t : 'acampamento';
}

export function aplicar() {
  document.documentElement.dataset.tema = atual();
  document.documentElement.dataset.composicao = composicao();
  document.documentElement.dataset.visual = visual();
}

export function trocar(id) { gravar('preferencias.tema', id); }

/* escolhe o valor do tema atual num objeto { acampamento, valhala, egito } */
export function porTema(mapa) { return mapa[atual()] ?? mapa.acampamento; }

/* chama fn sempre que o tema muda */
export function aoTrocar(fn) { return ouvir('preferencias.tema', () => { aplicar(); fn(atual()); }); }

export function composicao(){return ler('preferencias.composicao','barco')==='chale'?'chale':'barco';}
export function trocarComposicao(id){if(['chale','barco'].includes(id)){gravar('preferencias.composicao',id);aplicar();}}
export function aoCompor(fn){return ouvir('preferencias.composicao',()=>{aplicar();fn(composicao());});}

/* visual do fundo: 'papel' (pergaminho, o padrão), 'ceu' (a página inteira vira céu; em teste) ou 'cena' (pintura do tema em planos animados) */
export function visual(){const v=ler('preferencias.visual','papel');return ['ceu','cena'].includes(v)?v:'papel';}
export function trocarVisual(id){if(['papel','ceu','cena'].includes(id)){gravar('preferencias.visual',id);aplicar();}}
export function aoVisual(fn){return ouvir('preferencias.visual',()=>{aplicar();fn(visual());});}
