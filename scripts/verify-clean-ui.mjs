#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

const BANNED_STRINGS = [
  '功能筹备中',
  '待补充',
  '正在整理',
  '内容整理中',
  '测试公告预览',
  '查看上一版',
  '盛业',
  '6069.HK',
  '电速融',
  '黄杨杰',
  '181 7466 3988',
  'Ozon跨境店',
  '认购水平',
];

const REMOVED_FULFILLMENT_STRINGS = [
  'FBS Last Mile',
  '俄罗斯本土仓',
  '俄罗斯海外仓',
  '本土发货',
  '海外仓',
];

const SOURCE_EXTENSIONS = new Set(['.js', '.jsx', '.css']);
const EXCLUDED_SOURCE_FILES = new Set([path.join('src', 'seller-source.js')]);

function collectFiles(dir, predicate, results = []) {
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectFiles(fullPath, predicate, results);
    } else if (predicate(fullPath)) {
      results.push(fullPath);
    }
  }
  return results;
}

function stripCommentsPreserveLines(source) {
  return source.replace(
    /("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`)|\/\*[\s\S]*?\*\/|(?<![:\\])\/\/[^\n]*/g,
    (match, literal) => (literal ? literal : match.replace(/[^\n]/g, ''))
  );
}

function scanTextForBanned(content, relativePath, stripComments = false) {
  const targetText = stripComments ? stripCommentsPreserveLines(content) : content;
  const lines = targetText.split('\n');
  const hits = [];
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    for (const term of BANNED_STRINGS) {
      if (line.includes(term)) {
        hits.push({ file: relativePath, line: i + 1, term });
      }
    }
  }
  return hits;
}

function collectTargets(value, sourceLabel, currentPath = '', output = []) {
  if (Array.isArray(value)) {
    value.forEach((item, index) => collectTargets(item, sourceLabel, `${currentPath}[${index}]`, output));
    return output;
  }
  if (!value || typeof value !== 'object') return output;

  if (
    typeof value.type === 'string' &&
    ['article', 'chapter', 'resources', 'library', 'faq', 'glossary', 'home', 'finance'].includes(value.type) &&
    (currentPath.endsWith('.target') || currentPath === 'target' || currentPath.endsWith('Target'))
  ) {
    output.push({ source: sourceLabel, path: currentPath, target: value });
  }

  for (const [key, nested] of Object.entries(value)) {
    const nextPath = currentPath ? `${currentPath}.${key}` : key;
    collectTargets(nested, sourceLabel, nextPath, output);
  }
  return output;
}

