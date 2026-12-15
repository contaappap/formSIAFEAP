import React, { useState, useRef, useEffect, useMemo } from 'react'
import { 
  Building2, 
  User, 
  ShieldCheck, 
  Database, 
  Calendar, 
  FileSignature, 
  AlertCircle, 
  CheckCircle2,
  Sparkles,
  RotateCcw,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  Search,
  Check
} from 'lucide-react'
import { formatCPF, formatPhone } from '../utils/formatters'
import { UGS_LIST } from '../utils/ugsParser'

export const FORM_STEPS = [
  { id: 1, shortTitle: 'Órgão', title: 'Identificação do Órgão', icon: Building2 },
  { id: 2, shortTitle: 'Servidor', title: 'Identificação do Servidor', icon: User },
  { id: 3, shortTitle: 'Perfil', title: 'Perfil de Funcionalidade', icon: ShieldCheck },
  { id: 4, shortTitle: 'Acesso UGs', title: 'Unidades Gestoras', icon: Database },
  { id: 5, shortTitle: 'Exercícios', title: 'Exercícios de Acesso', icon: Calendar },
  { id: 6, shortTitle: 'Gestor', title: 'Autorização do Gestor', icon: FileSignature },
]

export const SiafeForm = ({
  formData,
  setFormData,
  onFillDemo,
  onReset,
  errors = {},
  onClearError,
  currentStep = 1,
  highestUnlockedStep = 1,
  onStepChange,
  onNextStep,
  onPrevStep
}) => {
  const [ugDropdownOpen, setUgDropdownOpen] = useState(false)
  const [ugSearch, setUgSearch] = useState('')
  const ugDropdownRef = useRef(null)
  const ugSearchInputRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (ugDropdownRef.current && !ugDropdownRef.current.contains(event.target)) {
        setUgDropdownOpen(false)
      }
    }
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setUgDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  useEffect(() => {
    if (ugDropdownOpen && ugSearchInputRef.current) {
      ugSearchInputRef.current.focus()
    }
  }, [ugDropdownOpen])

  const filteredUGs = useMemo(() => {
    const q = ugSearch.trim().toLowerCase()
    if (!q) return UGS_LIST
    return UGS_LIST.filter(
      (ug) =>
        ug.codigo.toLowerCase().includes(q) ||
        ug.mnemonico.toLowerCase().includes(q) ||
        ug.descricao.toLowerCase().includes(q)
    )
  }, [ugSearch])

  const selectedUG = useMemo(
    () => UGS_LIST.find((ug) => ug.codigo === formData.codigoUG),
    [formData.codigoUG]
  )

  const handleSelectUG = (ug) => {
    if (onClearError) {
      onClearError('unidadeGestora')
      onClearError('codigoUG')
    }
    setFormData((prev) => ({
      ...prev,
      unidadeGestora: ug.labelFicha,
      codigoUG: ug.codigo,
    }))
    setUgDropdownOpen(false)
    setUgSearch('')
  }
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    if (onClearError) onClearError(name)
    if (type === 'checkbox') {
      setFormData(prev => ({ ...prev, [name]: checked }))
    } else {
      setFormData(prev => ({ ...prev, [name]: value }))
    }
  }

  const handleCPFChange = (e) => {
    if (onClearError) onClearError('cpf')
    setFormData(prev => ({ ...prev, cpf: formatCPF(e.target.value) }))
  }

  const handlePhoneServidor = (e) => {
    setFormData(prev => ({ ...prev, foneServidor: formatPhone(e.target.value) }))
  }

  const handlePhoneOrgao = (e) => {
    setFormData(prev => ({ ...prev, foneOrgao: formatPhone(e.target.value) }))
  }

  // Perfis selecionados com suporte a array múltiplo
  const perfisSelecionados = Array.isArray(formData.perfis)
    ? formData.perfis
    : (formData.perfil ? [formData.perfil] : [])

  const togglePerfil = (id) => {
    if (onClearError) onClearError('perfis')
    setFormData(prev => {
      const current = Array.isArray(prev.perfis)
        ? prev.perfis
        : (prev.perfil ? [prev.perfil] : [])
      const updated = current.includes(id)
        ? current.filter(p => p !== id)
        : [...current, id]
      return {
        ...prev,
        perfis: updated,
        perfil: updated[0] || ''
      }
    })
  }

  const toggleSiplagYear = (ano) => {
    if (onClearError) onClearError('exercicios')
    setFormData(prev => {
      const current = prev.siplagYears || []
      if (ano === 'Todos') {
        const allYears = ['2009', '2010', '2011', '2012', '2013', '2014', '2015', '2016', '2017', '2018', '2019', 'Todos']
        const hasAll = current.includes('Todos')
        return { ...prev, siplagYears: hasAll ? [] : allYears }
      }
      const updated = current.includes(ano)
        ? current.filter(y => y !== ano && y !== 'Todos')
        : [...current, ano]
      return { ...prev, siplagYears: updated }
    })
  }

  const toggleSiafeYear = (ano) => {
    if (onClearError) onClearError('exercicios')
    setFormData(prev => {
      const current = prev.siafeYears || []
      if (ano === 'Todos') {
        const allYears = ['2020', '2021', '2022', '2023', '2024', '2025', '2026', 'Todos']
        const hasAll = current.includes('Todos')
        return { ...prev, siafeYears: hasAll ? [] : allYears }
      }
      const updated = current.includes(ano)
        ? current.filter(y => y !== ano && y !== 'Todos')
        : [...current, ano]
      return { ...prev, siafeYears: updated }
    })
  }

  // Identificação inteligente dos órgãos destinatários baseada em múltiplos perfis
  const getDestinatarios = (perfis = []) => {
    const list = []
    const hasSeplan = perfis.some(p => ['1', '2', '5', '6', '7'].includes(p))
    const hasSefaz = perfis.some(p => ['1', '3_direta', '3_indireta', '8', '9'].includes(p))
    const hasCge = perfis.some(p => p === '4')

    if (hasSeplan) list.push({ orgao: 'SEPLAN', cor: 'bg-emerald-50 text-emerald-800 border-emerald-300' })
    if (hasSefaz) list.push({ orgao: 'SEFAZ', cor: 'bg-blue-50 text-blue-800 border-blue-300' })
    if (hasCge) list.push({ orgao: 'CGE', cor: 'bg-purple-50 text-purple-800 border-purple-300' })

    return list
  }

  const destinatariosList = getDestinatarios(perfisSelecionados)
  const hasErrors = Object.keys(errors).length > 0
  const totalSteps = FORM_STEPS.length
  const activeStepInfo = FORM_STEPS.find((s) => s.id === currentStep) || FORM_STEPS[0]
  const progressPercent = Math.round((currentStep / totalSteps) * 100)

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
      {/* Barra de Ações Rápidas do Cabeçalho */}
      <div className="bg-gradient-to-r from-slate-900 via-sky-900 to-cyan-900 p-6 text-white flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold bg-cyan-400 text-slate-950">
              Governo do Amapá • Siafe-AP
            </span>
            <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white/15 text-cyan-100 border border-white/20">
              Etapa {currentStep} de {totalSteps}
            </span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight">Formulário de Solicitação de Acesso</h2>
          <p className="text-slate-300 text-sm mt-1">
            Preencha as 6 etapas sequenciais. A pré-visualização da ficha oficial será exibida ao concluir a última etapa.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={onFillDemo}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-white/10 hover:bg-white/20 transition border border-white/20 text-white"
            title="Preencher com dados de exemplo válidos para teste"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            Preencher Exemplo
          </button>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-rose-500/20 hover:bg-rose-500/30 transition border border-rose-300/30 text-rose-200"
            title="Limpar todos os campos do formulário"
          >
            <RotateCcw className="w-4 h-4" />
            Limpar
          </button>
        </div>
      </div>

      {/* BARRA DE PROGRESSO E INDICADOR DAS 6 ETAPAS SEQUENCIAIS */}
      <div className="bg-slate-50 border-b border-slate-200 px-4 sm:px-6 py-4">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-600 mb-2">
          <span>
            Etapa {currentStep} de {totalSteps}: <strong className="text-slate-900">{activeStepInfo.title}</strong>
          </span>
          <span className="font-mono text-sky-700">{progressPercent}%</span>
        </div>
        <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden mb-4">
          <div
            className="h-full bg-gradient-to-r from-sky-600 to-cyan-500 transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <nav aria-label="Etapas do formulário" className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {FORM_STEPS.map((step) => {
            const StepIcon = step.icon
            const isCurrent = step.id === currentStep
            const isCompleted = step.id < currentStep || step.id < highestUnlockedStep
            const isUnlocked = step.id <= highestUnlockedStep

            return (
              <button
                key={step.id}
                type="button"
                disabled={!isUnlocked}
                onClick={() => isUnlocked && onStepChange && onStepChange(step.id)}
                title={isUnlocked ? `Ir para etapa ${step.id}: ${step.title}` : `Conclua as etapas anteriores para liberar a etapa ${step.id}`}
                className={`flex flex-col items-center justify-center text-center p-2 rounded-xl border transition text-[11px] ${
                  isCurrent
                    ? 'bg-sky-600 text-white border-sky-600 shadow-sm font-bold'
                    : isCompleted
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100 font-semibold cursor-pointer'
                      : isUnlocked
                        ? 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100 font-medium cursor-pointer'
                        : 'bg-slate-100 text-slate-400 border-slate-200 opacity-70 cursor-not-allowed'
                }`}
              >
                <div className="flex items-center gap-1 mb-0.5">
                  {isCompleted && !isCurrent ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  ) : (
                    <StepIcon className={`w-3.5 h-3.5 shrink-0 ${isCurrent ? 'text-white' : isUnlocked ? 'text-sky-600' : 'text-slate-400'}`} />
                  )}
                  <span className="font-mono font-bold">{step.id}</span>
                </div>
                <span className="truncate w-full leading-tight">{step.shortTitle}</span>
              </button>
            )
          })}
        </nav>
      </div>

      {/* BANNER DE ERROS GERAIS (SE HOUVER) */}
      {hasErrors && (
        <div className="m-6 mb-0 bg-rose-50 border-l-4 border-rose-500 p-4 rounded-r-xl text-xs text-rose-900 shadow-sm">
          <div className="flex items-center gap-2 font-bold text-sm text-rose-800 mb-1.5">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
            <span>Por favor, corrija as seguintes pendências nesta etapa antes de avançar:</span>
          </div>
          <ul className="list-disc list-inside space-y-1 ml-2 font-medium">
            {Object.entries(errors).map(([campo, mensagem]) => (
              <li key={campo}>{mensagem}</li>
            ))}
          </ul>
        </div>
      )}

      <form className="p-6 md:p-8 space-y-8" onSubmit={(e) => e.preventDefault()}>
        {/* SEÇÃO 1: ÓRGÃO */}
        {currentStep === 1 && (
        <section className="space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
            <Building2 className="w-5 h-5 text-sky-700" />
            <h3 className="text-lg font-bold text-slate-800">1. Identificação do Órgão</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2 relative" ref={ugDropdownRef}>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                * Unidade Gestora (UG) <span className="text-rose-500">*</span>
              </label>
              <button
                type="button"
                onClick={() => setUgDropdownOpen((prev) => !prev)}
                aria-expanded={ugDropdownOpen}
                aria-haspopup="listbox"
                className={`w-full px-3.5 py-2.5 rounded-lg border transition text-sm text-left flex items-center justify-between gap-2 ${
                  errors.unidadeGestora
                    ? 'border-rose-500 bg-rose-50/50 ring-1 ring-rose-400'
                    : ugDropdownOpen
                      ? 'border-sky-500 ring-2 ring-sky-500 bg-white'
                      : 'border-slate-300 bg-white hover:border-slate-400'
                }`}
              >
                <span className={`truncate ${selectedUG || formData.unidadeGestora ? 'text-slate-900 font-medium' : 'text-slate-400'}`}>
                  {selectedUG
                    ? `${selectedUG.codigo} • ${selectedUG.mnemonico} - ${selectedUG.descricao}`
                    : formData.unidadeGestora || 'Selecione uma Unidade Gestora na lista...'}
                </span>
                <ChevronDown className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${ugDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {ugDropdownOpen && (
                <div className="absolute z-40 mt-1.5 w-full bg-white border border-slate-300 rounded-xl shadow-2xl overflow-hidden">
                  <div className="p-2 border-b border-slate-200 bg-slate-50 flex items-center gap-2">
                    <Search className="w-4 h-4 text-slate-400 shrink-0 ml-1" />
                    <input
                      ref={ugSearchInputRef}
                      type="text"
                      value={ugSearch}
                      onChange={(e) => setUgSearch(e.target.value)}
                      placeholder="Buscar por código, sigla (mnemônico) ou descrição..."
                      className="w-full bg-transparent text-xs text-slate-800 placeholder-slate-400 focus:outline-none py-1"
                    />
                    {ugSearch && (
                      <button
                        type="button"
                        onClick={() => setUgSearch('')}
                        className="text-[11px] text-slate-500 hover:text-slate-800 px-1.5"
                      >
                        Limpar
                      </button>
                    )}
                  </div>
                  <ul
                    role="listbox"
                    className="max-h-64 overflow-y-auto divide-y divide-slate-100"
                  >
                    {filteredUGs.length > 0 ? (
                      filteredUGs.map((ug) => {
                        const isSelected = formData.codigoUG === ug.codigo
                        return (
                          <li key={ug.codigo}>
                            <button
                              type="button"
                              role="option"
                              aria-selected={isSelected}
                              onClick={() => handleSelectUG(ug)}
                              className={`w-full text-left px-3.5 py-2.5 text-xs flex items-start justify-between gap-2 transition ${
                                isSelected
                                  ? 'bg-sky-50 text-sky-950 font-semibold'
                                  : 'hover:bg-slate-50 text-slate-700'
                              }`}
                            >
                              <div className="flex items-start gap-2 min-w-0">
                                <span className="font-mono text-[11px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-800 border border-slate-200 shrink-0">
                                  {ug.codigo}
                                </span>
                                <div className="min-w-0">
                                  <span className="font-bold text-sky-800">{ug.mnemonico}</span>
                                  <span className="text-slate-400 mx-1">–</span>
                                  <span className="break-words">{ug.descricao}</span>
                                </div>
                              </div>
                              {isSelected && <Check className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />}
                            </button>
                          </li>
                        )
                      })
                    ) : (
                      <li className="px-4 py-4 text-xs text-slate-500 text-center">
                        Nenhuma Unidade Gestora encontrada para "{ugSearch}".
                      </li>
                    )}
                  </ul>
                  <div className="px-3 py-1.5 bg-slate-50 border-t border-slate-200 text-[10px] text-slate-500 flex justify-between">
                    <span>Lista fechada ({UGS_LIST.length} UGs cadastradas)</span>
                    <span>Exibindo {filteredUGs.length}</span>
                  </div>
                </div>
              )}

              {errors.unidadeGestora && (
                <p className="text-xs text-rose-600 mt-1 font-semibold flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  {errors.unidadeGestora}
                </p>
              )}
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Código da UG
              </label>
              <input
                type="text"
                name="codigoUG"
                value={formData.codigoUG || ''}
                readOnly
                placeholder="Automático"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-700 text-sm font-mono cursor-not-allowed"
                title="Preenchido automaticamente ao selecionar a Unidade Gestora"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Endereço Completo
              </label>
              <input
                type="text"
                name="endereco"
                value={formData.endereco || ''}
                onChange={handleChange}
                placeholder="Ex: Av. FAB, nº 1234 - Centro, Macapá-AP"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Telefone do Órgão
              </label>
              <input
                type="text"
                name="foneOrgao"
                value={formData.foneOrgao || ''}
                onChange={handlePhoneOrgao}
                placeholder="(96) 3212-0000"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition text-sm"
              />
            </div>
          </div>
        </section>
        )}

        {/* SEÇÃO 2: SERVIDOR */}
        {currentStep === 2 && (
        <section className="space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
            <User className="w-5 h-5 text-sky-700" />
            <h3 className="text-lg font-bold text-slate-800">2. Identificação Funcional do Servidor</h3>
          </div>

          <div className="bg-amber-50 border-l-4 border-amber-500 p-3 rounded-r-lg text-xs text-amber-900 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
            <span>
              <strong>Atenção:</strong> O <strong>Nome</strong>, <strong>CPF</strong> e <strong>E-mail</strong> são obrigatórios e devem estar legíveis, pois são utilizados pelo sistema para geração das credenciais de acesso.
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                * Nome Completo do Servidor <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="nome"
                value={formData.nome || ''}
                onChange={handleChange}
                placeholder="Nome completo sem abreviações"
                className={`w-full px-3.5 py-2.5 rounded-lg border transition text-sm uppercase ${
                  errors.nome 
                    ? 'border-rose-500 bg-rose-50/50 ring-1 ring-rose-400' 
                    : 'border-slate-300 focus:ring-2 focus:ring-sky-500'
                }`}
                required
              />
              {errors.nome && (
                <p className="text-xs text-rose-600 mt-1 font-semibold flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  {errors.nome}
                </p>
              )}
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Telefone / Celular
              </label>
              <input
                type="text"
                name="foneServidor"
                value={formData.foneServidor || ''}
                onChange={handlePhoneServidor}
                placeholder="(96) 99123-4567"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                * CPF <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="cpf"
                value={formData.cpf || ''}
                onChange={handleCPFChange}
                placeholder="000.000.000-00"
                maxLength="14"
                className={`w-full px-3.5 py-2.5 rounded-lg border transition text-sm font-mono ${
                  errors.cpf 
                    ? 'border-rose-500 bg-rose-50/50 ring-1 ring-rose-400' 
                    : 'border-slate-300 focus:ring-2 focus:ring-sky-500'
                }`}
                required
              />
              {errors.cpf && (
                <p className="text-xs text-rose-600 mt-1 font-semibold flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  {errors.cpf}
                </p>
              )}
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                * E-mail Institucional ou Pessoal <span className="text-rose-500">*</span>
              </label>
              <input
                type="email"
                name="email"
                value={formData.email || ''}
                onChange={handleChange}
                placeholder="servidor@orgao.ap.gov.br"
                className={`w-full px-3.5 py-2.5 rounded-lg border transition text-sm ${
                  errors.email 
                    ? 'border-rose-500 bg-rose-50/50 ring-1 ring-rose-400' 
                    : 'border-slate-300 focus:ring-2 focus:ring-sky-500'
                }`}
                required
              />
              {errors.email && (
                <p className="text-xs text-rose-600 mt-1 font-semibold flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  {errors.email}
                </p>
              )}
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Cargo / Função
              </label>
              <input
                type="text"
                name="cargo"
                value={formData.cargo || ''}
                onChange={handleChange}
                placeholder="Ex: Analista de Planejamento"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-sky-500 transition text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Situação Funcional
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { id: 'efetivo', label: 'Efetivo' },
                { id: 'comissionado', label: 'Cargo Comissionado' },
                { id: 'contrato', label: 'Contrato Administrativo' },
                { id: 'outra', label: 'Outra' },
              ].map(item => (
                <label 
                  key={item.id}
                  className={`flex items-center gap-2.5 p-3 rounded-lg border cursor-pointer transition text-xs font-medium ${
                    formData.situacaoFuncional === item.id 
                      ? 'border-sky-500 bg-sky-50 text-sky-900 font-bold' 
                      : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <input
                    type="radio"
                    name="situacaoFuncional"
                    value={item.id}
                    checked={formData.situacaoFuncional === item.id}
                    onChange={handleChange}
                    className="text-sky-600 focus:ring-sky-500"
                  />
                  <span>{item.label}</span>
                </label>
              ))}
            </div>
            {formData.situacaoFuncional === 'outra' && (
              <div className="mt-2.5">
                <input
                  type="text"
                  name="situacaoOutra"
                  value={formData.situacaoOutra || ''}
                  onChange={handleChange}
                  placeholder="Favor informar a situação funcional..."
                  className={`w-full px-3.5 py-2 rounded-lg border text-sm ${
                    errors.situacaoOutra ? 'border-rose-500 bg-rose-50/50' : 'border-sky-400 focus:ring-2 focus:ring-sky-500'
                  }`}
                />
                {errors.situacaoOutra && (
                  <p className="text-xs text-rose-600 mt-1 font-semibold flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    {errors.situacaoOutra}
                  </p>
                )}
              </div>
            )}
          </div>
        </section>
        )}

        {/* SEÇÃO 3: PERFIL DE ACESSO */}
        {currentStep === 3 && (
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200 pb-2 gap-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-sky-700" />
              <h3 className="text-lg font-bold text-slate-800">3. Perfil de Funcionalidade <span className="text-rose-500">*</span></h3>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-sky-100 text-sky-800 border border-sky-200">
                {perfisSelecionados.length} {perfisSelecionados.length === 1 ? 'selecionado' : 'selecionados'} (múltipla escolha)
              </span>
            </div>

            {/* Badges de órgãos destinatários calculados dinamicamente */}
            <div className="flex items-center gap-1.5 flex-wrap">
              {destinatariosList.length > 0 ? (
                destinatariosList.map(dest => (
                  <span key={dest.orgao} className={`px-2.5 py-1 rounded-full text-xs font-bold border ${dest.cor} flex items-center gap-1 shadow-sm`}>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Encaminhar: {dest.orgao}
                  </span>
                ))
              ) : (
                <span className="text-xs text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded">
                  Nenhum perfil selecionado
                </span>
              )}
            </div>
          </div>

          {errors.perfis && (
            <p className="text-xs text-rose-600 font-bold flex items-center gap-1 bg-rose-50 p-2 rounded border border-rose-200">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {errors.perfis}
            </p>
          )}

          <div className="flex items-center justify-between gap-2 flex-wrap">
            <p className="text-xs text-slate-500">
              Selecione um ou <strong>múltiplos perfis</strong> correspondentes às atividades do servidor no Siafe-AP:
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, perfis: ['1'], perfil: '1' }))}
                className="text-[11px] font-semibold text-sky-700 hover:text-sky-800 hover:underline"
              >
                Apenas Consulta
              </button>
              <span className="text-slate-300">|</span>
              <button
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, perfis: [], perfil: '' }))}
                className="text-[11px] font-semibold text-rose-600 hover:text-rose-700 hover:underline"
              >
                Limpar Seleção
              </button>
            </div>
          </div>

          <div className="space-y-2">
            {[
              {
                id: '1',
                num: '1 - Consulta',
                nome: 'Consulta',
                destaque: 'SEPLAN / SEFAZ',
                desc: 'Consulta todas as funcionalidades operacionais do Sistema de acordo com a definição de sua(s) UG(s)'
              },
              {
                id: '2',
                num: '2 - Planejamento',
                nome: 'NSP ou ADINS',
                destaque: 'SEPLAN',
                desc: 'O usuário pode consultar e executar todas as funções de Planejamento como elaboração do PPA, LOA, fazer enquadramento da despesa, alteração de QDD, solicitação de créditos adicionais entre outras funções do planejamento.'
              },
              {
                id: '3_direta',
                num: '3 - Execução',
                nome: 'Execução Orçamentária (Administração Direta)',
                destaque: 'SEFAZ',
                desc: 'O usuário pode consultar e executar todas as funções de Execução Financeira da Administração DIRETA como Empenhar(NE), Liquidar(NL) e fazer a Programação de Desembolso (PD).'
              },
              {
                id: '3_indireta',
                num: '3 - Execução',
                nome: 'Execução Financeira (Administração Indireta)',
                destaque: 'SEFAZ',
                desc: 'O usuário pode consultar e executar todas as funções de Execução Financeira da Administração INDIRETA como Empenhar(NE), Liquidar(NL), fazer Programação de Desembolso (PD) e Ordem Bancária(OB) transmitir pagamento.'
              },
              {
                id: '4',
                num: '4 - Contrato e Convênio',
                nome: 'Cadastro de Contrato e Convênio',
                destaque: 'CGE',
                desc: 'Permite cadastro e acompanhamento de Contrato e Convênio.'
              },
              {
                id: '5',
                num: '5 - Órgãos de Controle',
                nome: 'TCE / AL / TJ / MP',
                destaque: 'SEPLAN',
                desc: 'Consulta todas as funcionalidades operacionais do Sistema em todas as UG`s.'
              },
              {
                id: '6',
                num: '6 - Acompanhamento',
                nome: 'Planejamento Acompanhamento',
                destaque: 'SEPLAN',
                desc: 'Permite o cadastro do acompanhamento de Programas e Ações do PPA.'
              },
              {
                id: '7',
                num: '7 - Emendas Parlamentares',
                nome: 'Cadastro e Controle de Emendas',
                destaque: 'SEPLAN',
                desc: 'Permite o cadastro, tramitação e controle da execução orçamentária e financeira das emendas parlamentares por autor.'
              },
              {
                id: '8',
                num: '8 - Gestor',
                nome: 'Gestor Ordenador de Despesa',
                destaque: 'SEFAZ',
                desc: 'Permite o cadastro como Ordenador de Despesa da Unidade Gestora que esteja respondendo e seu nome registrado nos documentos contábeis para assinatura.'
              },
              {
                id: '9',
                num: '9 - Gerente Financeiro',
                nome: 'Gerente Financeiro',
                destaque: 'SEFAZ',
                desc: 'Permite o cadastro como Gerente Financeiro da Unidade Gestora que esteja respondendo e seu nome registrado nos documentos contábeis para assinatura.'
              },
              {
                id: '10',
                num: '10 - Outro',
                nome: 'Outro perfil personalizado',
                destaque: 'Especificar',
                desc: 'Informe o perfil desejado caso não esteja contemplado nas opções acima.'
              }
            ].map(item => {
              const isSelected = perfisSelecionados.includes(item.id)
              return (
                <label
                  key={item.id}
                  className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition select-none ${
                    isSelected
                      ? 'border-sky-500 bg-sky-50/80 shadow-sm ring-1 ring-sky-400'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="checkbox"
                    name="perfis"
                    value={item.id}
                    checked={isSelected}
                    onChange={() => togglePerfil(item.id)}
                    className="mt-1 w-4 h-4 text-sky-600 rounded border-slate-300 focus:ring-sky-500 cursor-pointer"
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className={`font-bold text-xs ${isSelected ? 'text-sky-950' : 'text-slate-900'}`}>
                        {item.num}: <span className={isSelected ? 'text-sky-800' : 'text-slate-700'}>{item.nome}</span>
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded font-bold uppercase bg-slate-100 text-slate-700 border border-slate-200">
                        Órgão: {item.destaque}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                      {item.desc}
                    </p>
                    {item.id === '10' && isSelected && (
                      <div className="mt-2">
                        <input
                          type="text"
                          name="perfilOutro"
                          value={formData.perfilOutro || ''}
                          onChange={handleChange}
                          placeholder="Especifique a funcionalidade desejada..."
                          className={`w-full px-3 py-1.5 rounded-lg border text-xs bg-white ${
                            errors.perfilOutro ? 'border-rose-500 bg-rose-50/40' : 'border-sky-400 focus:ring-2 focus:ring-sky-500'
                          }`}
                          onClick={(e) => e.stopPropagation()}
                        />
                        {errors.perfilOutro && (
                          <p className="text-xs text-rose-600 mt-1 font-semibold flex items-center gap-1">
                            <AlertCircle className="w-3 h-3 shrink-0" />
                            {errors.perfilOutro}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </label>
              )
            })}
          </div>

          <div className="text-xs bg-slate-50 border border-slate-200 p-3 rounded-lg text-slate-600 leading-relaxed">
            <span className="font-bold text-slate-800">Regra de Tramitação da Ficha:</span><br/>
            • Perfis <strong>1, 2, 5, 6 e 7</strong>: Encaminhar solicitação à <strong>SEPLAN</strong>.<br/>
            • Perfis <strong>1, 3, 8 e 9</strong>: Encaminhar solicitação à <strong>SEFAZ</strong>.<br/>
            • Perfil <strong>4</strong>: Encaminhar solicitação à <strong>CGE</strong>.
          </div>
        </section>
        )}

        {/* SEÇÃO 4: ACESSO ÀS UGs */}
        {currentStep === 4 && (
        <section className="space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
            <Database className="w-5 h-5 text-sky-700" />
            <h3 className="text-lg font-bold text-slate-800">4. Unidades Gestoras para Acesso</h3>
          </div>

          <div className="space-y-3">
            {/* Uma UG */}
            <label className={`block p-3.5 rounded-xl border cursor-pointer transition ${
              formData.tipoAcessoUG === 'uma' ? 'border-sky-500 bg-sky-50' : 'border-slate-200 hover:bg-slate-50'
            }`}>
              <div className="flex items-center gap-2.5">
                <input
                  type="radio"
                  name="tipoAcessoUG"
                  value="uma"
                  checked={formData.tipoAcessoUG === 'uma'}
                  onChange={handleChange}
                  className="text-sky-600 focus:ring-sky-500"
                />
                <span className="text-xs font-bold text-slate-800">Uma Unidade Gestora específica</span>
              </div>
              {formData.tipoAcessoUG === 'uma' && (
                <div className="mt-2.5 ml-6">
                  <input
                    type="text"
                    name="acessoUGUnica"
                    value={formData.acessoUGUnica || ''}
                    onChange={handleChange}
                    placeholder="Código da UG (Ex: 140101)"
                    className={`w-full max-w-xs px-3 py-1.5 text-xs font-mono rounded-lg border ${
                      errors.acessoUGUnica ? 'border-rose-500 bg-rose-50/40' : 'border-sky-400 focus:ring-2 focus:ring-sky-500'
                    }`}
                  />
                  {errors.acessoUGUnica && (
                    <p className="text-xs text-rose-600 mt-1 font-semibold flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      {errors.acessoUGUnica}
                    </p>
                  )}
                </div>
              )}
            </label>

            {/* Mais de uma UG */}
            <label className={`block p-3.5 rounded-xl border cursor-pointer transition ${
              formData.tipoAcessoUG === 'varias' ? 'border-sky-500 bg-sky-50' : 'border-slate-200 hover:bg-slate-50'
            }`}>
              <div className="flex items-center gap-2.5">
                <input
                  type="radio"
                  name="tipoAcessoUG"
                  value="varias"
                  checked={formData.tipoAcessoUG === 'varias'}
                  onChange={handleChange}
                  className="text-sky-600 focus:ring-sky-500"
                />
                <span className="text-xs font-bold text-slate-800">Mais de uma Unidade Gestora</span>
              </div>
              {formData.tipoAcessoUG === 'varias' && (
                <div className="mt-2.5 ml-6">
                  <textarea
                    name="acessoUGMultiplas"
                    value={formData.acessoUGMultiplas || ''}
                    onChange={handleChange}
                    rows="2"
                    placeholder="Informe os códigos das UGs separados por vírgula ou espaço (Ex: 140101, 140102, 140105)"
                    className={`w-full px-3 py-2 text-xs font-mono rounded-lg border ${
                      errors.acessoUGMultiplas ? 'border-rose-500 bg-rose-50/40' : 'border-sky-400 focus:ring-2 focus:ring-sky-500'
                    }`}
                  />
                  {errors.acessoUGMultiplas && (
                    <p className="text-xs text-rose-600 mt-1 font-semibold flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      {errors.acessoUGMultiplas}
                    </p>
                  )}
                </div>
              )}
            </label>

            {/* Todas as UGs */}
            <label className={`block p-3.5 rounded-xl border cursor-pointer transition ${
              formData.tipoAcessoUG === 'todas' ? 'border-sky-500 bg-sky-50' : 'border-slate-200 hover:bg-slate-50'
            }`}>
              <div className="flex items-center gap-2.5">
                <input
                  type="radio"
                  name="tipoAcessoUG"
                  value="todas"
                  checked={formData.tipoAcessoUG === 'todas'}
                  onChange={handleChange}
                  className="text-sky-600 focus:ring-sky-500"
                />
                <span className="text-xs font-bold text-slate-800">Todas as Unidades Gestoras (Acesso Global)</span>
              </div>
            </label>
          </div>
        </section>
        )}

        {/* SEÇÃO 5: EXERCÍCIOS */}
        {currentStep === 5 && (
        <section className="space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
            <Calendar className="w-5 h-5 text-sky-700" />
            <h3 className="text-lg font-bold text-slate-800">5. Exercícios de Acesso Desejados <span className="text-rose-500">*</span></h3>
          </div>

          {errors.exercicios && (
            <p className="text-xs text-rose-600 font-bold flex items-center gap-1 bg-rose-50 p-2 rounded border border-rose-200">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {errors.exercicios}
            </p>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* VERSÃO SIPLAG */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
              <div className="flex items-center justify-between mb-3 border-b border-slate-200 pb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  Versão SIPLAG (Histórico)
                </span>
                <button
                  type="button"
                  onClick={() => toggleSiplagYear('Todos')}
                  className="text-[11px] text-sky-700 hover:underline font-semibold"
                >
                  {formData.siplagYears?.includes('Todos') ? 'Desmarcar Todos' : 'Marcar Todos'}
                </button>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {['2009', '2010', '2011', '2012', '2013', '2014', '2015', '2016', '2017', '2018', '2019', 'Todos'].map(ano => {
                  const checked = formData.siplagYears?.includes(ano)
                  return (
                    <button
                      type="button"
                      key={ano}
                      onClick={() => toggleSiplagYear(ano)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-medium transition border ${
                        checked
                          ? 'bg-sky-600 text-white border-sky-600 shadow-sm'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {ano}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* VERSÃO SIAFE */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
              <div className="flex items-center justify-between mb-3 border-b border-slate-200 pb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  Versão SIAFE (Atual)
                </span>
                <button
                  type="button"
                  onClick={() => toggleSiafeYear('Todos')}
                  className="text-[11px] text-sky-700 hover:underline font-semibold"
                >
                  {formData.siafeYears?.includes('Todos') ? 'Desmarcar Todos' : 'Marcar Todos'}
                </button>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {['2020', '2021', '2022', '2023', '2024', '2025', '2026', 'Todos'].map(ano => {
                  const checked = formData.siafeYears?.includes(ano)
                  return (
                    <button
                      type="button"
                      key={ano}
                      onClick={() => toggleSiafeYear(ano)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-medium transition border ${
                        checked
                          ? 'bg-sky-600 text-white border-sky-600 shadow-sm'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {ano}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
          <p className="text-[11px] text-slate-500 italic">
            * O usuário terá acesso aos exercícios com a realidade da versão do sistema na respectiva época.
          </p>
        </section>
        )}

        {/* SEÇÃO 6: AUTORIZAÇÃO DO GESTOR */}
        {currentStep === 6 && (
        <section className="space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
            <FileSignature className="w-5 h-5 text-sky-700" />
            <h3 className="text-lg font-bold text-slate-800">6. Autorização do Gestor do Órgão <span className="text-rose-500">*</span></h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Nome do Gestor / Ordenador da UG <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="gestorNome"
                value={formData.gestorNome || ''}
                onChange={handleChange}
                placeholder="Ex: CARLOS ALBERTO DE OLIVEIRA"
                className={`w-full px-3.5 py-2.5 rounded-lg border text-sm uppercase ${
                  errors.gestorNome ? 'border-rose-500 bg-rose-50/50 ring-1 ring-rose-400' : 'border-slate-300 focus:ring-2 focus:ring-sky-500'
                }`}
              />
              {errors.gestorNome && (
                <p className="text-xs text-rose-600 mt-1 font-semibold flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  {errors.gestorNome}
                </p>
              )}
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Cargo do Gestor
              </label>
              <input
                type="text"
                name="gestorCargo"
                value={formData.gestorCargo || ''}
                onChange={handleChange}
                placeholder="Ex: Secretário de Estado / Diretor-Presidente"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-sky-500 text-sm"
              />
            </div>
          </div>

          {/* Data da Assinatura */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Data de Emissão (Macapá-AP)
            </label>
            <div className="flex items-center gap-2 max-w-md">
              <input
                type="text"
                name="dataDia"
                value={formData.dataDia || ''}
                onChange={handleChange}
                placeholder="Dia"
                maxLength="2"
                className="w-16 px-3 py-2 rounded-lg border border-slate-300 text-center text-sm font-mono"
              />
              <span className="text-slate-500 text-sm">de</span>
              <input
                type="text"
                name="dataMes"
                value={formData.dataMes || ''}
                onChange={handleChange}
                placeholder="Mês por extenso"
                className="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-center text-sm"
              />
              <span className="text-slate-500 text-sm">de 20</span>
              <input
                type="text"
                name="dataAno"
                value={formData.dataAno || ''}
                onChange={handleChange}
                placeholder="Ano"
                maxLength="2"
                className="w-16 px-3 py-2 rounded-lg border border-slate-300 text-center text-sm font-mono"
              />
            </div>
          </div>

          <p className="text-xs text-slate-500 italic bg-slate-50 p-2.5 rounded-lg border border-slate-200">
            <strong>Nota:</strong> Em caso de assinatura digital (ICP-Brasil ou GOV.BR), o campo físico de assinatura na ficha não se faz necessário.
          </p>
        </section>
        )}

        {/* NAVEGAÇÃO SEQUENCIAL ENTRE AS ETAPAS */}
        <div className="pt-6 border-t border-slate-200 flex flex-col-reverse sm:flex-row items-center justify-between gap-3">
          {currentStep > 1 ? (
            <button
              type="button"
              onClick={onPrevStep}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 transition"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Etapa Anterior</span>
            </button>
          ) : (
            <div className="hidden sm:block" />
          )}

          {currentStep < totalSteps ? (
            <button
              type="button"
              onClick={onNextStep}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-bold rounded-xl bg-sky-600 hover:bg-sky-500 text-white transition shadow-md shadow-sky-900/15 active:scale-95"
            >
              <span>Próxima Etapa ({currentStep + 1} de {totalSteps})</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onNextStep}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-bold rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white transition shadow-md shadow-emerald-900/20 active:scale-95"
            >
              <Eye className="w-4 h-4" />
              <span>Concluir e Pré-visualizar Ficha</span>
            </button>
          )}
        </div>
      </form>
    </div>
  )
}
