import fs from 'node:fs/promises';
import path from 'node:path';
import { convertMarkdown } from '../lib/baoyu-markdown/main.js';
import { config } from '../config.js';

export async function renderWechatHtml(runId: number, markdown: string) {
  const runDir = path.join(config.runtimeDir, 'runs', String(runId));
  await fs.mkdir(runDir, { recursive: true });

  const markdownPath = path.join(runDir, 'article.md');
  await fs.writeFile(markdownPath, markdown, 'utf-8');

  const rendered = await convertMarkdown(markdownPath, {
    theme: config.wechat.theme,
    citeStatus: true,
    keepTitle: false,
  });

  const fullHtml = await fs.readFile(rendered.htmlPath, 'utf-8');
  const match = fullHtml.match(/<div id="output">([\s\S]*?)<\/div>\s*<\/body>/i);
  const htmlContent = match?.[1]?.trim() || fullHtml;

  return {
    runDir,
    htmlPath: rendered.htmlPath,
    fullHtml,
    htmlContent,
  };
}
