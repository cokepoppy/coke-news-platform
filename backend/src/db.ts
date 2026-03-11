import fs from 'node:fs/promises';
import path from 'node:path';
import mysql, { type Pool, type ResultSetHeader, type RowDataPacket } from 'mysql2/promise';
import { config } from './config.js';
import type { ArticleCandidate, AutomationRun, AutomationRunStatus, AutomationRunStep } from './types.js';

let pool: Pool | null = null;

interface RunRow extends RowDataPacket {
  id: number;
  status: AutomationRunStatus;
  current_step: AutomationRunStep | null;
  selected_source: string | null;
  selected_title: string | null;
  selected_url: string | null;
  selected_reason: string | null;
  generated_title: string | null;
  markdown_content: string | null;
  html_content: string | null;
  cover_image_url: string | null;
  wechat_media_id: string | null;
  wechat_thumb_media_id: string | null;
  error_message: string | null;
  created_at: Date | string;
  updated_at: Date | string;
  finished_at: Date | string | null;
}

interface CandidateRow extends RowDataPacket {
  id: number;
  source_name: string;
  title: string;
  article_url: string;
  published_at: Date | string | null;
  score: number | null;
  summary: string | null;
  content: string;
  image_url: string | null;
}

function getPool() {
  if (!pool) {
    pool = mysql.createPool({
      host: config.mysql.host,
      port: config.mysql.port,
      user: config.mysql.user,
      password: config.mysql.password,
      database: config.mysql.database,
      connectionLimit: 10,
      charset: 'utf8mb4',
    });
  }

  return pool;
}

