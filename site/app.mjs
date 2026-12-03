import { recommend } from './trilhas.mjs';

const form = document.querySelector('#form');
const live = document.querySelector('#live');
const status = document.querySelector('#status');
const answer = document.querySelector('#answer');
const submit = form.querySelector('button');

fetch('./api/status.json').then(async (response) => {
  if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) return;
  const config = await response.json();
  if (!config.live) return;
  live.disabled = false;
  live.checked = true;
  document.querySelector('#mode-hint').textContent =
    'Com a opção marcada, o formulário envia a solicitação ao webhook do n8n.';
}).catch(() => {});


form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const input = Object.fromEntries(new FormData(form));
  const executingLive = live.checked;
  answer.hidden = true;
  submit.disabled = true;
  status.textContent = 'Processando…';
  try {
    let result;
    if (executingLive) {
      const response = await fetch('./api/trilhas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
        signal: AbortSignal.timeout(12000),
      });
      if (!response.headers.get('content-type')?.includes('application/json')) {
        throw new Error('O modo real requer o servidor do projeto e um workflow publicado.');
      }
      result = await response.json();
      if (!response.ok) throw new Error(result.error ?? 'O webhook rejeitou a solicitação.');
    } else {
      result = recommend(input);
    }
    if (!result.ok) throw new Error(result.error ?? 'Resposta inválida.');
    document.querySelector('#title').textContent = result.title;
    document.querySelector('#received').textContent = result.objective;
    document.querySelector('#template').href = result.url;
    document.querySelector('#json').textContent = JSON.stringify(result, null, 2);
    answer.hidden = false;
    status.textContent = executingLive ? 'Resposta real do n8n.' : 'Resposta simulada no navegador.';
  } catch (error) {
    status.textContent = error.message;
  } finally {
    submit.disabled = false;
  }
});
