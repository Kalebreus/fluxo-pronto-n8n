const trails = {
  marketing: {
    title: 'Monitoramento de avaliações de produtos',
    url: 'https://n8n.io/workflows/11632-automated-product-review-monitoring-with-sentiment-analysis-via-decodo-gemini-and-telegram/',
  },
  ia: {
    title: 'Primeiro agente de IA',
    url: 'https://n8n.io/workflows/6270-build-your-first-ai-agent/',
  },
  negocios: {
    title: 'Aprovação de pedidos antes da gravação',
    url: 'https://n8n.io/workflows/23969-queue-and-approve-ai-extracted-order-requests-with-openai-before-writing/',
  },
  engenharia: {
    title: 'Validação de entradas em um webhook JSON',
    url: 'https://n8n.io/workflows/23957-validate-and-time-video-shot-briefs-with-a-json-webhook/',
  },
};

export function recommend(input) {
  const area = input?.area;
  const objective = typeof input?.objective === 'string' ? input.objective.trim() : '';
  if (typeof area !== 'string' || !Object.hasOwn(trails, area)) {
    return { ok: false, error: 'Escolhe uma área válida.' };
  }
  if (objective.length < 10 || objective.length > 240) {
    return { ok: false, error: 'Escreve um objetivo com 10 a 240 caracteres.' };
  }
  return { ok: true, area, objective, ...trails[area] };
}
