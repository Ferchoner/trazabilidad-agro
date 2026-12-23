// Arma la carpeta que se sube al hosting estático (T-020, ADR-0025):
//   <salida>/trazeed/        página "Próximamente" (../sitio)
//   <salida>/trazeed/demo/   el demo, con la API corriendo en el navegador (motor.js)
//   marca/ en las dos, con logos y fuentes de Trazeed (../marca, T-021, ADR-0026)
// Uso: npm run build:web [-- --out <carpeta>]   (por omisión, dist-web)
import { build } from 'esbuild';
import {
  copyFileSync,
  cpSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const demoDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const siteDir = resolve(demoDir, '..', 'sitio');
export const brandDir = resolve(demoDir, '..', 'marca');
const outArg = process.argv.indexOf('--out');
const outRoot = resolve(demoDir, outArg > 0 ? process.argv[outArg + 1] : 'dist-web');
const site = join(outRoot, 'trazeed');
const demo = join(site, 'demo');

/** Misma CSP que sirve NestJS (bootstrap.ts), en <meta> por si el hosting ignora .htaccess. */
const CSP =
  "default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; object-src 'none'";

/** Solo `node:crypto` tiene sustituto; cualquier otro módulo de Node rompe la compilación. */
const nodeModulesForBrowser = {
  name: 'node-para-navegador',
  setup(b) {
    b.onResolve({ filter: /^node:/ }, (args) => {
      if (args.path === 'node:crypto')
        return { path: join(demoDir, 'src', 'web', 'node-crypto-shim.ts') };
      return {
        errors: [
          { text: `${args.path} no existe en el navegador (importado por ${args.importer})` },
        ],
      };
    });
  },
};

function replaceOnce(text, search, replacement) {
  if (!text.includes(search)) throw new Error(`No se encontró en index.html: ${search}`);
  return text.replace(search, replacement);
}

export async function buildWeb() {
  rmSync(site, { recursive: true, force: true });
  mkdirSync(demo, { recursive: true });

  for (const name of readdirSync(siteDir)) copyFileSync(join(siteDir, name), join(site, name));

  // Una sola copia en el repositorio; cada página la lee con rutas relativas (marca/...).
  // LEEME.md es documentación del repositorio y no se publica.
  const onlyAssets = (src) => !src.endsWith('.md');
  cpSync(brandDir, join(site, 'marca'), { recursive: true, filter: onlyAssets });
  cpSync(brandDir, join(demo, 'marca'), { recursive: true, filter: onlyAssets });

  const publicDir = join(demoDir, 'public');
  for (const name of readdirSync(publicDir))
    if (name !== 'index.html') copyFileSync(join(publicDir, name), join(demo, name));

  let html = readFileSync(join(publicDir, 'index.html'), 'utf8');
  html = replaceOnce(
    html,
    '<meta charset="utf-8" />',
    `<meta charset="utf-8" />\n    <meta http-equiv="Content-Security-Policy" content="${CSP}" />\n    <meta name="robots" content="noindex, nofollow" />`,
  );
  html = replaceOnce(
    html,
    '<script src="app.js"></script>',
    '<script src="motor.js"></script>\n    <script src="app.js"></script>',
  );
  writeFileSync(join(demo, 'index.html'), html);

  await build({
    entryPoints: [join(demoDir, 'src', 'web', 'main.ts')],
    outfile: join(demo, 'motor.js'),
    bundle: true,
    format: 'iife',
    platform: 'browser',
    target: ['es2020'],
    minify: true,
    legalComments: 'none',
    logLevel: 'warning',
    plugins: [nodeModulesForBrowser],
  });
  return { site, demo };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { site: out } = await buildWeb();
  console.log(`Listo: ${out}\nSube la carpeta "trazeed" completa a la raíz pública del sitio.`);
}
