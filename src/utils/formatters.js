export const formatCPF = (value) => {
  if (!value) return ''
  const clean = value.replace(/\D/g, '')
  return clean
    .slice(0, 11)
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2')
}

export const formatPhone = (value) => {
  if (!value) return ''
  const clean = value.replace(/\D/g, '')
  if (clean.length <= 10) {
    return clean
      .slice(0, 10)
      .replace(/(\d{2})(\d)/, '($1) $2')
      .replace(/(\d{4})(\d{1,4})$/, '$1-$2')
  }
  return clean
    .slice(0, 11)
    .replace(/(\d{2})(\d)/, '($1) $2')
    .replace(/(\d{5})(\d{1,4})$/, '$1-$2')
}

export const formatUGCode = (value) => {
  if (!value) return ''
  return value.replace(/\D/g, '').slice(0, 8)
}

