import { jsPDF } from 'jspdf'

const BRASAO_IMAGE_URL = new URL('../assets/brasao-amapa.webp', import.meta.url).href

const renderBrasaoToPng = () => {
  return new Promise((resolve) => {
    try {
      if (typeof Image === 'undefined' || typeof document === 'undefined') {
        resolve(null)
        return
      }
      const img = new Image()
      img.crossOrigin = 'anonymous'
      img.onload = () => {
        try {
          const w = img.naturalWidth || 120
          const h = img.naturalHeight || 139
          const scale = 4
          const canvas = document.createElement('canvas')
          canvas.width = w * scale
          canvas.height = h * scale
          const ctx = canvas.getContext('2d')
          ctx.imageSmoothingEnabled = true
          ctx.imageSmoothingQuality = 'high'
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
          resolve({
            dataUrl: canvas.toDataURL('image/png'),
            aspectRatio: w / h,
          })
        } catch {
          resolve(null)
        }
      }
      img.onerror = () => resolve(null)
      img.src = BRASAO_IMAGE_URL
    } catch {
      resolve(null)
    }
  })
}

// Quebra e desenha trechos com estilos mistos (negrito / normal / sublinhado) sem sobrepor texto
const layoutInlineRuns = (doc, runs, maxW, fontSize) => {
  doc.setFontSize(fontSize)
  const lines = [[]]
  let currentLineW = 0

  for (const run of runs) {
    const style = run.bold ? 'bold' : run.italic ? 'italic' : 'normal'
    doc.setFont('helvetica', style)

    const rawText = String(run.text ?? '')
    // Divide preservando espaços para quebra natural de palavras
    const tokens = rawText.split(/(\s+)/).filter((t) => t.length > 0)

    for (const token of tokens) {
      const isSpace = /^\s+$/.test(token)
      const tokenW = doc.getTextWidth(token)

      if (!isSpace && currentLineW > 0 && currentLineW + tokenW > maxW) {
        lines.push([])
        currentLineW = 0
      }

      if (isSpace && currentLineW === 0) {
        continue
      }

      lines[lines.length - 1].push({
        text: token,
        width: tokenW,
        bold: Boolean(run.bold),
        italic: Boolean(run.italic),
        underline: Boolean(run.underline),
      })
      currentLineW += tokenW
    }
  }

  // Remove espaços finais e mescla segmentos adjacentes com o mesmo estilo para espaçamento nativo perfeito
  const mergedLines = lines.map((line) => {
    while (line.length > 0 && /^\s+$/.test(line[line.length - 1].text)) {
      line.pop()
    }
    const merged = []
    for (const seg of line) {
      const prev = merged[merged.length - 1]
      if (
        prev &&
        prev.bold === seg.bold &&
        prev.italic === seg.italic &&
        prev.underline === seg.underline
      ) {
        prev.text += seg.text
        prev.width += seg.width
      } else {
        merged.push({ ...seg })
      }
    }
    return merged
  })

  return mergedLines
}

const drawInlineLines = (doc, lines, x, startY, lineH, fontSize) => {
  doc.setFontSize(fontSize)
  lines.forEach((line, idx) => {
    const baselineY = startY + idx * lineH
    let curX = x
    for (const seg of line) {
      const style = seg.bold ? 'bold' : seg.italic ? 'italic' : 'normal'
      doc.setFont('helvetica', style)
      doc.text(seg.text, curX, baselineY)
      if (seg.underline && seg.text.trim().length > 0) {
        doc.setLineWidth(0.2)
        doc.line(curX, baselineY + 0.75, curX + seg.width, baselineY + 0.75)
      }
      curX += seg.width
    }
  })
}

const drawSectionHeader = (doc, x, y, w, h, title, align = 'center', fontSize = 8.5) => {
  doc.setFillColor(229, 231, 235) // #e5e7eb
  doc.setDrawColor(0, 0, 0)
  doc.setLineWidth(0.25)
  doc.rect(x, y, w, h, 'FD')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(fontSize)
  doc.setTextColor(0, 0, 0)
  if (align === 'center') {
    doc.text(title, x + w / 2, y + h / 2, { align: 'center', baseline: 'middle' })
  } else {
    doc.text(title, x + 2, y + h / 2, { baseline: 'middle' })
  }
}

