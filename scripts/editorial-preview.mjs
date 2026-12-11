import { spawn } from 'node:child_process';
import { constants } from 'node:fs';
import { copyFile, mkdir, mkdtemp, readFile, readdir, rename, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { createClient } from '@sanity/client';

const clientDir = resolve('dist/client');
const manifest = 'editorial-routes.json';
const lock = resolve('.astro/editorial-regeneration.lock');
const watch = process.argv.includes('--watch');
const { SANITY_PROJECT_ID: projectId, SANITY_READ_TOKEN: token } = process.env;
if (!projectId || !token) throw new Error('La regeneración requiere acceso de lectura a Sanity.');

const sanity = createClient({
  projectId, token, dataset: 'production', apiVersion: '2025-02-19', useCdn: false,
  perspective: 'published', timeout: 8000, maxRetries: 0,
});

const revisions = () => sanity.fetch(`*[
  _type in ["brandSettings", "home", "blogSettings", "post"]
  || _id == *[_id == "volt-home"][0].featuredProduct._ref
] | order(_id asc){_id, _rev}`);

async function routes(directory) {
  const paths = JSON.parse(await readFile(join(directory, manifest), 'utf8'));
  if (!Array.isArray(paths) || !paths.includes('/') || !paths.includes('/blog/')
    || paths.some((path) => typeof path !== 'string' || (path !== '/' && !/^\/[a-z0-9]+(?:-[a-z0-9]+)*\/$/.test(path)))) {
    throw new Error('Manifest editorial inválido.');
  }
  return paths;
}

function build(outDir) {
  return new Promise((resolve, reject) => {
    const child = spawn('npm', ['run', 'build', '--', '--outDir', outDir], {
      env: { ...process.env, SANITY_REQUIRE_EDITORIAL: '1' },
      stdio: ['ignore', 'inherit', 'inherit'],
    });
    child.on('error', reject);
    child.on('exit', (code) => code === 0 ? resolve() : reject(new Error('Falló la regeneración editorial.')));
  });
}

async function replace(src, dest) {
  const scratch = `${dest}.editorial-${process.pid}.tmp`;
  await copyFile(src, scratch);
  await rename(scratch, dest);
}

async function regenerate() {
  await mkdir(resolve('.astro'), { recursive: true });
  await mkdir(lock);
  let temporary;
  try {
    const previous = await routes(clientDir);
    temporary = await mkdtemp(resolve('.astro/editorial-'));
    await build(temporary);
    const compiled = join(temporary, 'client');
    const next = await routes(compiled);

    // Copy the generated, hashed front-end assets before replacing any HTML.
    for (const asset of await readdir(join(compiled, '_astro'), { withFileTypes: true })) {
      if (!asset.isFile()) continue;
      await copyFile(join(compiled, '_astro', asset.name), join(clientDir, '_astro', asset.name), constants.COPYFILE_EXCL)
        .catch((error) => { if (error.code !== 'EEXIST') throw error; });
    }
    for (const url of next) {
      const file = join(url.slice(1), 'index.html');
      await mkdir(join(clientDir, url.slice(1)), { recursive: true });
      await replace(join(compiled, file), join(clientDir, file));
    }
    for (const url of previous) {
      if (!next.includes(url)) await rm(join(clientDir, url.slice(1), 'index.html'), { force: true });
    }
    await replace(join(compiled, manifest), join(clientDir, manifest));
    console.log(`Editorial regenerado: ${next.length} páginas estáticas.`);
  } finally {
    if (temporary) await rm(temporary, { recursive: true, force: true });
    await rm(lock, { recursive: true, force: true });
  }
}

if (watch) {
  let previous;
  while (true) {
    try {
      const current = JSON.stringify(await revisions());
      if (current !== previous) {
        await regenerate();
        previous = current;
      }
    } catch (error) {
      console.error(error?.code === 'EEXIST'
        ? 'Ya se está regenerando el contenido editorial.'
        : 'No se pudo regenerar el contenido editorial; se volverá a intentar.');
    }
    await sleep(15_000);
  }
} else {
  await regenerate();
}
