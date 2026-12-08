/**
 * Celdas del notebook de "Petróleo y gas en Argentina" que se muestran en la fase Procesar.
 * El código y las salidas están copiados tal cual del notebook del repo (Entrega 2), sin reescribir:
 * https://github.com/oscaralfrm/argentina-gas-y-petroleo-ml/blob/main/notebooks/analisis_hidrocarburos_argentina.ipynb
 * Solo se omite lo que no hace al paso (p. ej. el diccionario de correcciones de texto de la celda 2.1).
 */
export type NotebookCell = { section: string; code: string; output: string };

/** 2.1 — Filtro físico: un pozo-mes cuenta solo si produjo petróleo, gas o agua. */
export const physicalFilter: NotebookCell = {
  section: '2.1',
  code: `
# 2.1 Filtrado físico por producción mayor a cero (condición OR)
datos_produccion = datos_tp[
    (datos_tp['prod_pet'] > 0) |
    (datos_tp['prod_gas'] > 0) |
    (datos_tp['prod_agua'] > 0)
].copy()

print(f"Dimensiones tras filtrado físico: {datos_produccion.shape}")
`,
  output: 'Dimensiones tras filtrado físico: (182524, 38)',
};

/** 2.2 — Se excluye agosto, que llegó incompleto. */
export const dropAugust: NotebookCell = {
  section: '2.2',
  code: `
# Exclusión formal del mes de agosto
datos_produccion = datos_produccion[datos_produccion['mes'] != 8].copy()

print(f"Dimensiones tras recortar agosto: {datos_produccion.shape}")
`,
  output: 'Dimensiones tras recortar agosto: (167086, 38)',
};

/** 4.2 — TEF: algunas operadoras lo cargaron en horas; se pasa a días y se limita a 31. */
export const tefNormalization: NotebookCell = {
  section: '4.2',
  code: `
# Conversión: si es mayor a 31, asumimos que fue reportado en horas
datos_label_encoding['tef'] = datos_label_encoding['tef'].apply(lambda x: x / 24.0 if x > 31 else x)

# Límite físico: ningún mes puede tener más de 31 días efectivos
MAX_TEF_DIAS = 31.0
datos_label_encoding['tef'] = datos_label_encoding['tef'].clip(upper=MAX_TEF_DIAS)
`,
  output: `
Rango original de TEF: 0.00 a 743.99
Rango corregido de TEF: 0.00 a 31.00 días
`,
};

/** 4.3 — Se descarta `observaciones` (94,63 % de nulos). */
export const dropObservations: NotebookCell = {
  section: '4.3',
  code: `
# Eliminación formal de la columna
datos_label_encoding = datos_label_encoding.drop(columns=['observaciones'], errors='ignore').copy()
`,
  output: 'Dimensiones resultantes: 167086 filas x 21 columnas',
};