export const createFichaPDF = async (data) => {
  if (!data || typeof data !== 'object') {
    throw new Error('Dados do formulário não informados para geração do PDF.')
  }

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  })

  const LEFT = 10
  const RIGHT = 200
  const W = RIGHT - LEFT // 190 mm

  const perfis = Array.isArray(data.perfis)
    ? data.perfis
    : data.perfil
      ? [data.perfil]
      : []
  const hasPerfil = (id) => perfis.includes(id)
  const siplagYears = data.siplagYears || []
  const siafeYears = data.siafeYears || []

  docDefaults(pdf)

  // 1. CABEÇALHO SUPERIOR
  const brasao = await renderBrasaoToPng()
  if (brasao?.dataUrl) {
    const imgH = 13.5
    const imgW = imgH * (brasao.aspectRatio || 120 / 139)
    const imgX = 105 - imgW / 2
    pdf.addImage(brasao.dataUrl, 'PNG', imgX, 4.5, imgW, imgH)
  }

  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(10.5)
  pdf.setTextColor(0, 0, 0)
  pdf.text('SEPLAN   |   SEFAZ   |   CGE', LEFT, 16.5)

  // Texto abaixo do Brasão
  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(8.5)
  pdf.text('AMAPÁ', 105, 21.5, { align: 'center' })
  pdf.setFontSize(5.8)
  pdf.setTextColor(51, 51, 51)
  pdf.text('GOVERNO DO ESTADO', 105, 24.0, { align: 'center' })
  pdf.setTextColor(0, 0, 0)

  // Badge SiafeAP
  const badgeW = 27
  const badgeH = 8.2
  const badgeX = RIGHT - badgeW
  const badgeY = 11.2
  pdf.setFillColor(13, 92, 150) // #0d5c96
  pdf.roundedRect(badgeX, badgeY, badgeW, badgeH, 1.3, 1.3, 'F')
  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(13)
  const siafeW = pdf.getTextWidth('Siafe')
  const apW = pdf.getTextWidth('AP')
  const badgeTextX = badgeX + (badgeW - (siafeW + apW + 0.5)) / 2
  const badgeCenterY = badgeY + badgeH / 2
  pdf.setTextColor(255, 255, 255)
  pdf.text('Siafe', badgeTextX, badgeCenterY, { baseline: 'middle' })
  pdf.setTextColor(0, 194, 203) // #00c2cb
  pdf.text('AP', badgeTextX + siafeW + 0.5, badgeCenterY, { baseline: 'middle' })
  pdf.setTextColor(0, 0, 0)

  // Linha divisória abaixo do cabeçalho
  pdf.setLineWidth(0.35)
  pdf.line(LEFT, 24.2, RIGHT, 24.2)

  // TÍTULOS
  let y = 27.8
  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(9.5)
  pdf.text(
    'Sistema Integrado de Planejamento e Administração Financeira do Estado do Amapá \u2013 Siafe-AP',
    105,
    y,
    { align: 'center' }
  )

  y += 4.6
  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(10)
  pdf.text('FICHA DE CADASTRAMENTO', LEFT, y)

  y += 1.5

  // Helper para desenhar uma linha de 2 colunas com altura dinâmica
  const drawTwoColRow = (col1Runs, col2Runs, w1, fontSize = 8, lineH = 3.3, minH = 5.6) => {
    const w2 = W - w1
    const padX = 2
    const l1 = layoutInlineRuns(pdf, col1Runs, w1 - padX * 2, fontSize)
    const l2 = layoutInlineRuns(pdf, col2Runs, w2 - padX * 2, fontSize)
    const maxLines = Math.max(l1.length, l2.length, 1)
    const rowH = Math.max(minH, maxLines * lineH + 2.1)

    pdf.setLineWidth(0.25)
    pdf.rect(LEFT, y, w1, rowH)
    pdf.rect(LEFT + w1, y, w2, rowH)

    const textStartY = y + 3.7
    drawInlineLines(pdf, l1, LEFT + padX, textStartY, lineH, fontSize)
    drawInlineLines(pdf, l2, LEFT + w1 + padX, textStartY, lineH, fontSize)

    y += rowH
  }

  const drawFullRow = (runs, fontSize = 8, lineH = 3.3, minH = 5.6) => {
    const padX = 2
    const lines = layoutInlineRuns(pdf, runs, W - padX * 2, fontSize)
    const rowH = Math.max(minH, lines.length * lineH + 2.1)

    pdf.setLineWidth(0.25)
    pdf.rect(LEFT, y, W, rowH)

    const textStartY = y + 3.7
    drawInlineLines(pdf, lines, LEFT + padX, textStartY, lineH, fontSize)

    y += rowH
  }

  // 2. BLOCO 1: IDENTIFICAÇÃO DO ÓRGÃO
  drawSectionHeader(pdf, LEFT, y, W, 4.6, 'IDENTIFICAÇÃO DO ÓRGÃO', 'center', 8.5)
  y += 4.6

  const colLeftW = 133 // 70%
  drawTwoColRow(
    [
      { text: '*Unidade Gestora: ', bold: true },
      { text: data.unidadeGestora || '' },
    ],
    [
      { text: 'Código UG: ', bold: true },
      { text: data.codigoUG || '' },
    ],
    colLeftW
  )
  drawTwoColRow(
    [
      { text: 'Endereço: ', bold: true },
      { text: data.endereco || '' },
    ],
    [
      { text: 'Fone: ', bold: true },
      { text: data.foneOrgao || '' },
    ],
    colLeftW
  )

  y += 1.6

  // 3. BLOCO 2: IDENTIFICAÇÃO FUNCIONAL DO SERVIDOR
  drawSectionHeader(pdf, LEFT, y, W, 4.6, 'IDENTIFICAÇÃO FUNCIONAL DO SERVIDOR', 'center', 8.5)
  y += 4.6

  drawTwoColRow(
    [
      { text: '*Nome: ', bold: true },
      { text: (data.nome || '').toUpperCase() },
    ],
    [
      { text: 'Fone: ', bold: true },
      { text: data.foneServidor || '' },
    ],
    colLeftW
  )

  // Linha CPF (42%) e E-mail (58%) para dar espaço confortável ao e-mail
  drawTwoColRow(
    [
      { text: '*CPF: ', bold: true },
      { text: data.cpf || '' },
    ],
    [
      { text: '*E-mail: ', bold: true },
      { text: data.email || '' },
    ],
    80
  )

  drawFullRow([
    { text: 'Cargo/Função: ', bold: true },
    { text: data.cargo || '' },
  ])

  // Situação Funcional (2 linhas organizadas dentro da célula)
  const sitH = 9.4
  pdf.setLineWidth(0.25)
  pdf.rect(LEFT, y, W, sitH)
  const sitLine1 = [
    { text: 'Situação Funcional:   ', bold: true },
    { text: `(${data.situacaoFuncional === 'efetivo' ? 'X' : ' '}) Efetivo     ` },
    { text: `(${data.situacaoFuncional === 'comissionado' ? 'X' : ' '}) Cargo Comissionado     ` },
    { text: `(${data.situacaoFuncional === 'contrato' ? 'X' : ' '}) Contrato Administrativo` },
  ]
  const sitLine2 = [
    { text: `(${data.situacaoFuncional === 'outra' ? 'X' : ' '}) Outra, favor informar: ` },
    {
      text:
        data.situacaoFuncional === 'outra' && data.situacaoOutra
          ? data.situacaoOutra
          : '____________________________',
      underline: true,
    },
  ]
  drawInlineLines(pdf, layoutInlineRuns(pdf, sitLine1, W - 4, 8), LEFT + 2, y + 3.5, 3.3, 8)
  drawInlineLines(pdf, layoutInlineRuns(pdf, sitLine2, W - 36, 8), LEFT + 33, y + 7.6, 3.3, 8)
  y += sitH

  // OBS Servidor
  y += 3.0
  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(7.1)
  pdf.text(
    'OBS: *O Nome, CPF e E-mail tem que estar legíveis, são com essas informações que o sistema vai gerar a senha.',
    LEFT,
    y
  )
  y += 1.4

  // 4. BLOCO 3: PERFIL DE FUNCIONALIDADE
  const perfilCol1W = 98
  const perfilCol2W = W - perfilCol1W // 92
  const perfilLabelW = 36

  // Cabeçalho da tabela de perfis
  pdf.setFillColor(229, 231, 235)
  pdf.setLineWidth(0.25)
  pdf.rect(LEFT, y, perfilCol1W, 4.8, 'FD')
  pdf.rect(LEFT + perfilCol1W, y, perfilCol2W, 4.8, 'FD')
  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(7.8)
  pdf.text('Marque o Perfil de Funcionalidade de acordo com a função:', LEFT + 2, y + 2.4, {
    baseline: 'middle',
  })
  pdf.text('Resumo da função', LEFT + perfilCol1W + 2, y + 2.4, { baseline: 'middle' })
  y += 4.8

  const drawPerfilRow = (label, optionRuns, summaryText) => {
    const padX = 1.8
    const optX = LEFT + perfilLabelW + 1.5
    const optW = perfilCol1W - perfilLabelW - 3
    const sumX = LEFT + perfilCol1W + padX
    const sumW = perfilCol2W - padX * 2

    const optLines = layoutInlineRuns(pdf, optionRuns, optW, 7.5)
    pdf.setFont('helvetica', 'normal')
    pdf.setFontSize(7.0)
    const sumLines = pdf.splitTextToSize(summaryText, sumW)

    const labelLines = pdf.splitTextToSize(label, perfilLabelW - 2)
    const maxH = Math.max(
      5.3,
      optLines.length * 3.0 + 1.9,
      sumLines.length * 2.75 + 1.9,
      labelLines.length * 3.0 + 1.9
    )

    pdf.setLineWidth(0.25)
    pdf.rect(LEFT, y, perfilCol1W, maxH)
    pdf.rect(LEFT + perfilCol1W, y, perfilCol2W, maxH)

    // Label à esquerda
    pdf.setFont('helvetica', 'bold')
    pdf.setFontSize(7.5)
    const labelStartY = y + (maxH - (labelLines.length - 1) * 3.0) / 2 + 0.8
    labelLines.forEach((ln, i) => {
      pdf.text(ln, LEFT + padX, labelStartY + i * 3.0)
    })

    // Opção (X)
    const optStartY = y + (maxH - (optLines.length - 1) * 3.0) / 2 + 0.8
    drawInlineLines(pdf, optLines, optX, optStartY, 3.0, 7.5)

    // Resumo da função
    pdf.setFont('helvetica', 'normal')
    pdf.setFontSize(7.0)
    const sumStartY = y + (maxH - (sumLines.length - 1) * 2.75) / 2 + 0.7
    sumLines.forEach((ln, i) => {
      pdf.text(ln, sumX, sumStartY + i * 2.75)
    })

    y += maxH
  }

  drawPerfilRow(
    '1 - Consulta',
    [{ text: `(${hasPerfil('1') ? 'X' : ' '}) Consulta` }],
    'Consulta todas as funcionalidades operacionais do Sistema de acordo com a definição de sua(s) UG(s)'
  )

  drawPerfilRow(
    '2 - Planejamento',
    [{ text: `(${hasPerfil('2') ? 'X' : ' '}) NSP ou ADINS` }],
    'O usuário pode consultar e executar todas as funções de Planejamento como elaboração do PPA, LOA, fazer enquadramento da despesa, alteração de QDD, solicitação de créditos adicionais entre outras funções do planejamento.'
  )

  // Item 3 - Execução (Bloco duplo com label unificado à esquerda)
  {
    const padX = 1.8
    const optX = LEFT + perfilLabelW + 1.5
    const optW = perfilCol1W - perfilLabelW - 3
    const sumX = LEFT + perfilCol1W + padX
    const sumW = perfilCol2W - padX * 2

    const opt1L = layoutInlineRuns(
      pdf,
      [{ text: `(${hasPerfil('3_direta') ? 'X' : ' '}) Execução Orçamentária` }],
      optW,
      7.6
    )
    const opt1SubL = layoutInlineRuns(
      pdf,
      [{ text: '     (Administração ' }, { text: 'Direta', underline: true }, { text: ')' }],
      optW,
      7.6
    )
    const opt2L = layoutInlineRuns(
      pdf,
      [{ text: `(${hasPerfil('3_indireta') ? 'X' : ' '}) Execução Financeira` }],
      optW,
      7.6
    )
    const opt2SubL = layoutInlineRuns(
      pdf,
      [{ text: '     (Administração ' }, { text: 'Indireta', underline: true }, { text: ')' }],
      optW,
      7.6
    )

    pdf.setFont('helvetica', 'normal')
    pdf.setFontSize(7.0)
    const sum1Lines = pdf.splitTextToSize(
      'O usuário pode consultar e executar todas as funções de Execução Financeira da Administração DIRETA como Empenhar(NE), Liquidar(NL) e fazer a Programação de Desembolso (PD).',
      sumW
    )
    const sum2Lines = pdf.splitTextToSize(
      'O usuário pode consultar e executar todas as funções de Execução Financeira da Administração INDIRETA como Empenhar(NE), Liquidar(NL), fazer Programação de Desembolso (PD) e Ordem Bancária(OB) transmitir pagamento.',
      sumW
    )

    const h1 = Math.max(8.8, sum1Lines.length * 2.75 + 1.9)
    const h2 = Math.max(9.6, sum2Lines.length * 2.75 + 1.9)

    pdf.setLineWidth(0.25)
    // Contorno externo do bloco 3 esquerdo (mesclado)
    pdf.rect(LEFT, y, perfilCol1W, h1 + h2)
    // Linha divisória horizontal apenas após o rótulo "3 - Execução"
    pdf.setDrawColor(160, 160, 160)
    pdf.line(LEFT + perfilLabelW, y + h1, LEFT + perfilCol1W, y + h1)
    pdf.setDrawColor(0, 0, 0)

    // Caixas da coluna direita (separadas)
    pdf.rect(LEFT + perfilCol1W, y, perfilCol2W, h1)
    pdf.rect(LEFT + perfilCol1W, y + h1, perfilCol2W, h2)

    // Label "3 - Execução" centralizado verticalmente na parte esquerda
    pdf.setFont('helvetica', 'bold')
    pdf.setFontSize(7.5)
    pdf.text('3 - Execução', LEFT + padX, y + 4.6)

    // Opção 3 Direta
    drawInlineLines(pdf, opt1L, optX, y + 3.5, 3.0, 7.5)
    drawInlineLines(pdf, opt1SubL, optX, y + 6.7, 3.0, 7.5)

    // Opção 3 Indireta
    drawInlineLines(pdf, opt2L, optX, y + h1 + 3.5, 3.0, 7.5)
    drawInlineLines(pdf, opt2SubL, optX, y + h1 + 6.7, 3.0, 7.5)

    // Resumo Direta
    pdf.setFont('helvetica', 'normal')
    pdf.setFontSize(7.0)
    const s1Start = y + (h1 - (sum1Lines.length - 1) * 2.75) / 2 + 0.7
    sum1Lines.forEach((ln, i) => pdf.text(ln, sumX, s1Start + i * 2.75))

    // Resumo Indireta
    const s2Start = y + h1 + (h2 - (sum2Lines.length - 1) * 2.75) / 2 + 0.7
    sum2Lines.forEach((ln, i) => pdf.text(ln, sumX, s2Start + i * 2.75))

    y += h1 + h2
  }

  drawPerfilRow(
    '4 - Contrato e Convênio',
    [{ text: `(${hasPerfil('4') ? 'X' : ' '}) Cadastro de Contrato e Convênio` }],
    'Permite cadastro e acompanhamento de Contrato e Convênio'
  )

  drawPerfilRow(
    '5 - Órgãos de Controle',
    [{ text: `(${hasPerfil('5') ? 'X' : ' '}) TCE/AL/TJ/MP` }],
    "Consulta todas as funcionalidades operacionais do Sistema em todas as UG's"
  )

  drawPerfilRow(
    '6 - Acompanhamento',
    [{ text: `(${hasPerfil('6') ? 'X' : ' '}) Planejamento Acompanhamento` }],
    'Permite o cadastro do acompanhamento de Programas e Ações do PPA'
  )

  drawPerfilRow(
    '7 - Emendas Parlamentares',
    [{ text: `(${hasPerfil('7') ? 'X' : ' '}) Cadastro e Controle de Emendas` }],
    'Permite o cadastro, tramitação e controle da execução orçamentária e financeira das emendas parlamentares por autor.'
  )

  drawPerfilRow(
    '8 - Gestor',
    [{ text: `(${hasPerfil('8') ? 'X' : ' '}) Gestor Ordenador de Despesa` }],
    'Permite o cadastro como Ordenador de Despesa da Unidade Gestora que esteja respondendo e seu nome registrado nos documentos contábeis para assinatura.'
  )

  drawPerfilRow(
    '9 - Gerente Financeiro',
    [{ text: `(${hasPerfil('9') ? 'X' : ' '}) Gerente Financeiro` }],
    'Permite o cadastro como Gerente Financeiro da Unidade Gestora que esteja respondendo e seu nome registrado nos documentos contábeis para assinatura.'
  )

  // Item 10 - Outro
  drawFullRow(
    [
      { text: '10 - Outro, favor informar: ', bold: true },
      {
        text:
          hasPerfil('10') && data.perfilOutro
            ? data.perfilOutro
            : '____________________________________________________________________________________________________',
        underline: hasPerfil('10') && Boolean(data.perfilOutro),
      },
    ],
    7.5,
    3.0,
    5.4
  )

  y += 1.2

  // OBS Tramitação
  const obsRuns = [
    { text: 'OBS: ', bold: true },
    { text: 'Quando o perfil escolhido for ' },
    { text: '1, 2, 5, 6 e 7', bold: true },
    { text: ' a solicitação deve ser encaminhada para a ' },
    { text: 'SEPLAN', bold: true },
    { text: ', quando for ' },
    { text: '1, 3, 8 e 9', bold: true },
    { text: ' para a ' },
    { text: 'SEFAZ', bold: true },
    { text: ' e quando a escolha for ' },
    { text: '4', bold: true },
    { text: ' para a ' },
    { text: 'CGE', bold: true },
    { text: '.' },
  ]
  const obsLines = layoutInlineRuns(pdf, obsRuns, W - 4, 7.4)
  const obsBoxH = Math.max(6.8, obsLines.length * 3.1 + 1.9)
  pdf.setFillColor(255, 251, 235) // #fffbeb
  pdf.setDrawColor(209, 213, 219) // #d1d5db
  pdf.setLineWidth(0.25)
  pdf.rect(LEFT, y, W, obsBoxH, 'FD')
  pdf.setDrawColor(0, 0, 0)
  drawInlineLines(pdf, obsLines, LEFT + 2, y + 3.4, 3.1, 7.4)
  y += obsBoxH + 1.6

  // 5. BLOCO 4: UNIDADES GESTORAS PARA ACESSO
  drawSectionHeader(
    pdf,
    LEFT,
    y,
    W,
    4.6,
    'Qual a(s) Unidade Gestora (as) você quer ter acesso?',
    'left',
    8.2
  )
  y += 4.6

  const ugMultiText =
    data.tipoAcessoUG === 'varias' && data.acessoUGMultiplas
      ? data.acessoUGMultiplas
      : '__________________________________________________________________________________________________'
  const ugMultiLines = layoutInlineRuns(
    pdf,
    [{ text: ugMultiText, underline: data.tipoAcessoUG === 'varias' && Boolean(data.acessoUGMultiplas) }],
    W - 10,
    7.8
  )
  const ugBodyH = Math.max(15.5, 11.8 + ugMultiLines.length * 3.2)
  pdf.setLineWidth(0.25)
  pdf.rect(LEFT, y, W, ugBodyH)

  drawInlineLines(
    pdf,
    layoutInlineRuns(
      pdf,
      [
        { text: `(${data.tipoAcessoUG === 'uma' ? 'X' : ' '}) ` },
        { text: 'Uma UG,', bold: true },
        { text: ' favor informar o código da UG: ' },
        {
          text:
            data.tipoAcessoUG === 'uma' && data.acessoUGUnica ? data.acessoUGUnica : '________',
          bold: data.tipoAcessoUG === 'uma' && Boolean(data.acessoUGUnica),
          underline: true,
        },
      ],
      W - 4,
      7.8
    ),
    LEFT + 2,
    y + 3.4,
    3.2,
    7.8
  )

  drawInlineLines(
    pdf,
    layoutInlineRuns(
      pdf,
      [
        { text: `(${data.tipoAcessoUG === 'varias' ? 'X' : ' '}) ` },
        { text: 'Mais de uma UG,', bold: true },
        { text: " favor informar os códigos das UG's:" },
      ],
      W - 4,
      7.8
    ),
    LEFT + 2,
    y + 7.2,
    3.2,
    7.8
  )

  drawInlineLines(pdf, ugMultiLines, LEFT + 6.5, y + 10.6, 3.2, 7.8)

  const todasY = y + 11.0 + ugMultiLines.length * 3.2
  drawInlineLines(
    pdf,
    layoutInlineRuns(
      pdf,
      [
        { text: `(${data.tipoAcessoUG === 'todas' ? 'X' : ' '}) ` },
        { text: "Todas as UG's", bold: true },
      ],
      W - 4,
      7.8
    ),
    LEFT + 2,
    todasY,
    3.2,
    7.8
  )

  y += ugBodyH + 1.6

  // 6. BLOCO 5: EXERCÍCIOS DE ACESSO
  drawSectionHeader(pdf, LEFT, y, W, 4.6, 'Qual o(s) Exercício(s) você quer ter acesso?', 'left', 8.2)
  y += 4.6

  const halfW = W / 2 // 95 mm
  const exBodyH = 13.8
  pdf.setLineWidth(0.25)
  pdf.rect(LEFT, y, halfW, exBodyH)
  pdf.rect(LEFT + halfW, y, halfW, exBodyH)

  // Títulos SIPLAG / SIAFE
  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(7.6)
  pdf.text('VERSÃO SIPLAG', LEFT + halfW / 2, y + 3.3, { align: 'center' })
  pdf.text('VERSÃO SIAFE', LEFT + halfW + halfW / 2, y + 3.3, { align: 'center' })
  pdf.line(LEFT + 1.5, y + 4.5, LEFT + halfW - 1.5, y + 4.5)
  pdf.line(LEFT + halfW + 1.5, y + 4.5, RIGHT - 1.5, y + 4.5)

  const drawYearGrid = (baseX, rows, isSiplag) => {
    const colW = (halfW - 3) / 6
    pdf.setFont('helvetica', 'normal')
    pdf.setFontSize(7.3)
    rows.forEach((row, rIdx) => {
      const rowY = y + 8.0 + rIdx * 4.0
      row.forEach((ano, cIdx) => {
        const checked = isSiplag
          ? siplagYears.includes(ano) || siplagYears.includes('Todos')
          : siafeYears.includes(ano) || (ano !== 'Todos' && siafeYears.includes('Todos'))
        const mark = checked ? 'X' : ' '
        const cellCenterX = baseX + 1.5 + colW * cIdx + colW / 2
        pdf.text(`(${mark}) ${ano}`, cellCenterX, rowY, { align: 'center' })
      })
    })
  }

  drawYearGrid(
    LEFT,
    [
      ['2009', '2010', '2011', '2012', '2013', '2014'],
      ['2015', '2016', '2017', '2018', '2019', 'Todos'],
    ],
    true
  )

  drawYearGrid(
    LEFT + halfW,
    [
      ['2020', '2021', '2022', '2023', '2024', 'Todos'],
      ['2025', '2026'],
    ],
    false
  )

  y += exBodyH + 3.0
  pdf.setFont('helvetica', 'normal')
  pdf.setFontSize(7.1)
  pdf.text('OBS: Você terá acesso aos exercícios com a realidade da versão da época.', LEFT, y)
  y += 1.6

  // 7. BLOCO 6: AUTORIZAÇÃO DO GESTOR
  // Se por inputs extremos estiver muito próximo do fim da página, evita corte
  if (y + 26 > 292) {
    pdf.addPage()
    y = 12
  }

  drawSectionHeader(pdf, LEFT, y, W, 4.6, 'AUTORIZAÇÃO DO GESTOR', 'center', 8.5)
  y += 4.6

  const gestorCol1W = 114 // 60%
  const gestorCol2W = W - gestorCol1W // 76

  drawTwoColRow(
    [
      { text: 'Nome: ', bold: true },
      { text: (data.gestorNome || '').toUpperCase() },
    ],
    [
      { text: 'Cargo: ', bold: true },
      { text: data.gestorCargo || '' },
    ],
    gestorCol1W,
    8,
    3.3,
    5.8
  )

  const signH = 14.2
  pdf.setLineWidth(0.25)
  pdf.rect(LEFT, y, gestorCol1W, signH)
  pdf.rect(LEFT + gestorCol1W, y, gestorCol2W, signH)

  // Data Macapá-Ap
  const dateRuns = [
    { text: 'Macapá-Ap, ' },
    { text: ` ${data.dataDia || '___'} `, bold: true, underline: true },
    { text: ' de ' },
    { text: ` ${data.dataMes || '______________'} `, bold: true, underline: true },
    { text: ' de 20' },
    { text: `${data.dataAno || '__'}`, bold: true, underline: true },
  ]
  drawInlineLines(pdf, layoutInlineRuns(pdf, dateRuns, gestorCol1W - 4, 8), LEFT + 2, y + 11.0, 3.3, 8)

  // Linha de Assinatura do Gestor
  const sigLineStart = LEFT + gestorCol1W + 6
  const sigLineEnd = RIGHT - 6
  const sigLineY = y + 9.0
  pdf.setLineWidth(0.25)
  pdf.line(sigLineStart, sigLineY, sigLineEnd, sigLineY)
  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(7.5)
  pdf.text(
    'Assinatura do Gestor da UG - Órgão',
    LEFT + gestorCol1W + gestorCol2W / 2,
    sigLineY + 3.2,
    { align: 'center' }
  )

  y += signH + 3.2

  // 8. NOTA FINAL (ASSINATURA DIGITAL)
  pdf.setFont('helvetica', 'italic')
  pdf.setFontSize(7.2)
  pdf.setTextColor(75, 85, 99)
  pdf.text('* Em caso de assinatura digital esse campo não se faz necessário.', LEFT, y)
  pdf.setTextColor(0, 0, 0)

  return pdf
}

export const generatePDF = async (data, fileName = 'Ficha_Cadastramento_SiafeAP.pdf') => {
  const pdf = await createFichaPDF(data)
  pdf.save(fileName)
}

function docDefaults(doc) {
  doc.setDrawColor(0, 0, 0)
  doc.setTextColor(0, 0, 0)
  doc.setFont('helvetica', 'normal')
}

export const printDocument = () => {
  window.print()
}