async function main() {
  const failures = [];
  const checks = [];

  // 1. Scan src/ (excluding raw upstream data dump src/seller-source.js)
  const srcDir = path.join(projectRoot, 'src');
  const srcFiles = collectFiles(srcDir, fullPath => {
    const rel = path.relative(projectRoot, fullPath);
    return SOURCE_EXTENSIONS.has(path.extname(fullPath)) && !EXCLUDED_SOURCE_FILES.has(rel);
  });

  const srcHits = [];
  for (const fullPath of srcFiles) {
    const rel = path.relative(projectRoot, fullPath);
    const content = fs.readFileSync(fullPath, 'utf8');
    srcHits.push(...scanTextForBanned(content, rel, true));
  }
  if (srcHits.length > 0) {
    for (const hit of srcHits) {
      failures.push(`Banned string "${hit.term}" found in ${hit.file}:${hit.line}`);
    }
  } else {
    checks.push(`src/ scan clean (${srcFiles.length} files, 0 banned strings)`);
  }

  // 2. Scan public/config/homepage-screens.json
  const screensPath = path.join(projectRoot, 'public', 'config', 'homepage-screens.json');
  if (!fs.existsSync(screensPath)) {
    failures.push('Missing public/config/homepage-screens.json');
  } else {
    const screensRaw = fs.readFileSync(screensPath, 'utf8');
    const jsonHits = scanTextForBanned(screensRaw, 'public/config/homepage-screens.json', false);
    if (jsonHits.length > 0) {
      for (const hit of jsonHits) {
        failures.push(`Banned string "${hit.term}" found in ${hit.file}:${hit.line}`);
      }
    } else {
      checks.push('public/config/homepage-screens.json scan clean (0 banned strings)');
    }
  }

  // 3. Scan built bundle assets (dist/client/assets/*.js or dist/assets/*.js if built)
  const distCandidates = [
    path.join(projectRoot, 'dist', 'client', 'assets'),
    path.join(projectRoot, 'dist', 'assets'),
  ];
  const existingDistDirs = distCandidates.filter(dir => fs.existsSync(dir));
  if (existingDistDirs.length === 0) {
    checks.push('dist bundle scan skipped (no built dist/ assets found yet)');
  } else {
    const distFiles = existingDistDirs.flatMap(dir =>
      collectFiles(dir, fullPath => path.extname(fullPath) === '.js')
    );
    const distHits = [];
    for (const fullPath of distFiles) {
      const rel = path.relative(projectRoot, fullPath);
      const content = fs.readFileSync(fullPath, 'utf8');
      distHits.push(...scanTextForBanned(content, rel, false));
    }
    if (distHits.length > 0) {
      for (const hit of distHits) {
        failures.push(`Banned string "${hit.term}" found in built bundle ${hit.file}:${hit.line}`);
      }
    } else {
      checks.push(`dist bundle scan clean (${distFiles.length} JS asset files, 0 banned strings)`);
    }
  }

  // 4. Data integrity checks on knowledge-data.js, navigation.js, and homepage-screens.json
  const knowledgeModule = await import(pathToFileURL(path.join(projectRoot, 'src', 'knowledge-data.js')).href);
  const navigationModule = await import(pathToFileURL(path.join(projectRoot, 'src', 'navigation.js')).href);
  const { articles = [], chapters = [], resources = [], glossary = [] } = knowledgeModule;
  const { navigation = [] } = navigationModule;
  const homepageScreens = fs.existsSync(screensPath)
    ? JSON.parse(fs.readFileSync(screensPath, 'utf8'))
    : {};

  // 4b. Verify removed overseas-warehouse / Last Mile strings do not appear in any visible data surface
  const visibleSurfaces = [
    { label: 'public/config/homepage-screens.json', text: JSON.stringify(homepageScreens) },
    { label: 'src/navigation.js', text: JSON.stringify(navigation) },
    { label: 'exported articles', text: JSON.stringify(articles.map(a => ({ id: a.id, title: a.title, desc: a.description, md: a.markdown }))) },
    { label: 'exported resources', text: JSON.stringify(resources) },
    { label: 'exported glossary', text: JSON.stringify(glossary) },
  ];
  let removedHits = 0;
  for (const surface of visibleSurfaces) {
    for (const term of REMOVED_FULFILLMENT_STRINGS) {
      if (surface.text.includes(term)) {
        removedHits += 1;
        failures.push(`Removed fulfillment term "${term}" found in ${surface.label}`);
      }
    }
  }
  if (removedHits === 0) {
    checks.push('visible data surfaces clean (0 overseas warehouse / Last Mile references)');
  }

  if (!Array.isArray(articles) || articles.length === 0) {
    failures.push('knowledge-data.js exported 0 articles');
  } else {
    const nonReady = articles.filter(item => item.status !== 'ready');
    if (nonReady.length > 0) {
      failures.push(`Found ${nonReady.length} non-ready articles: ${nonReady.map(a => a.id).join(', ')}`);
    } else {
      checks.push(`articles ready check passed (${articles.length} articles, 0 non-ready)`);
    }
  }

  if (!Array.isArray(resources) || resources.length === 0) {
    failures.push('knowledge-data.js exported 0 resources');
  } else {
    const invalidResources = resources.filter(
      item => typeof item.href !== 'string' || !/^(https?:\/\/|\/(?!\/))/i.test(item.href.trim())
    );
    if (invalidResources.length > 0) {
      failures.push(`Found ${invalidResources.length} resources with invalid href: ${invalidResources.map(r => r.name).join(', ')}`);
    } else {
      checks.push(`resources href check passed (${resources.length} resources, 100% valid href)`);
    }
  }

  const articleIds = new Set(articles.map(item => item.id));
  const chapterIds = new Set(chapters.map(item => item.id));
  const resourceNames = new Set(resources.map(item => item.name));

  const targets = [
    ...collectTargets(navigation, 'src/navigation.js'),
    ...collectTargets(homepageScreens, 'public/config/homepage-screens.json'),
  ];

  let verifiedTargets = 0;
  for (const entry of targets) {
    const { target, source, path: targetPath } = entry;
    if (target.type === 'article') {
      verifiedTargets += 1;
      if (!articleIds.has(target.id)) {
        failures.push(`Unresolved article target "${target.id}" at ${source} -> ${targetPath}`);
      }
    } else if (target.type === 'chapter') {
      verifiedTargets += 1;
      if (!chapterIds.has(target.id)) {
        failures.push(`Unresolved chapter target "${target.id}" at ${source} -> ${targetPath}`);
      }
    } else if (target.type === 'resources') {
      verifiedTargets += 1;
      if (target.highlight && !resourceNames.has(target.highlight)) {
        failures.push(`Unresolved resource highlight "${target.highlight}" at ${source} -> ${targetPath}`);
      }
    }
  }
  checks.push(`route target resolution checked (${verifiedTargets} article/chapter/resource targets)`);

  // Print report
  console.log('=== Clean UI & Knowledge Base Verification ===');
  for (const line of checks) {
    console.log(`  [PASS] ${line}`);
  }

  if (failures.length > 0) {
    console.error(`\nVerification FAILED with ${failures.length} violation(s):`);
    for (const err of failures) {
      console.error(`  [FAIL] ${err}`);
    }
    process.exit(1);
  }

  console.log('\nALL CHECKS PASSED (0 violations).');
  process.exit(0);
}

main().catch(error => {
  console.error('Verification script crashed:', error);
  process.exit(1);
});
