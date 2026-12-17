#!/usr/bin/env node
// ============================================================================
// INTEGRAÇÃO OPCIONAL MESHY-DEV CLI / API (https://github.com/meshy-dev)
// Permite gerar/retexturizar assets .GLB via Meshy Text-to-3D quando
// MESHY_API_KEY estiver configurada no ambiente, salvando em public/models/.
// ============================================================================

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const modelsDir = path.resolve(__dirname, '..', 'public', 'models');

const MESHY_API_KEY = process.env.MESHY_API_KEY;
const promptArg = process.argv.slice(2).join(' ').trim();

if (!MESHY_API_KEY) {
  console.log(
    '[meshy-dev] MESHY_API_KEY não definida. Os 9 modelos CAD Forma + texturas PBR Meshy-style já estão compilados localmente em public/models/.'
  );
  console.log(
    '[meshy-dev] Para gerar um novo acessório via Meshy AI API/CLI, defina MESHY_API_KEY e execute: node scripts/meshy-cli-helper.mjs "marine racing carbon steering wheel"'
  );
  process.exit(0);
}

async function generateViaMeshy(prompt) {
  const createRes = await fetch('https://api.meshy.ai/openapi/v2/text-to-3d', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${MESHY_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      mode: 'preview',
      prompt: prompt || 'futuristic aluminum racing bass boat accessory, black and violet anodized',
      art_style: 'realistic',
      should_remesh: true,
    }),
  });

  if (!createRes.ok) {
    throw new Error(`Meshy API HTTP ${createRes.status}`);
  }
  const { result: taskId } = await createRes.json();
  console.log(`[meshy-dev] Task criada: ${taskId}. Aguardando conclusão...`);

  for (let attempt = 0; attempt < 60; attempt++) {
    await new Promise((r) => setTimeout(r, 5000));
    const pollRes = await fetch(`https://api.meshy.ai/openapi/v2/text-to-3d/${taskId}`, {
      headers: { Authorization: `Bearer ${MESHY_API_KEY}` },
    });
    const task = await pollRes.json();
    if (task.status === 'SUCCEEDED' && task.model_urls?.glb) {
      const glbRes = await fetch(task.model_urls.glb);
      const buf = Buffer.from(await glbRes.arrayBuffer());
      const outPath = path.join(modelsDir, `meshy-${taskId}.glb`);
      fs.writeFileSync(outPath, buf);
      console.log(`[meshy-dev] GLB salvo com sucesso em: ${outPath}`);
      return;
    }
    if (task.status === 'FAILED') {
      throw new Error(task.task_error?.message || 'Falha na tarefa Meshy');
    }
  }
}

generateViaMeshy(promptArg).catch((err) => {
  console.error('[meshy-dev] Erro:', err.message);
  process.exit(1);
});
