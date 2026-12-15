import ugsRaw from '../data/ugs.txt?raw'

/**
 * Faz o parse do arquivo texto src/data/ugs.txt no formato:
 * codigo,mnemonico,descricao
 * Mantém vírgulas internas na descrição caso existam.
 */
export const parseUGList = (rawText) => {
  if (!rawText) return []

  const lines = rawText.split(/\r?\n/)
  const result = []

  for (const rawLine of lines) {
    const line = rawLine.trim()
    if (!line || line.startsWith('#')) continue

    const firstComma = line.indexOf(',')
    if (firstComma === -1) continue

    const secondComma = line.indexOf(',', firstComma + 1)
    if (secondComma === -1) continue

    const codigo = line.slice(0, firstComma).trim()
    const mnemonico = line.slice(firstComma + 1, secondComma).trim()
    const descricao = line.slice(secondComma + 1).trim()

    if (codigo.toLowerCase() === 'codigo' && mnemonico.toLowerCase() === 'mnemonico') {
      continue
    }

    if (codigo && mnemonico && descricao) {
      result.push({
        codigo,
        mnemonico,
        descricao,
        labelFicha: `${mnemonico} - ${descricao}`,
      })
    }
  }

  return result
}

export const UGS_LIST = parseUGList(ugsRaw)

