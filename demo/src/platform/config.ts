import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ProducerConfig } from '../domain/types';
import { validateConfig } from './validate-config';

export { validateConfig };

export const DEFAULT_CONFIG_PATH = join(__dirname, '..', '..', 'config', 'productor-a.json');

/** Lee y valida la configuración del productor al arrancar (T-100, ADR-0015). */
export function loadConfig(path = process.env.DEMO_CONFIG ?? DEFAULT_CONFIG_PATH): ProducerConfig {
  const config = JSON.parse(readFileSync(path, 'utf8')) as ProducerConfig;
  validateConfig(config);
  return config;
}
