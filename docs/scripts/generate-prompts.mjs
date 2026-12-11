#!/usr/bin/env node

// Copyright (c) 2026, Choreo Labs LLC. (https://choreolabs.com).
//
// Choreo Labs licenses this file to you under the Apache License,
// Version 2.0 (the "License"); you may not use this file except
// in compliance with the License.
// You may obtain a copy of the License at
//
// http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing,
// software distributed under the License is distributed on an
// "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
// KIND, either express or implied. See the License for the
// specific language governing permissions and limitations
// under the License.

import {existsSync, mkdirSync, readdirSync, copyFileSync} from 'fs';
import {join, dirname, relative, sep} from 'path';
import {fileURLToPath} from 'url';
import {createLogger} from '@thunderid/logger';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const logger = createLogger('generate-prompts');

// LLM prompt .txt files live alongside the docs page they belong to
// (e.g. content/getting-started/connect-your-application/prompts/react/redirect-based.txt)
// so they stay versioned with the docs. They're mirrored here into static/docs/<version>/...
// so Docusaurus serves them as plain, CORS-fetchable .txt files (the console fetches them
// directly), matching the URL scheme used for every other doc-relative link in config.js.
const PROMPT_ROOT_SEGMENT = 'prompts';

const VERSION_ROOTS = [
  {sourceDir: join(__dirname, '..', 'content'), versionPath: 'next'},
  {sourceDir: join(__dirname, '..', 'versioned_docs', 'version-stsrelease-8.0-2026.12.x'), versionPath: 'stsrelease-8.0-2026.12.x'},
];

const STATIC_DOCS_DIR = join(__dirname, '..', 'static', 'docs');

/** Recursively collect every file living under a `prompts/` directory. */
function findPromptFiles(dir, baseDir = dir) {
  const files = [];
  if (!existsSync(dir)) return files;

  for (const entry of readdirSync(dir, {withFileTypes: true})) {
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...findPromptFiles(fullPath, baseDir));
    } else if (entry.isFile()) {
      const relativePath = relative(baseDir, fullPath);
      if (relativePath.split(sep).includes(PROMPT_ROOT_SEGMENT)) {
        files.push({fullPath, relativePath});
      }
    }
  }
  return files;
}

function generatePrompts() {
  logger.info('🔄 Copying LLM prompt files into static/docs/...');

  let written = 0;

  for (const {sourceDir, versionPath} of VERSION_ROOTS) {
    for (const {fullPath, relativePath} of findPromptFiles(sourceDir)) {
      const outputPath = join(STATIC_DOCS_DIR, versionPath, relativePath);
      mkdirSync(dirname(outputPath), {recursive: true});
      copyFileSync(fullPath, outputPath);
      written++;
    }
  }

  logger.info(`✅ Copied ${written} prompt file(s) into static/docs/{${VERSION_ROOTS.map((v) => v.versionPath).join(',')}}`);
}

try {
  generatePrompts();
} catch (error) {
  logger.error('❌ Error copying prompt files:', error);
  process.exit(1);
}
