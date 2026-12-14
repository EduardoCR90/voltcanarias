import assert from 'node:assert/strict';
import { copyFile, readFile, readdir } from 'node:fs/promises';
import { constants } from 'node:fs';
import { join } from 'node:path';

const [source, target] = process.argv.slice(2);
const fingerprinted = /^[\w.-]+\.[\w-]{8}\.(?:css|m?js)$/;
const entries = await readdir(source, { withFileTypes: true });
assert(entries.length > 0, 'No se encontraron recursos de la versión anterior.');
let copied = 0;
for (const entry of entries) {
  const { name } = entry;
  assert(entry.isFile() && fingerprinted.test(name), `Recurso anterior inesperado: ${name}`);
  try {
    await copyFile(join(source, name), join(target, name), constants.COPYFILE_EXCL);
    copied++;
  } catch (error) {
    if (error.code !== 'EEXIST') throw error;
    const [old, current] = await Promise.all([readFile(join(source, name)), readFile(join(target, name))]);
    assert(old.equals(current), `Colisión de huellas para ${name}.`);
  }
}
console.log(`Recursos con huella preservados: ${copied}/${entries.length} añadidos al artefacto de Pages.`);
