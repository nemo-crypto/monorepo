import { readdir, readFile } from 'node:fs/promises';
import { join, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const root = new URL('../', import.meta.url);

// 与 pnpm-workspace.yaml 的两层目录约定保持一致。
export async function loadWorkspaces() {
  const workspaces = [];
  for (const group of ['apps', 'packages']) {
    for (const entry of await readdir(new URL(`${group}/`, root), { withFileTypes: true })) {
      if (!entry.isDirectory() || entry.name.startsWith('.')) continue;
      const path = join(fileURLToPath(root), group, entry.name);
      const url = pathToFileURL(path + sep);
      const manifestPath = join(group, entry.name, 'package.json');
      let manifest;
      try {
        manifest = JSON.parse(await readFile(join(path, 'package.json'), 'utf8'));
      } catch (error) {
        const reason = error.code === 'ENOENT' ? '文件不存在' : error.message;
        throw new Error(`无法读取工作区清单 ${manifestPath}：${reason}`, { cause: error });
      }
      if (!manifest || typeof manifest !== 'object' || Array.isArray(manifest)) {
        throw new Error(`工作区清单 ${manifestPath} 必须是 JSON 对象`);
      }
      workspaces.push({ group, url, path, manifest });
    }
  }
  return workspaces;
}
