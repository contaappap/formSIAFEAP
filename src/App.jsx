import React, { useState, useRef } from 'react'
import { SiafeForm } from './components/SiafeForm'
import { FichaDocument } from './components/FichaDocument'
import { generatePDF, printDocument } from './utils/pdfGenerator'
import { validateSiafeForm } from './utils/validators'
import { UGS_LIST } from './utils/ugsParser'
import { 
  CheckCircle, 
  Printer, 
  Eye, 
  FileText, 
  AlertCircle,
  ZoomIn,
  ZoomOut,
  Download,
  Send,
  X,
  FileCheck
} from 'lucide-react'

export const App = () => {
  const printRef = useRef(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [activeTab, setActiveTab] = useState('split') // 'form', 'preview', 'split'
  const [previewScale, setPreviewScale] = useState(0.85)
  const [successMessage, setSuccessMessage] = useState('')
  const [errors, setErrors] = useState({})
  const [showFinalModal, setShowFinalModal] = useState(false)

  // Obter data atual para padrão
  const hoje = new Date()
  const meses = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro']

  const initialData = {
    unidadeGestora: '',
    codigoUG: '',
    endereco: '',
    foneOrgao: '',
    nome: '',
    foneServidor: '',
    cpf: '',
    email: '',
    cargo: '',
    situacaoFuncional: 'efetivo',
    situacaoOutra: '',
    perfis: ['1'],
    perfil: '1',
    perfilOutro: '',
    tipoAcessoUG: 'uma',
    acessoUGUnica: '',
    acessoUGMultiplas: '',
    siplagYears: [],
    siafeYears: ['2024', '2025', '2026'],
    gestorNome: '',
    gestorCargo: '',
    dataDia: String(hoje.getDate()).padStart(2, '0'),
    dataMes: meses[hoje.getMonth()],
    dataAno: String(hoje.getFullYear()).slice(-2)
  }

  const [formData, setFormData] = useState(initialData)

  const handleFillDemo = () => {
    const demoUG = UGS_LIST.find((u) => u.codigo === '140101') || UGS_LIST[0]
    setFormData({
      unidadeGestora: demoUG ? demoUG.labelFicha : 'SEFAZ - SECRETARIA DE ESTADO DA FAZENDA',
      codigoUG: demoUG ? demoUG.codigo : '140101',
      endereco: 'Av. Raimundo Álvares da Costa, nº 555 - Centro, Macapá-AP',
      foneOrgao: '(96) 3212-1000',
      nome: 'PAULO SILVA DOS SANTOS',
      foneServidor: '(96) 99188-4422',
      cpf: '741.852.963-00',
      email: 'paulo.santos@sefaz.ap.gov.br',
      cargo: 'Auditor da Receita Estadual',
      situacaoFuncional: 'efetivo',
      situacaoOutra: '',
      perfis: ['1', '3_direta'],
      perfil: '3_direta',
      perfilOutro: '',
      tipoAcessoUG: 'uma',
      acessoUGUnica: demoUG ? demoUG.codigo : '140101',
      acessoUGMultiplas: '',
      siplagYears: ['2018', '2019'],
      siafeYears: ['2024', '2025', '2026'],
      gestorNome: 'JESUS DE NAZARÉ ALMEIDA PEREIRA',
      gestorCargo: 'Secretário de Estado da Fazenda',
      dataDia: String(hoje.getDate()).padStart(2, '0'),
      dataMes: meses[hoje.getMonth()],
      dataAno: String(hoje.getFullYear()).slice(-2)
    })
    setErrors({})
    setSuccessMessage('Dados de exemplo válidos preenchidos com sucesso!')
    setTimeout(() => setSuccessMessage(''), 4000)
  }

  const handleReset = () => {
    if (window.confirm('Deseja realmente limpar todos os campos do formulário?')) {
      setFormData(initialData)
      setErrors({})
    }
  }

  const handleClearError = (campo) => {
    setErrors(prev => {
      if (!prev[campo]) return prev
      const updated = { ...prev }
      delete updated[campo]
      return updated
    })
  }

  // Ação principal de Finalizar com validação completa dos campos
  const handleFinalizar = () => {
    const { isValid, errors: validationErrors } = validateSiafeForm(formData)

    if (!isValid) {
      setErrors(validationErrors)
      // Alterna para a aba do formulário em telas pequenas para que o usuário veja os erros
      setActiveTab('form')
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    setErrors({})
    setShowFinalModal(true)
  }

  const handleDownloadPDF = async () => {
    try {
      setIsGenerating(true)
      const nomeFormatado = (formData.nome || 'Servidor').replace(/[^a-zA-Z0-9]/g, '_')
      const fileName = `Ficha_Cadastramento_SiafeAP_${nomeFormatado}.pdf`
      
      // Gera o PDF vetorial diretamente com os dados preenchidos
      await generatePDF(formData, fileName)

      setSuccessMessage('Ficha oficial baixada com sucesso em PDF!')
      setShowFinalModal(false)
      setTimeout(() => setSuccessMessage(''), 5000)
    } catch (error) {
      console.error('Erro ao gerar PDF:', error)
      alert('Houve um problema ao gerar o PDF. Você também pode utilizar o botão "Imprimir" para salvar como PDF nativo.')
    } finally {
      setIsGenerating(false)
    }
  }

  // Identificação inteligente dos órgãos de destino
  const getDestinatarios = (perfis = []) => {
    const list = []
    const hasSeplan = perfis.some(p => ['1', '2', '5', '6', '7'].includes(p))
    const hasSefaz = perfis.some(p => ['1', '3_direta', '3_indireta', '8', '9'].includes(p))
    const hasCge = perfis.some(p => p === '4')

    if (hasSeplan) list.push('SEPLAN (Secretaria de Planejamento)')
    if (hasSefaz) list.push('SEFAZ (Secretaria da Fazenda)')
    if (hasCge) list.push('CGE (Controladoria Geral do Estado)')

    return list
  }

  const destinatarios = getDestinatarios(formData.perfis || [formData.perfil])

  return (
    <div className="min-h-screen flex flex-col bg-slate-100">
      {/* NAVBAR SUPERIOR */}
      <header className="bg-slate-900 text-white shadow-md sticky top-0 z-30 no-print">
        <div className="max-w-[1700px] mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-white/10 p-2 rounded-lg border border-white/20 flex items-center justify-center">
              <FileText className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-base md:text-lg leading-none">Siafe-AP</h1>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-2 py-0.5 rounded">
                  Ficha Oficial
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block mt-0.5">
                Solicitação de Acesso e Emissão Oficial em PDF • Amapá
              </p>
            </div>
          </div>

          {/* BOTÕES DE AÇÃO PRINCIPAIS */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Controles de alternância em telas pequenas */}
            <div className="xl:hidden flex rounded-lg bg-slate-800 p-1 border border-slate-700">
              <button
                type="button"
                onClick={() => setActiveTab('form')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition ${
                  activeTab === 'form' ? 'bg-sky-600 text-white' : 'text-slate-300 hover:text-white'
                }`}
              >
                Formulário
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('preview')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition ${
                  activeTab === 'preview' ? 'bg-sky-600 text-white' : 'text-slate-300 hover:text-white'
                }`}
              >
                Ver Ficha
              </button>
            </div>

            {/* Imprimir */}
            <button
              type="button"
              onClick={printDocument}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs md:text-sm font-semibold rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 transition shadow-sm"
              title="Imprimir ou Salvar em PDF pelo navegador (Ctrl+P)"
            >
              <Printer className="w-4 h-4 text-slate-400" />
              <span className="hidden sm:inline">Imprimir</span>
            </button>

            {/* BOTÃO FINALIZAR (TRANSFORMADO) */}
            <button
              type="button"
              disabled={isGenerating}
              onClick={handleFinalizar}
              className="inline-flex items-center gap-2 px-5 py-2 text-xs md:text-sm font-bold rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white transition shadow-lg shadow-emerald-950/40 active:scale-95 disabled:opacity-50"
            >
              <FileCheck className="w-4 h-4" />
              <span>Finalizar</span>
            </button>
          </div>
        </div>
      </header>

      {/* AVISO DE SUCESSO FLUTUANTE */}
      {successMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-600 text-white px-5 py-3.5 rounded-xl shadow-2xl flex items-center gap-3 animate-bounce">
          <CheckCircle className="w-5 h-5 text-emerald-200 shrink-0" />
          <span className="text-sm font-semibold">{successMessage}</span>
        </div>
      )}

      {/* CONTEÚDO PRINCIPAL */}
      <main className="flex-1 max-w-[1700px] w-full mx-auto p-4 md:p-6 no-print">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          
          {/* COLUNA ESQUERDA: FORMULÁRIO */}
          <div className={`xl:col-span-7 ${activeTab === 'preview' ? 'hidden xl:block' : 'block'}`}>
            <SiafeForm 
              formData={formData} 
              setFormData={setFormData} 
              onFillDemo={handleFillDemo}
              onReset={handleReset}
              errors={errors}
              onClearError={handleClearError}
            />

            {/* BOTÃO FINALIZAR NO FINAL DO FORMULÁRIO */}
            <div className="mt-6 p-4 bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-xs text-slate-500 text-center sm:text-left">
                Ao clicar em <strong>Finalizar</strong>, os dados obrigatórios serão validados e a ficha oficial estará pronta para download em PDF.
              </div>
              <button
                type="button"
                onClick={handleFinalizar}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-bold rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white transition shadow-md shadow-emerald-900/20 active:scale-95"
              >
                <FileCheck className="w-4 h-4" />
                <span>Finalizar Solicitação</span>
              </button>
            </div>
          </div>

          {/* COLUNA DIREITA: PREVIEW DA FICHA OFICIAL A4 */}
          <div className={`xl:col-span-5 ${activeTab === 'form' ? 'hidden xl:block' : 'block'}`}>
            <div className="bg-slate-800 rounded-2xl p-4 shadow-xl border border-slate-700 sticky top-20">
              
              {/* Barra de Ferramentas do Preview */}
              <div className="flex items-center justify-between text-white pb-3 border-b border-slate-700 mb-3 text-xs">
                <div className="flex items-center gap-2">
                  <Eye className="w-4 h-4 text-cyan-400" />
                  <span className="font-bold">Pré-visualização da Ficha Oficial A4</span>
                  <span className="text-[10px] bg-slate-700 text-slate-300 px-2 py-0.5 rounded-full font-mono">
                    {Math.round(previewScale * 100)}%
                  </span>
                </div>
                
                {/* Controles de Zoom */}
                <div className="flex items-center gap-1.5 bg-slate-900 px-2 py-1 rounded-lg border border-slate-700">
                  <button
                    type="button"
                    onClick={() => setPreviewScale(prev => Math.max(0.5, prev - 0.1))}
                    className="p-1 hover:text-cyan-400 text-slate-400 transition"
                    title="Diminuir Zoom"
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewScale(0.85)}
                    className="px-1.5 py-0.5 text-[10px] font-mono hover:text-cyan-400 text-slate-300"
                    title="Redefinir Zoom"
                  >
                    Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewScale(prev => Math.min(1.2, prev + 0.1))}
                    className="p-1 hover:text-cyan-400 text-slate-400 transition"
                    title="Aumentar Zoom"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Contêiner de Visualização com Scroll */}
              <div className="overflow-x-auto overflow-y-auto max-h-[calc(100vh-190px)] rounded-xl bg-slate-900/60 p-3 flex justify-center">
                <div 
                  style={{ 
                    transform: `scale(${previewScale})`,
                    transformOrigin: 'top center',
                    marginBottom: `${(previewScale - 1) * 1120}px`
                  }}
                  className="transition-transform duration-150"
                >
                  <FichaDocument data={formData} id="ficha-preview-tela" />
                </div>
              </div>

              {/* Botões Rápidos abaixo do preview */}
              <div className="mt-4 pt-3 border-t border-slate-700 flex items-center justify-between gap-3">
                <span className="text-[11px] text-slate-400">
                  Visualização em tempo real da folha A4 oficial.
                </span>
                <button
                  type="button"
                  onClick={handleFinalizar}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white transition shadow-sm"
                >
                  <FileCheck className="w-3.5 h-3.5" />
                  Finalizar
                </button>
              </div>
            </div>
          </div>

        </div>
      </main>

      {/* MODAL DE FINALIZAÇÃO E CONFIRMAÇÃO */}
      {showFinalModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in no-print">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="bg-gradient-to-r from-emerald-700 to-teal-800 p-5 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <CheckCircle className="w-6 h-6 text-emerald-300" />
                <div>
                  <h3 className="font-bold text-lg leading-tight">Solicitação Concluída!</h3>
                  <p className="text-xs text-emerald-100">Todos os dados foram validados com sucesso.</p>
                </div>
              </div>
              <button 
                type="button"
                onClick={() => setShowFinalModal(false)}
                className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2">
                <div>
                  <span className="text-slate-500">Servidor:</span>{' '}
                  <strong className="text-slate-900 uppercase">{formData.nome}</strong>
                </div>
                <div>
                  <span className="text-slate-500">CPF:</span>{' '}
                  <strong className="text-slate-900 font-mono">{formData.cpf}</strong>
                </div>
                <div>
                  <span className="text-slate-500">Unidade Gestora:</span>{' '}
                  <strong className="text-slate-900">{formData.unidadeGestora}</strong>
                </div>
                <div>
                  <span className="text-slate-500">Perfis Selecionados:</span>{' '}
                  <strong className="text-slate-900">{formData.perfis?.length || 1} perfil(is)</strong>
                </div>
              </div>

              {destinatarios.length > 0 && (
                <div className="bg-sky-50 border border-sky-200 p-3 rounded-xl text-sky-900">
                  <span className="font-bold block mb-1">Encaminhamento da Solicitação:</span>
                  <ul className="list-disc list-inside space-y-0.5 ml-1">
                    {destinatarios.map((orgao, idx) => (
                      <li key={idx} className="font-semibold">{orgao}</li>
                    ))}
                  </ul>
                </div>
              )}

              <p className="text-slate-600 leading-relaxed">
                Clique no botão abaixo para baixar a <strong>Ficha de Cadastramento oficial em formato PDF</strong> pronta para assinatura e protocolo.
              </p>

              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  disabled={isGenerating}
                  onClick={handleDownloadPDF}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-xs sm:text-sm font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-900/20 transition disabled:opacity-50"
                >
                  {isGenerating ? (
                    <>
                      <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      <span>Gerando PDF Nítido...</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" />
                      <span>Baixar Ficha em PDF</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowFinalModal(false)
                    printDocument()
                  }}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl text-xs sm:text-sm font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 transition"
                >
                  <Printer className="w-4 h-4" />
                  <span>Imprimir Direto</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className="bg-slate-900 text-slate-400 py-6 text-center text-xs border-t border-slate-800 no-print mt-12">
        <div className="max-w-7xl mx-auto px-4 space-y-1">
          <p className="font-medium text-slate-300">
            Sistema Integrado de Planejamento e Administração Financeira do Estado do Amapá – Siafe-AP
          </p>
          <p className="text-slate-500 text-[11px]">
            SEPLAN (Secretaria de Estado do Planejamento) • SEFAZ (Secretaria de Estado da Fazenda) • CGE (Controladoria Geral do Estado)
          </p>
        </div>
      </footer>

      {/* ELEMENTO DEDICADO EXCLUSIVAMENTE PARA IMPRESSÃO NATIVA DO NAVEGADOR (Ctrl+P) */}
      <div id="ficha-para-impressao" className="hidden print:block">
        <FichaDocument data={formData} id="ficha-para-impressao-doc" />
      </div>
    </div>
  )
}
