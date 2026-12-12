/* Clepsidra · peças comuns: horas, áreas e marcos do dia. */
export const min = t => { const [h, m] = String(t || '0:0').split(':').map(Number); return (h || 0) * 60 + (m || 0); };
export const hhmm = m => String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(Math.round(m % 60)).padStart(2, '0');
export const horaDe = iso => { const d = new Date(iso); return d.getHours() * 60 + d.getMinutes(); };
export const agoraMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };

/* áreas da vida, as mesmas do app original; cada bloco pode ter uma */
export const AREAS = [
  { id: 'gabinete', nome: 'Gabinete', cor: '#5b8fd6' },
  { id: 'tatica', nome: 'Tática', cor: '#d65b4a' },
  { id: 'oficina', nome: 'Oficina', cor: '#a06bd6' },
  { id: 'familia', nome: 'Família', cor: '#5fb06a' },
  { id: 'corpo', nome: 'Corpo', cor: '#e09a3a' },
];
export const corDaArea = id => AREAS.find(a => a.id === id)?.cor || '#c9a66b';

/* marcos do dia: as faixas do mar, com o nome de cada tema */
export const MARCOS = [
  { h: 6, nome: { acampamento: 'Alvorada', valhala: 'Despertar', egito: 'Nascer de Rá' }, nota: 'início do dia' },
  { h: 9, nome: { acampamento: 'Treinos', valhala: 'Treinos', egito: 'Treinos' }, nota: 'bloco pesado' },
  { h: 12, nome: { acampamento: 'Refeitório', valhala: 'Salão do banquete', egito: 'Terraço' }, nota: 'almoço' },
  { h: 15, nome: { acampamento: 'Arena', valhala: 'Arena', egito: 'Arena' }, nota: 'tarde' },
  { h: 18, nome: { acampamento: 'Jantar', valhala: 'Jantar', egito: 'Jantar' }, nota: 'jantar' },
  { h: 21, nome: { acampamento: 'Fogueira', valhala: 'Fogueira', egito: 'Braseiro' }, nota: 'recolher' },
];
