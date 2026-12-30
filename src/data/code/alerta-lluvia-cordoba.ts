import type { CodeLang } from '../../lib/highlight';

/**
 * Fragmentos del repo "Alerta de lluvia para Córdoba" que se muestran en el caso.
 * Copiados tal cual de los archivos del repo (sin reescribir); en el validador se omite
 * el armado de las filas, que no hace al punto:
 * https://github.com/oscaralfrm/automatizacion-detector-lluvias
 * Estos archivos no tienen una salida que mostrar, así que no llevan `output`.
 */
export type CodeFile = { file: string; lang: CodeLang; code: string };

const lines = (...l: string[]) => l.join('\n');

/** sql/001_esquema.sql — tabla de lecturas: la clave (ciudad, hora) impide duplicados. */
export const readingsTable: CodeFile = {
  file: 'sql/001_esquema.sql',
  lang: 'sql',
  code: lines(
    'CREATE TABLE lecturas (',
    '    ciudad          text        NOT NULL,',
    '    hora            timestamptz NOT NULL,',
    '    precipitacion   numeric(6,2) NOT NULL CHECK (precipitacion >= 0),',
    '    temperatura     numeric(5,2) NOT NULL,',
    '    humedad         numeric(5,2) NOT NULL CHECK (humedad BETWEEN 0 AND 100),',
    '    rafaga          numeric(6,2) NOT NULL CHECK (rafaga >= 0),',
    '    actualizado_en  timestamptz NOT NULL DEFAULT now(),',
    '    PRIMARY KEY (ciudad, hora)          -- esto impide los duplicados',
    ');',
  ),
};

/** docs/validar_datos.js — rangos posibles por variable y corte de la carga si algo falla. */
export const validation: CodeFile = {
  file: 'docs/validar_datos.js',
  lang: 'javascript',
  code: lines(
    'const campos = {',
    "  precipitation:        ['precipitacion', 0, 300],",
    "  temperature_2m:       ['temperatura', -30, 55],",
    "  relative_humidity_2m: ['humedad', 0, 100],",
    "  wind_gusts_10m:       ['rafaga', 0, 300],",
    '};',
    '',
    '// 3. Si algo está mal no se guarda nada y salta el aviso de falla',
    'if (errores.length > 0) {',
    "  throw new Error(`${errores.length} valores inválidos: ${errores.slice(0, 3).join('; ')}`);",
    '}',
  ),
};

/** docs/evaluar_lluvia.sql — suma las próximas 6 h y decide si avisar (umbral y antispam). */
export const evaluateRain: CodeFile = {
  file: 'docs/evaluar_lluvia.sql',
  lang: 'sql',
  code: lines(
    'WITH parametros AS (',
    "    SELECT 'Córdoba'::text AS ciudad, 15.0::numeric AS umbral_mm",
    '),',
    'pronostico AS (',
    '    SELECT p.ciudad, p.umbral_mm,',
    '           COALESCE(SUM(l.precipitacion), 0) AS total_mm',
    '    FROM parametros p',
    '    LEFT JOIN lecturas l',
    '           ON l.ciudad = p.ciudad',
    '          AND l.hora >  now()',
    "          AND l.hora <= now() + interval '6 hours'",
    '    GROUP BY p.ciudad, p.umbral_mm',
    ')',
    'SELECT ciudad,',
    '       total_mm::float8  AS total_mm,',
    '       umbral_mm::float8 AS umbral_mm,',
    '       total_mm >= umbral_mm',
    '       AND NOT EXISTS (',
    '           SELECT 1 FROM alertas a',
    '           WHERE a.ciudad = pronostico.ciudad',
    "             AND a.enviada_en > now() - interval '6 hours'",
    '       ) AS avisar',
    'FROM pronostico;',
  ),
};
