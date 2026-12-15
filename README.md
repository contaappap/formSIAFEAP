# Siafe-AP - Ficha de Cadastramento e Emissão em PDF

Sistema web interativo desenvolvido com **React.js** para preenchimento e geração em **PDF** da **Ficha Oficial de Cadastramento** do **Sistema Integrado de Planejamento e Administração Financeira do Estado do Amapá (Siafe-AP)**.

---

## 📋 Funcionalidades

1. **Formulário Completo e Interativo**:
   - **Identificação do Órgão**: Unidade Gestora (UG) em lista fechada carregada a partir do arquivo editável `src/data/ugs.txt` (preenchimento automático do Código da UG), Endereço e Telefone.
   - **Identificação Funcional do Servidor**: Nome Completo, Fone com máscara, CPF com validação/formatação, E-mail institucional, Cargo/Função e Situação Funcional (Efetivo, Comissionado, Contrato Administrativo ou Outra com especificação).
   - **Perfil de Funcionalidade (Seleção Múltipla)**:
     - Permite marcar um ou **vários perfis simultaneamente**, com contagem e alertas dinâmicos de encaminhamento para cada órgão envolvido (**SEPLAN**, **SEFAZ** e/ou **CGE**).
     - *1 - Consulta*
     - *2 - Planejamento (NSP ou ADINS)*
     - *3 - Execução Orçamentária (Administração Direta)*
     - *3 - Execução Financeira (Administração Indireta)*
     - *4 - Contrato e Convênio*
     - *5 - Órgãos de Controle (TCE / AL / TJ / MP)*
     - *6 - Acompanhamento (Programas e Ações do PPA)*
     - *7 - Emendas Parlamentares*
     - *8 - Gestor (Ordenador de Despesa)*
     - *9 - Gerente Financeiro*
     - *10 - Outro (especificação livre)*
   - **Regras Inteligentes de Encaminhamento**: Alerta dinâmico informando se a solicitação deve ser encaminhada para a **SEPLAN** (perfis 1, 2, 5, 6 e 7), **SEFAZ** (perfis 1, 3, 8 e 9) ou **CGE** (perfil 4).
   - **Acesso às Unidades Gestoras**: Uma UG, Múltiplas UGs ou Todas as UGs.
   - **Exercícios de Acesso**: Seleção modular com botões rápidos para a **Versão SIPLAG** (2009 a 2019 + Todos) e **Versão SIAFE** (2020 a 2026 + Todos).
   - **Autorização do Gestor**: Nome do ordenador, cargo e data por extenso em Macapá-AP.

2. **Fluxo de Conclusão e Validação Rigorosa**:
   - Botão **Finalizar** com validação completa antes da emissão:
     - *Unidade Gestora*: campo obrigatório preenchido.
     - *Nome Completo do Servidor*: obrigatório (mínimo de 3 caracteres).
     - *CPF*: algoritmo oficial de validação dos dígitos verificadores brasileiros e máscara automática.
     - *E-mail*: validação de formato e obrigatoriedade.
     - *Perfil de Funcionalidade*: validação de pelo menos um perfil marcado (e preenchimento de justificativa se selecionar o item 10 - Outro).
     - *Exercícios*: ao menos um exercício SIPLAG ou SIAFE selecionado.
     - *Autorização do Gestor*: obrigatório para validação formal.
   - Mensagens visuais de erro destacando os campos pendentes e rolagem automática até a primeira pendência.
   - Modal de conclusão com resumo detalhado e confirmação dos órgãos destinatários (**SEPLAN**, **SEFAZ** e/ou **CGE**).

3. **Geração e Impressão de Alta Fidelidade (Sem Erros de Formatação)**:
   - Resolução das sobreposições de linhas e palavras coladas: tipografia nativa (`Arial, sans-serif`), espaçamento padronizado (`letter-spacing: 0px`) e bordas estritamente separadas.
   - Renderização desacoplada do zoom de tela: geração do PDF através de contêiner A4 em escala real de 794px, garantindo nitidez e proporção idênticas à ficha original.
   - Suporte aprimorado à impressão do navegador (`Ctrl + P`) com `@media print` sem quebra de página indevida.

3. **Pré-visualização em Tempo Real**:
   - Espelho visual exato da ficha oficial ao lado do formulário enquanto o usuário digita.
   - Controles de zoom in/zoom out para facilitar a conferência prévia.

---

## 🚀 Como Executar

### Pré-requisitos
- Node.js instalado (v18 ou superior).

### Passos:

1. **Instalar as dependências**:
   ```bash
   npm install
   ```

2. **Iniciar o servidor de desenvolvimento**:
   ```bash
   npm run dev
   ```

3. Abra o navegador no endereço indicado (geralmente `http://localhost:3000` ou `http://localhost:5173`).

4. **Gerar build de produção**:
   ```bash
   npm run build
   ```

---

## 🛠️ Tecnologias Utilizadas

- **React 18**
- **Vite**
- **Tailwind CSS**
- **jsPDF & html2canvas** (para renderização e exportação de PDF)
- **Lucide React** (ícones de interface)

