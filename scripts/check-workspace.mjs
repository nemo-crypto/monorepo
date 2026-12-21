import { pathToFileURL } from 'node:url';
import { checkSourceImports } from './check-imports.mjs';
import { loadWorkspaces } from './workspaces.mjs';

const dependencySections = ['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies'];

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export function validateWorkspaces(workspaces) {
  const byName = new Map();
  for (const workspace of workspaces) {
    if (!isRecord(workspace) || !isRecord(workspace.manifest)) {
      throw new Error('工作区清单必须是 JSON 对象');
    }
    const { group, manifest } = workspace;
    if (group !== 'apps' && group !== 'packages') throw new Error(`未知工作区层级: ${group}`);
    if (typeof manifest.name !== 'string' || !manifest.name.startsWith('@demo/') || byName.has(manifest.name)) {
      throw new Error(`包名无效或重复: ${String(manifest.name)}`);
    }
    if (manifest.private !== true) throw new Error(`教学包必须 private: ${manifest.name}`);
    if (!isRecord(manifest.scripts)
      || typeof manifest.scripts.build !== 'string'
      || !manifest.scripts.build.trim()
      || typeof manifest.scripts.typecheck !== 'string'
      || !manifest.scripts.typecheck.trim()) {
      throw new Error(`缺少有效的 build/typecheck 脚本: ${manifest.name}`);
    }
    byName.set(manifest.name, workspace);
  }

  const graph = new Map();
  for (const { manifest } of workspaces) {
    const edges = new Set();
    for (const section of dependencySections) {
      const declarations = manifest[section];
      if (declarations === undefined) continue;
      if (!isRecord(declarations)) {
        throw new Error(`依赖声明无效: ${manifest.name}.${section} 必须是对象`);
      }
      for (const [name, version] of Object.entries(declarations)) {
        if (typeof version !== 'string') {
          throw new Error(`依赖版本无效: ${manifest.name} -> ${name} (${section})`);
        }
        if (!name.startsWith('@demo/') && !version.startsWith('workspace:')) continue;
        const target = byName.get(name);
        if (!target || version !== 'workspace:*') throw new Error(`工作区依赖无效: ${manifest.name} -> ${name}`);
        if (target.group === 'apps') throw new Error(`禁止依赖应用: ${manifest.name} -> ${name}`);
        edges.add(name);
      }
    }
    graph.set(manifest.name, edges);
  }

  const visiting = new Set();
  const visited = new Set();
  function visit(name) {
    if (visiting.has(name)) throw new Error(`循环依赖: ${name}`);
    if (visited.has(name)) return;
    visiting.add(name);
    for (const dependency of graph.get(name)) visit(dependency);
    visiting.delete(name);
    visited.add(name);
  }
  for (const name of graph.keys()) visit(name);
  return graph;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const workspaces = await loadWorkspaces();
  const graph = validateWorkspaces(workspaces);
  await checkSourceImports(workspaces, graph);
  console.log(`工作区检查通过：${workspaces.length} 个包，依赖声明、分层方向与源码导入有效。`);
}
