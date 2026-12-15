import { UGS_LIST } from './ugsParser'

// Validação do algoritmo oficial de CPF
export const isValidCPF = (cpf) => {
  if (!cpf) return false
  const clean = cpf.replace(/\D/g, '')
  if (clean.length !== 11) return false
  
  // Elimina CPFs conhecidos inválidos com todos os dígitos iguais
  if (/^(\d)\1{10}$/.test(clean)) return false

  // Validação do 1º dígito
  let sum = 0
  for (let i = 0; i < 9; i++) {
    sum += parseInt(clean.charAt(i), 10) * (10 - i)
  }
  let rev = 11 - (sum % 11)
  if (rev === 10 || rev === 11) rev = 0
  if (rev !== parseInt(clean.charAt(9), 10)) return false

  // Validação do 2º dígito
  sum = 0
  for (let i = 0; i < 10; i++) {
    sum += parseInt(clean.charAt(i), 10) * (11 - i)
  }
  rev = 11 - (sum % 11)
  if (rev === 10 || rev === 11) rev = 0
  if (rev !== parseInt(clean.charAt(10), 10)) return false

  return true
}

export const isValidEmail = (email) => {
  if (!email) return false
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email.trim())
}

export const validateSiafeStep = (step, formData) => {
  const errors = {}

  if (step === 1) {
    // 1. Identificação do Órgão
    if (!formData.unidadeGestora || !formData.unidadeGestora.trim() || !formData.codigoUG) {
      errors.unidadeGestora = 'Selecione uma Unidade Gestora na lista.'
    } else if (!UGS_LIST.some((ug) => ug.codigo === formData.codigoUG)) {
      errors.unidadeGestora = 'A Unidade Gestora selecionada deve pertencer à lista oficial.'
    }
  }

  if (step === 2) {
    // 2. Identificação Funcional do Servidor
    if (!formData.nome || !formData.nome.trim()) {
      errors.nome = 'O nome completo do servidor é obrigatório.'
    } else if (formData.nome.trim().length < 3) {
      errors.nome = 'O nome deve ter pelo menos 3 caracteres.'
    }

    if (!formData.cpf || !formData.cpf.trim()) {
      errors.cpf = 'O CPF é obrigatório.'
    } else if (!isValidCPF(formData.cpf)) {
      errors.cpf = 'CPF inválido. Verifique os dígitos informados.'
    }

    if (!formData.email || !formData.email.trim()) {
      errors.email = 'O e-mail é obrigatório.'
    } else if (!isValidEmail(formData.email)) {
      errors.email = 'Informe um endereço de e-mail válido.'
    }

    if (formData.situacaoFuncional === 'outra') {
      if (!formData.situacaoOutra || !formData.situacaoOutra.trim()) {
        errors.situacaoOutra = 'Por favor, informe a situação funcional específica.'
      }
    }
  }

  if (step === 3) {
    // 3. Perfil de Funcionalidade
    const perfis = Array.isArray(formData.perfis)
      ? formData.perfis
      : (formData.perfil ? [formData.perfil] : [])

    if (perfis.length === 0) {
      errors.perfis = 'Selecione pelo menos um Perfil de Funcionalidade.'
    } else if (perfis.includes('10')) {
      if (!formData.perfilOutro || !formData.perfilOutro.trim()) {
        errors.perfilOutro = 'Especifique o perfil no campo "Outro".'
      }
    }
  }

  if (step === 4) {
    // 4. Acesso às Unidades Gestoras
    if (formData.tipoAcessoUG === 'uma') {
      if (!formData.acessoUGUnica || !formData.acessoUGUnica.trim()) {
        errors.acessoUGUnica = 'Informe o código da Unidade Gestora solicitada.'
      }
    } else if (formData.tipoAcessoUG === 'varias') {
      if (!formData.acessoUGMultiplas || !formData.acessoUGMultiplas.trim()) {
        errors.acessoUGMultiplas = 'Informe os códigos das UGs desejadas.'
      }
    }
  }

  if (step === 5) {
    // 5. Exercícios de Acesso
    const siplagYears = formData.siplagYears || []
    const siafeYears = formData.siafeYears || []
    if (siplagYears.length === 0 && siafeYears.length === 0) {
      errors.exercicios = 'Selecione pelo menos um exercício (SIPLAG ou SIAFE) para acesso.'
    }
  }

  if (step === 6) {
    // 6. Autorização do Gestor
    if (!formData.gestorNome || !formData.gestorNome.trim()) {
      errors.gestorNome = 'Informe o nome do Gestor / Ordenador da UG para a autorização.'
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  }
}

export const validateSiafeForm = (formData) => {
  const errors = {}
  let firstInvalidStep = null

  for (let step = 1; step <= 6; step++) {
    const result = validateSiafeStep(step, formData)
    if (!result.isValid) {
      if (firstInvalidStep === null) firstInvalidStep = step
      Object.assign(errors, result.errors)
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    firstInvalidStep
  }
}

