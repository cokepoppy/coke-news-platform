import { config } from '../config.js';
import { createRun, getRun, replaceCandidates, updateRun } from '../db.js';
import type { AutomationRun } from '../types.js';
import { writeWechatArticle } from './article-writer.js';
import { selectTopCandidate } from './selector.js';
import { fetchHotCandidates } from './source-fetcher.js';
import { publishWechatDraft } from './wechat-publisher.js';
import { renderWechatHtml } from './wechat-renderer.js';

function buildMarkdownDocument(input: {
  title: string;
  summary: string;
  markdown: string;
  coverImageUrl: string;
  sourceName: string;
  sourceUrl: string;
}) {
  const body = input.markdown.trim();
  const normalizedBody = body.startsWith('# ') ? body : `# ${input.title}\n\n${body}`;

  return `---
title: ${input.title}
author: ${config.wechat.authorName}
description: ${input.summary}
coverImage: ${input.coverImageUrl}
---

![封面图](${input.coverImageUrl})

${normalizedBody}

## 原始来源

- 来源：${input.sourceName}
- 链接：${input.sourceUrl}
`;
}

async function executeRun(runId: number) {
  await updateRun(runId, {
    status: 'running',
    currentStep: 'fetching_sources',
    errorMessage: null,
  });

  const candidates = await fetchHotCandidates();
  await replaceCandidates(runId, candidates);

  await updateRun(runId, {
    currentStep: 'selecting_candidate',
  });

  const { candidate, reason } = await selectTopCandidate(candidates);
  await updateRun(runId, {
    selectedSource: candidate.sourceName,
    selectedTitle: candidate.title,
    selectedUrl: candidate.articleUrl,
    selectedReason: reason,
  });

  await updateRun(runId, {
    currentStep: 'writing_article',
  });

  const generated = await writeWechatArticle(candidate);
  const coverImageUrl = candidate.imageUrl || config.wechat.defaultCoverImageUrl;
  const markdownDocument = buildMarkdownDocument({
    title: generated.title,
    summary: generated.summary,
    markdown: generated.markdown,
    coverImageUrl,
    sourceName: candidate.sourceName,
    sourceUrl: candidate.articleUrl,
  });

  await updateRun(runId, {
    generatedTitle: generated.title,
    markdownContent: markdownDocument,
    coverImageUrl,
  });

  await updateRun(runId, {
    currentStep: 'rendering_wechat',
  });

  const rendered = await renderWechatHtml(runId, markdownDocument);
  await updateRun(runId, {
    htmlContent: rendered.fullHtml,
  });

  await updateRun(runId, {
    currentStep: 'publishing_wechat',
  });

  const published = await publishWechatDraft({
    title: generated.title,
    summary: generated.summary,
    htmlContent: rendered.htmlContent,
    coverImageUrl,
    sourceUrl: candidate.articleUrl,
    baseDir: rendered.runDir,
  });

  await updateRun(runId, {
    status: 'completed',
    wechatMediaId: published.mediaId,
    wechatThumbMediaId: published.thumbMediaId,
    finishedAt: new Date(),
  });
}

export async function startAutomationRun(): Promise<AutomationRun> {
  const runId = await createRun();

  void executeRun(runId).catch(async (error) => {
    await updateRun(runId, {
      status: 'failed',
      errorMessage: error instanceof Error ? error.message : String(error),
      finishedAt: new Date(),
    });
  });

  const run = await getRun(runId);
  if (!run) {
    throw new Error('创建任务后无法读取任务记录');
  }

  return run;
}