function toIsoString(value: Date | string | null) {
  if (!value) return null;
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

function mapCandidate(row: CandidateRow): ArticleCandidate {
  return {
    id: row.id,
    sourceName: row.source_name,
    title: row.title,
    articleUrl: row.article_url,
    publishedAt: toIsoString(row.published_at),
    score: row.score,
    summary: row.summary,
    content: row.content,
    imageUrl: row.image_url,
  };
}

function mapRun(row: RunRow, candidates: CandidateRow[]): AutomationRun {
  return {
    id: row.id,
    status: row.status,
    currentStep: row.current_step,
    selectedSource: row.selected_source,
    selectedTitle: row.selected_title,
    selectedUrl: row.selected_url,
    selectedReason: row.selected_reason,
    generatedTitle: row.generated_title,
    markdownContent: row.markdown_content,
    htmlContent: row.html_content,
    coverImageUrl: row.cover_image_url,
    wechatMediaId: row.wechat_media_id,
    wechatThumbMediaId: row.wechat_thumb_media_id,
    errorMessage: row.error_message,
    createdAt: toIsoString(row.created_at)!,
    updatedAt: toIsoString(row.updated_at)!,
    finishedAt: toIsoString(row.finished_at),
    candidates: candidates.map(mapCandidate),
  };
}

export async function initDatabase() {
  await fs.mkdir(config.runtimeDir, { recursive: true });
  const db = getPool();
  await db.execute(`
    CREATE TABLE IF NOT EXISTS automation_runs (
      id BIGINT PRIMARY KEY AUTO_INCREMENT,
      status ENUM('queued', 'running', 'completed', 'failed') NOT NULL DEFAULT 'queued',
      current_step VARCHAR(64) NULL,
      selected_source VARCHAR(128) NULL,
      selected_title VARCHAR(512) NULL,
      selected_url TEXT NULL,
      selected_reason TEXT NULL,
      generated_title VARCHAR(512) NULL,
      markdown_content MEDIUMTEXT NULL,
      html_content MEDIUMTEXT NULL,
      cover_image_url TEXT NULL,
      wechat_media_id VARCHAR(255) NULL,
      wechat_thumb_media_id VARCHAR(255) NULL,
      error_message TEXT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      finished_at TIMESTAMP NULL DEFAULT NULL
    ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS automation_run_candidates (
      id BIGINT PRIMARY KEY AUTO_INCREMENT,
      run_id BIGINT NOT NULL,
      source_name VARCHAR(128) NOT NULL,
      title VARCHAR(512) NOT NULL,
      article_url TEXT NOT NULL,
      published_at DATETIME NULL,
      score DECIMAL(10, 2) NULL,
      summary TEXT NULL,
      content MEDIUMTEXT NOT NULL,
      image_url TEXT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT fk_run_candidates_run
        FOREIGN KEY (run_id) REFERENCES automation_runs(id)
        ON DELETE CASCADE
    ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci
  `);

  await fs.mkdir(path.join(config.runtimeDir, 'runs'), { recursive: true });
}

export async function createRun() {
  const db = getPool();
  const [result] = await db.execute<ResultSetHeader>(
    `INSERT INTO automation_runs (status) VALUES ('queued')`,
  );
  return Number(result.insertId);
}

export async function updateRun(
  runId: number,
  patch: Partial<{
    status: AutomationRunStatus;
    currentStep: AutomationRunStep | null;
    selectedSource: string | null;
    selectedTitle: string | null;
    selectedUrl: string | null;
    selectedReason: string | null;
    generatedTitle: string | null;
    markdownContent: string | null;
    htmlContent: string | null;
    coverImageUrl: string | null;
    wechatMediaId: string | null;
    wechatThumbMediaId: string | null;
    errorMessage: string | null;
    finishedAt: Date | null;
  }>,
) {
  const fields: string[] = [];
  const values: unknown[] = [];

  const entries: Array<[string, unknown]> = [
    ['status', patch.status],
    ['current_step', patch.currentStep],
    ['selected_source', patch.selectedSource],
    ['selected_title', patch.selectedTitle],
    ['selected_url', patch.selectedUrl],
    ['selected_reason', patch.selectedReason],
    ['generated_title', patch.generatedTitle],
    ['markdown_content', patch.markdownContent],
    ['html_content', patch.htmlContent],
    ['cover_image_url', patch.coverImageUrl],
    ['wechat_media_id', patch.wechatMediaId],
    ['wechat_thumb_media_id', patch.wechatThumbMediaId],
    ['error_message', patch.errorMessage],
    ['finished_at', patch.finishedAt ?? undefined],
  ];

  for (const [column, value] of entries) {
    if (value !== undefined) {
      fields.push(`${column} = ?`);
      values.push(value);
    }
  }

  if (fields.length === 0) {
    return;
  }

  values.push(runId);
  await getPool().execute(`UPDATE automation_runs SET ${fields.join(', ')} WHERE id = ?`, values as any[]);
}

export async function replaceCandidates(runId: number, candidates: ArticleCandidate[]) {
  const db = getPool();
  await db.execute(`DELETE FROM automation_run_candidates WHERE run_id = ?`, [runId]);

  if (candidates.length === 0) {
    return;
  }

  const sql = `
    INSERT INTO automation_run_candidates (
      run_id, source_name, title, article_url, published_at, score, summary, content, image_url
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  for (const candidate of candidates) {
    await db.execute(sql, [
      runId,
      candidate.sourceName,
      candidate.title,
      candidate.articleUrl,
      candidate.publishedAt ? new Date(candidate.publishedAt) : null,
      candidate.score,
      candidate.summary,
      candidate.content,
      candidate.imageUrl,
    ]);
  }
}

export async function getRun(runId: number) {
  const db = getPool();
  const [runRows] = await db.query<RunRow[]>(`SELECT * FROM automation_runs WHERE id = ? LIMIT 1`, [runId]);
  if (runRows.length === 0) {
    return null;
  }

  const [candidateRows] = await db.query<CandidateRow[]>(
    `SELECT * FROM automation_run_candidates WHERE run_id = ? ORDER BY score DESC, id ASC`,
    [runId],
  );

  return mapRun(runRows[0]!, candidateRows);
}

export async function getLatestRun() {
  const db = getPool();
  const [runRows] = await db.query<RunRow[]>(`SELECT * FROM automation_runs ORDER BY id DESC LIMIT 1`);
  if (runRows.length === 0) {
    return null;
  }

  const runId = runRows[0]!.id;
  const [candidateRows] = await db.query<CandidateRow[]>(
    `SELECT * FROM automation_run_candidates WHERE run_id = ? ORDER BY score DESC, id ASC`,
    [runId],
  );

  return mapRun(runRows[0]!, candidateRows);
}
