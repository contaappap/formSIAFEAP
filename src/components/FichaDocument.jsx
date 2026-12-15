import React from 'react'
import { BrasaoAmapa, LogoSiafe } from './Logos'

export const FichaDocument = ({ data, printableRef, id = 'ficha-impressao' }) => {
  // Perfis selecionados
  const perfis = Array.isArray(data.perfis)
    ? data.perfis
    : (data.perfil ? [data.perfil] : [])

  const hasPerfil = (item) => perfis.includes(item)

  // Anos marcados
  const siplagYears = data.siplagYears || []
  const siafeYears = data.siafeYears || []

  const borderStyle = '1px solid #000000'
  const headerBg = '#e5e7eb'

  return (
    <div 
      ref={printableRef}
      id={id} 
      className="ficha-document-root"
      style={{
        width: '794px',
        minHeight: '1120px',
        backgroundColor: '#ffffff',
        color: '#000000',
        fontFamily: 'Arial, Helvetica, sans-serif',
        fontSize: '11px',
        lineHeight: '1.25',
        letterSpacing: '0px',
        wordSpacing: 'normal',
        padding: '24px 30px',
        boxSizing: 'border-box',
        margin: '0 auto',
        position: 'relative'
      }}
    >
      {/* CABEÇALHO SUPERIOR */}
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between', 
        borderBottom: '1px solid #000000', 
        paddingBottom: '4px',
        marginBottom: '6px'
      }}>
        <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#000000', letterSpacing: '1px' }}>
          SEPLAN &nbsp;|&nbsp; SEFAZ &nbsp;|&nbsp; CGE
        </div>
        <div style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
          <BrasaoAmapa />
        </div>
        <div>
          <LogoSiafe />
        </div>
      </div>

      {/* TÍTULO PRINCIPAL */}
      <div style={{ textAlign: 'center', fontWeight: 'bold', fontSize: '12px', margin: '4px 0 2px 0' }}>
        Sistema Integrado de Planejamento e Administração Financeira do Estado do Amapá – Siafe-AP
      </div>
      <div style={{ fontWeight: 'bold', fontSize: '13px', marginBottom: '6px' }}>
        FICHA DE CADASTRAMENTO
      </div>

      {/* 1. IDENTIFICAÇÃO DO ÓRGÃO */}
      <table style={{ 
        width: '100%', 
        borderCollapse: 'separate', 
        borderSpacing: 0, 
        border: borderStyle, 
        marginBottom: '6px',
        fontSize: '10.5px'
      }}>
        <thead>
          <tr style={{ backgroundColor: headerBg }}>
            <th colSpan="2" style={{ 
              borderBottom: borderStyle, 
              padding: '3px 6px', 
              textAlign: 'center', 
              fontWeight: 'bold', 
              fontSize: '11px' 
            }}>
              IDENTIFICAÇÃO DO ÓRGÃO
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style={{ width: '70%', borderBottom: borderStyle, borderRight: borderStyle, padding: '4px 6px', verticalAlign: 'top' }}>
              <strong>*Unidade Gestora:</strong> {data.unidadeGestora || ''}
            </td>
            <td style={{ width: '30%', borderBottom: borderStyle, padding: '4px 6px', verticalAlign: 'top' }}>
              <strong>Código UG:</strong> {data.codigoUG || ''}
            </td>
          </tr>
          <tr>
            <td style={{ borderRight: borderStyle, padding: '4px 6px', verticalAlign: 'top' }}>
              <strong>Endereço:</strong> {data.endereco || ''}
            </td>
            <td style={{ padding: '4px 6px', verticalAlign: 'top' }}>
              <strong>Fone:</strong> {data.foneOrgao || ''}
            </td>
          </tr>
        </tbody>
      </table>

      {/* 2. IDENTIFICAÇÃO FUNCIONAL DO SERVIDOR */}
      <table style={{ 
        width: '100%', 
        borderCollapse: 'separate', 
        borderSpacing: 0, 
        border: borderStyle, 
        marginBottom: '2px',
        fontSize: '10.5px'
      }}>
        <thead>
          <tr style={{ backgroundColor: headerBg }}>
            <th colSpan="2" style={{ 
              borderBottom: borderStyle, 
              padding: '3px 6px', 
              textAlign: 'center', 
              fontWeight: 'bold', 
              fontSize: '11px' 
            }}>
              IDENTIFICAÇÃO FUNCIONAL DO SERVIDOR
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style={{ width: '70%', borderBottom: borderStyle, borderRight: borderStyle, padding: '4px 6px', verticalAlign: 'top' }}>
              <strong>*Nome:</strong> <span style={{ textTransform: 'uppercase' }}>{data.nome || ''}</span>
            </td>
            <td style={{ width: '30%', borderBottom: borderStyle, padding: '4px 6px', verticalAlign: 'top' }}>
              <strong>Fone:</strong> {data.foneServidor || ''}
            </td>
          </tr>
          <tr>
            <td style={{ borderBottom: borderStyle, borderRight: borderStyle, padding: '4px 6px', verticalAlign: 'top' }}>
              <strong>*CPF:</strong> {data.cpf || ''}
            </td>
            <td style={{ borderBottom: borderStyle, padding: '4px 6px', verticalAlign: 'top' }}>
              <strong>*E-mail:</strong> {data.email || ''}
            </td>
          </tr>
          <tr>
            <td colSpan="2" style={{ borderBottom: borderStyle, padding: '4px 6px', verticalAlign: 'top' }}>
              <strong>Cargo/Função:</strong> {data.cargo || ''}
            </td>
          </tr>
          <tr>
            <td colSpan="2" style={{ padding: '4px 6px', verticalAlign: 'top', lineHeight: '1.4' }}>
              <strong style={{ marginRight: '8px' }}>Situação Funcional:</strong>
              <span style={{ marginRight: '14px', whiteSpace: 'nowrap' }}>
                ({data.situacaoFuncional === 'efetivo' ? 'X' : ' '}) Efetivo
              </span>
              <span style={{ marginRight: '14px', whiteSpace: 'nowrap' }}>
                ({data.situacaoFuncional === 'comissionado' ? 'X' : ' '}) Cargo Comissionado
              </span>
              <span style={{ marginRight: '14px', whiteSpace: 'nowrap' }}>
                ({data.situacaoFuncional === 'contrato' ? 'X' : ' '}) Contrato Administrativo
              </span>
              <span style={{ whiteSpace: 'nowrap' }}>
                ({data.situacaoFuncional === 'outra' ? 'X' : ' '}) Outra, favor informar: 
                <span style={{ textDecoration: 'underline', marginLeft: '4px' }}>
                  {data.situacaoFuncional === 'outra' && data.situacaoOutra ? data.situacaoOutra : '____________________'}
                </span>
              </span>
            </td>
          </tr>
        </tbody>
      </table>

      {/* OBSERVAÇÃO SERVIDOR */}
      <div style={{ fontSize: '9px', fontWeight: 'bold', marginBottom: '6px', color: '#000000' }}>
        OBS: *O Nome, CPF e E-mail tem que estar legíveis, são com essas informações que o sistema vai gerar a senha.
      </div>

      {/* 3. PERFIL DE FUNCIONALIDADE */}
      <table style={{ 
        width: '100%', 
        borderCollapse: 'separate', 
        borderSpacing: 0, 
        border: borderStyle, 
        marginBottom: '4px',
        fontSize: '9.5px'
      }}>
        <thead>
          <tr style={{ backgroundColor: headerBg }}>
            <th style={{ width: '52%', borderBottom: borderStyle, borderRight: borderStyle, padding: '3px 6px', textAlign: 'left', fontWeight: 'bold' }}>
              Marque o Perfil de Funcionalidade de acordo com a função:
            </th>
            <th style={{ width: '48%', borderBottom: borderStyle, padding: '3px 6px', textAlign: 'left', fontWeight: 'bold' }}>
              Resumo da função
            </th>
          </tr>
        </thead>
        <tbody>
          {/* 1 - Consulta */}
          <tr>
            <td style={{ borderBottom: borderStyle, borderRight: borderStyle, padding: '3px 6px' }}>
              <span style={{ fontWeight: 'bold', display: 'inline-block', width: '135px' }}>1 - Consulta</span>
              ({hasPerfil('1') ? 'X' : ' '}) Consulta
            </td>
            <td style={{ borderBottom: borderStyle, padding: '3px 6px', fontSize: '9px' }}>
              Consulta todas as funcionalidades operacionais do Sistema de acordo com a definição de sua(s) UG(s)
            </td>
          </tr>

          {/* 2 - Planejamento */}
          <tr>
            <td style={{ borderBottom: borderStyle, borderRight: borderStyle, padding: '3px 6px' }}>
              <span style={{ fontWeight: 'bold', display: 'inline-block', width: '135px' }}>2 - Planejamento</span>
              ({hasPerfil('2') ? 'X' : ' '}) NSP ou ADINS
            </td>
            <td style={{ borderBottom: borderStyle, padding: '3px 6px', fontSize: '9px' }}>
              O usuário pode consultar e executar todas as funções de Planejamento como elaboração do PPA, LOA, fazer enquadramento da despesa, alteração de QDD, solicitação de créditos adicionais entre outras funções do planejamento.
            </td>
          </tr>

          {/* 3 - Execução Direta */}
          <tr>
            <td style={{ borderBottom: borderStyle, borderRight: borderStyle, padding: '3px 6px' }}>
              <span style={{ fontWeight: 'bold', display: 'inline-block', width: '135px' }}>3 - Execução</span>
              ({hasPerfil('3_direta') ? 'X' : ' '}) Execução Orçamentária<br />
              <span style={{ marginLeft: '143px' }}>(Administração <span style={{ textDecoration: 'underline' }}>Direta</span>)</span>
            </td>
            <td style={{ borderBottom: borderStyle, padding: '3px 6px', fontSize: '9px' }}>
              O usuário pode consultar e executar todas as funções de Execução Financeira da Administração DIRETA como Empenhar(NE), Liquidar(NL) e fazer a Programação de Desembolso (PD).
            </td>
          </tr>

          {/* 3 - Execução Indireta */}
          <tr>
            <td style={{ borderBottom: borderStyle, borderRight: borderStyle, padding: '3px 6px' }}>
              <span style={{ fontWeight: 'bold', display: 'inline-block', width: '135px' }}>&nbsp;</span>
              ({hasPerfil('3_indireta') ? 'X' : ' '}) Execução Financeira<br />
              <span style={{ marginLeft: '143px' }}>(Administração <span style={{ textDecoration: 'underline' }}>Indireta</span>)</span>
            </td>
            <td style={{ borderBottom: borderStyle, padding: '3px 6px', fontSize: '9px' }}>
              O usuário pode consultar e executar todas as funções de Execução Financeira da Administração INDIRETA como Empenhar(NE), Liquidar(NL), fazer Programação de Desembolso (PD) e Ordem Bancária(OB) transmitir pagamento.
            </td>
          </tr>

          {/* 4 - Contrato e Convênio */}
          <tr>
            <td style={{ borderBottom: borderStyle, borderRight: borderStyle, padding: '3px 6px' }}>
              <span style={{ fontWeight: 'bold', display: 'inline-block', width: '135px' }}>4 - Contrato e Convênio</span>
              ({hasPerfil('4') ? 'X' : ' '}) Cadastro de Contrato e Convênio
            </td>
            <td style={{ borderBottom: borderStyle, padding: '3px 6px', fontSize: '9px' }}>
              Permite cadastro e acompanhamento de Contrato e Convênio
            </td>
          </tr>

          {/* 5 - Órgãos de Controle */}
          <tr>
            <td style={{ borderBottom: borderStyle, borderRight: borderStyle, padding: '3px 6px' }}>
              <span style={{ fontWeight: 'bold', display: 'inline-block', width: '135px' }}>5 - Órgãos de Controle</span>
              ({hasPerfil('5') ? 'X' : ' '}) TCE/AL/TJ/MP
            </td>
            <td style={{ borderBottom: borderStyle, padding: '3px 6px', fontSize: '9px' }}>
              Consulta todas as funcionalidades operacionais do Sistema em totas as UG`s
            </td>
          </tr>

          {/* 6 - Acompanhamento */}
          <tr>
            <td style={{ borderBottom: borderStyle, borderRight: borderStyle, padding: '3px 6px' }}>
              <span style={{ fontWeight: 'bold', display: 'inline-block', width: '135px' }}>6 - Acompanhamento</span>
              ({hasPerfil('6') ? 'X' : ' '}) Planejamento Acompanhamento
            </td>
            <td style={{ borderBottom: borderStyle, padding: '3px 6px', fontSize: '9px' }}>
              Permite o cadastro do acompanhamento de Programas e Ações do PPA
            </td>
          </tr>

          {/* 7 - Emendas Parlamentares */}
          <tr>
            <td style={{ borderBottom: borderStyle, borderRight: borderStyle, padding: '3px 6px' }}>
              <span style={{ fontWeight: 'bold', display: 'inline-block', width: '135px' }}>7 - Emendas Parlamentares</span>
              ({hasPerfil('7') ? 'X' : ' '}) Cadastro e Controle de Emendas
            </td>
            <td style={{ borderBottom: borderStyle, padding: '3px 6px', fontSize: '9px' }}>
              Permite o cadastro, tramitação e controle da execução orçamentária e financeira das emendas parlamentares por autor.
            </td>
          </tr>

          {/* 8 - Gestor */}
          <tr>
            <td style={{ borderBottom: borderStyle, borderRight: borderStyle, padding: '3px 6px' }}>
              <span style={{ fontWeight: 'bold', display: 'inline-block', width: '135px' }}>8 - Gestor</span>
              ({hasPerfil('8') ? 'X' : ' '}) Gestor Ordenador de Despesa
            </td>
            <td style={{ borderBottom: borderStyle, padding: '3px 6px', fontSize: '9px' }}>
              Permite o cadastro como Ordenador de Despesa da Unidade Gestora que esteja respondendo e seu nome registrado nos documentos contábeis para assinatura.
            </td>
          </tr>

          {/* 9 - Gerente Financeiro */}
          <tr>
            <td style={{ borderBottom: borderStyle, borderRight: borderStyle, padding: '3px 6px' }}>
              <span style={{ fontWeight: 'bold', display: 'inline-block', width: '135px' }}>9 - Gerente Financeiro</span>
              ({hasPerfil('9') ? 'X' : ' '}) Gerente Financeiro
            </td>
            <td style={{ borderBottom: borderStyle, padding: '3px 6px', fontSize: '9px' }}>
              Permite o cadastro como Gerente Financeiro da Unidade Gestora que esteja respondendo e seu nome registrado nos documentos contábeis para assinatura.
            </td>
          </tr>

          {/* 10 - Outro */}
          <tr>
            <td colSpan="2" style={{ padding: '3px 6px' }}>
              <span style={{ fontWeight: 'bold' }}>10 - Outro, favor informar:</span>{' '}
              <span style={{ textDecoration: 'underline' }}>
                {hasPerfil('10') && data.perfilOutro ? data.perfilOutro : '__________________________________________________________________________________________________'}
              </span>
            </td>
          </tr>
        </tbody>
      </table>

      {/* OBSERVAÇÃO TRAMITAÇÃO */}
      <div style={{ 
        fontSize: '9.5px', 
        lineHeight: '1.25', 
        marginBottom: '6px', 
        border: '1px solid #d1d5db', 
        padding: '3px 6px', 
        backgroundColor: '#fffbeb' 
      }}>
        <strong>OBS:</strong> Quando o perfil escolhido for <strong>1, 2, 5, 6 e 7</strong> a solicitação deve ser encaminhada para a <strong>SEPLAN</strong>, quando for <strong>1, 3, 8 e 9</strong> para a <strong>SEFAZ</strong> e quando a escolha for <strong>4</strong> para a <strong>CGE</strong>.
      </div>

      {/* 4. UNIDADE GESTORA ACESSO */}
      <div style={{ border: borderStyle, marginBottom: '6px', fontSize: '10px' }}>
        <div style={{ backgroundColor: headerBg, fontWeight: 'bold', padding: '3px 6px', borderBottom: borderStyle, fontSize: '10.5px' }}>
          Qual a(s) Unidade Gestora (as) você quer ter acesso?
        </div>
        <div style={{ padding: '4px 6px', lineHeight: '1.4' }}>
          <div>
            ({data.tipoAcessoUG === 'uma' ? 'X' : ' '}) <strong>Uma UG,</strong> favor informar o código da UG: 
            <span style={{ textDecoration: 'underline', marginLeft: '4px', fontWeight: 'bold' }}>
              {data.tipoAcessoUG === 'uma' && data.acessoUGUnica ? data.acessoUGUnica : '______'}
            </span>
          </div>
          <div>
            ({data.tipoAcessoUG === 'varias' ? 'X' : ' '}) <strong>Mais de um UG,</strong> favor informar os códigos das UG´s:
            <div style={{ textDecoration: 'underline', marginLeft: '18px', minHeight: '16px' }}>
              {data.tipoAcessoUG === 'varias' && data.acessoUGMultiplas ? data.acessoUGMultiplas : '______________________________________________________________________________________________'}
            </div>
          </div>
          <div>
            ({data.tipoAcessoUG === 'todas' ? 'X' : ' '}) <strong>Todas as UG´s</strong>
          </div>
        </div>
      </div>

      {/* 5. EXERCÍCIOS */}
      <div style={{ border: borderStyle, marginBottom: '4px', fontSize: '10px' }}>
        <div style={{ backgroundColor: headerBg, fontWeight: 'bold', padding: '3px 6px', borderBottom: borderStyle, fontSize: '10.5px' }}>
          Qual o(s) Exercício(s) você quer ter acesso?
        </div>
        <div style={{ display: 'flex' }}>
          {/* SIPLAG */}
          <div style={{ width: '50%', borderRight: borderStyle, padding: '4px 6px' }}>
            <div style={{ fontWeight: 'bold', textAlign: 'center', borderBottom: borderStyle, paddingBottom: '2px', marginBottom: '4px' }}>
              VERSÃO SIPLAG
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '2px', textAlign: 'center', fontSize: '9.5px' }}>
              {['2009', '2010', '2011', '2012', '2013', '2014'].map(ano => (
                <div key={ano}>
                  ({siplagYears.includes(ano) || siplagYears.includes('Todos') ? 'X' : ' '}) {ano}
                </div>
              ))}
              {['2015', '2016', '2017', '2018', '2019', 'Todos'].map(ano => (
                <div key={ano}>
                  ({siplagYears.includes(ano) ? 'X' : ' '}) {ano}
                </div>
              ))}
            </div>
          </div>

          {/* SIAFE */}
          <div style={{ width: '50%', padding: '4px 6px' }}>
            <div style={{ fontWeight: 'bold', textAlign: 'center', borderBottom: borderStyle, paddingBottom: '2px', marginBottom: '4px' }}>
              VERSÃO SIAFE
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '2px', textAlign: 'center', fontSize: '9.5px' }}>
              {['2020', '2021', '2022', '2023', '2024', 'Todos'].map(ano => (
                <div key={ano}>
                  ({siafeYears.includes(ano) ? 'X' : ' '}) {ano}
                </div>
              ))}
              {['2025', '2026'].map(ano => (
                <div key={ano}>
                  ({siafeYears.includes(ano) ? 'X' : ' '}) {ano}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div style={{ fontSize: '9px', marginBottom: '6px' }}>
        OBS: Você terá acesso aos exercícios com a realidade da versão da época.
      </div>

      {/* 6. AUTORIZAÇÃO DO GESTOR */}
      <table style={{ 
        width: '100%', 
        borderCollapse: 'separate', 
        borderSpacing: 0, 
        border: borderStyle, 
        marginBottom: '4px',
        fontSize: '10.5px'
      }}>
        <thead>
          <tr style={{ backgroundColor: headerBg }}>
            <th colSpan="2" style={{ 
              borderBottom: borderStyle, 
              padding: '3px 6px', 
              textAlign: 'center', 
              fontWeight: 'bold', 
              fontSize: '11px' 
            }}>
              AUTORIZAÇÃO DO GESTOR
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style={{ width: '60%', borderBottom: borderStyle, borderRight: borderStyle, padding: '4px 6px', verticalAlign: 'top' }}>
              <strong>Nome:</strong> <span style={{ textTransform: 'uppercase' }}>{data.gestorNome || ''}</span>
            </td>
            <td style={{ width: '40%', borderBottom: borderStyle, padding: '4px 6px', verticalAlign: 'top' }}>
              <strong>Cargo:</strong> {data.gestorCargo || ''}
            </td>
          </tr>
          <tr>
            <td style={{ borderRight: borderStyle, padding: '8px 6px', verticalAlign: 'bottom', height: '50px' }}>
              Macapá-Ap, <span style={{ textDecoration: 'underline', padding: '0 4px', fontWeight: 'bold' }}>{data.dataDia || '___'}</span> de <span style={{ textDecoration: 'underline', padding: '0 8px', fontWeight: 'bold' }}>{data.dataMes || '______________'}</span> de 20<span style={{ textDecoration: 'underline', fontWeight: 'bold' }}>{data.dataAno || '__'}</span>
            </td>
            <td style={{ padding: '8px 6px', verticalAlign: 'bottom', textAlign: 'center' }}>
              <div style={{ borderTop: '1px solid #000000', paddingTop: '3px', marginTop: '22px', fontSize: '9.5px', fontWeight: 'bold' }}>
                Assinatura do Gestor da UG - Órgão
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      {/* NOTA DE RODAPÉ ASSINATURA DIGITAL */}
      <div style={{ fontSize: '9px', fontStyle: 'italic', color: '#4b5563', marginTop: '2px' }}>
        * Em caso de assinatura digital esse campo não se faz necessário.
      </div>
    </div>
  )
}
