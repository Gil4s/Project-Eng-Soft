import os
import subprocess
import shutil

base_dir = r"c:\Users\guilh\GitHub\Project Eng Soft"
dist_desktop = r"C:\Users\guilh\OneDrive\Área de Trabalho\Documentos_Engenharia_Software_Equipe"
dist_repo = r"c:\Users\guilh\GitHub\Project Eng Soft\Documentos_Equipe"
dist_obsidian = r"C:\Users\guilh\GitHub\Obsidian\Workspace-Knowledge\01-projects\projeto-eng-soft\documentos-equipe"
chrome_path = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

css_common = """
@page { size: A4; margin: 10mm 12mm 10mm 12mm; }
* { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif; color: #0f172a; background: #fff; line-height: 1.34; font-size: 8.5pt; margin: 0; padding: 0; }
.header { border-bottom: 2px solid #1e3a8a; padding-bottom: 4px; margin-bottom: 8px; display: flex; justify-content: space-between; align-items: flex-start; }
.header h1 { font-size: 11.5pt; color: #1e3a8a; margin: 0 0 1px 0; text-transform: uppercase; font-weight: 800; letter-spacing: 0.2px; }
.header h2 { font-size: 8.8pt; color: #334155; font-weight: 600; margin: 0 0 1px 0; }
.header .doc-type { font-size: 8.2pt; color: #2563eb; font-weight: 700; }
.meta { text-align: right; font-size: 7.5pt; color: #475569; line-height: 1.25; }
.meta strong { color: #0f172a; }
.sec-title { font-size: 9.5pt; color: #1e3a8a; font-weight: 800; border-left: 3.5px solid #2563eb; padding-left: 5px; margin: 7px 0 4px 0; text-transform: uppercase; }
.sub-title { font-size: 8.6pt; color: #0f172a; font-weight: 700; margin: 5px 0 2px 0; }
p { margin: 0 0 4px 0; text-align: justify; }
ul { margin: 2px 0 4px 0; padding-left: 15px; }
li { margin-bottom: 1.5px; text-align: justify; }
table { width: 100%; border-collapse: collapse; margin: 5px 0 6px 0; font-size: 7.7pt; }
th, td { border: 1px solid #cbd5e1; padding: 3.5px 5px; text-align: left; vertical-align: middle; }
th { background: #f1f5f9; color: #1e293b; font-weight: 700; }
tr:nth-child(even) td { background: #f8fafc; }
.th-dark th { background: #1e3a8a; color: #ffffff; }
.box-highlight { background: #f0fdf4; border: 1px solid #86efac; border-left: 3.5px solid #16a34a; border-radius: 3px; padding: 5px 8px; margin: 5px 0; font-size: 8pt; }
.box-callout { background: #eff6ff; border: 1px solid #bfdbfe; border-left: 3.5px solid #2563eb; border-radius: 3px; padding: 5px 8px; margin: 5px 0; font-size: 8pt; }
.box-member { background: #f8fafc; border: 1px solid #cbd5e1; border-left: 3.5px solid #0284c7; border-radius: 4px; padding: 6px 9px; margin-bottom: 7px; }
.box-member-title { font-weight: 800; color: #1e3a8a; font-size: 8.3pt; margin-bottom: 2px; }
.diagram-wrap { margin: 5px 0 6px 0; text-align: center; }
.diagram-caption { font-size: 7.2pt; font-weight: 700; color: #475569; margin-top: 2px; text-transform: uppercase; }
svg { max-width: 100%; height: auto; display: block; margin: 0 auto; }
.footer { border-top: 1px solid #cbd5e1; padding-top: 3px; font-size: 7pt; color: #64748b; display: flex; justify-content: space-between; margin-top: 6px; }
.badge { display: inline-block; padding: 1px 4px; border-radius: 2px; font-size: 7pt; font-weight: 700; text-transform: uppercase; }
.b-blue { background: #e0e7ff; color: #3730a3; }
.b-green { background: #dcfce7; color: #166534; }
.b-amber { background: #fef3c7; color: #92400e; }
.page-break { page-break-before: always; }
"""

docs = {}

# 1. VISÃO E ESCOPO
docs["01_Visao_e_Escopo"] = f"""<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><title>Visão e Escopo — CosturaOS</title><style>{css_common}</style></head><body>
<div class="header">
  <div>
    <h1>Universidade Federal Rural do Semi-Árido — UFERSA</h1>
    <h2>Engenharia de Software 2026.2 | Sistema CosturaOS</h2>
    <div class="doc-type">Documento 01 — Visão e Escopo do Produto</div>
  </div>
  <div class="meta">
    <strong>Data:</strong> 02/11/2026<br>
    <strong>Autor:</strong> Equipe CosturaOS<br>
    <strong>Versão:</strong> 2.0 (Unidade II)
  </div>
</div>

<div class="sec-title">1. Contexto do Negócio e Declaração do Problema</div>
<p>
  O projeto atende a uma oficina real de assistência técnica especializada em <strong>manutenção de máquinas de costura (domésticas, industriais e overlocks) e máquinas de bordar computadorizadas</strong>, de propriedade do pai do aluno Roniere Freire Jr.. O atendimento opera sob encomenda/balcão, caracterizando-se por alta especialização mecânico-eletrônica e ausência total de sistemas computacionais de suporte.
</p>
<p><strong>Dores Críticas Diagnosticadas ("As-Is"):</strong></p>
<ul>
  <li><strong>Extravio de Acessórios:</strong> Clientes deixam peças periféricas vitais (pedal elétrico, cabos, sapatas/calcadores específicos, caixas de bobina e bastidores de bordar). Sem conferência formal, ocorrem disputas e atritos na devolução.</li>
  <li><strong>Invisibilidade da Capacidade Física:</strong> Encomendas são aceitas por demanda contínua sem métrica de bancada, gerando superlotação e desorganização física na oficina.</li>
  <li><strong>Disparidade de Prazos:</strong> Serviços rápidos (~40 min para regulagem e lubrificação em retas) disputam espaço com serviços complexos (~4 horas ou mais para máquinas de bordar computadorizadas).</li>
  <li><strong>Interrupções Constantes:</strong> Clientes ligam ou vão ao balcão seguidas vezes para perguntar <em>"já ficou pronta?"</em>, interrompendo o técnico na bancada de testes.</li>
</ul>

<div class="box-highlight">
  <strong>Registro da Elicitação de Requisitos (Entrevista em 29/09/2026 com Roniere Freire Jr.):</strong><br>
  A entrevista técnica confirmou a dinâmica sob encomenda sem teto de pedidos além do espaço físico, validou a categorização das duas classes operacionais (40 min vs 4h) e estabeleceu a obrigatoriedade de um checklist digital de acessórios deixados pelo cliente.
</div>

<div class="sec-title">2. Objetivos e Proposta de Valor do Software (Cenário "To-Be")</div>
<ul>
  <li><strong>Recepção Estruturada com Checklist Digital:</strong> Emissão de Ordem de Serviço (OS) com registro explícito de cada acessório deixado e fotos do estado do equipamento.</li>
  <li><strong>Fila Visual de Bancada Categorizada:</strong> Separação entre fluxos rápidos (40 min) e complexos (4h) com painel de alerta de ocupação física da oficina.</li>
  <li><strong>Orçamentos Padronizados no WhatsApp:</strong> Discriminação de mão de obra e peças substituídas, enviadas com um clique ao cliente.</li>
  <li><strong>Portal Público de Acompanhamento:</strong> Link web seguro para o cliente consultar o status da OS pelo celular, reduzindo em 80% as interrupções de balcão.</li>
  <li><strong>Histórico por Máquina e Termo de Garantia:</strong> Rastreabilidade de consertos anteriores por número de série e emissão de certificado formal de garantia de 90 dias (art. 26 do CDC).</li>
</ul>

<div class="sec-title">3. Limites do Sistema (Escopo do Projeto)</div>
<table>
  <tr class="th-dark"><th style="width: 50%;">Dentro do Escopo (In-Scope)</th><th style="width: 50%;">Fora do Escopo (Out-of-Scope)</th></tr>
  <tr>
    <td>
      • Autenticação e gestão de operadores da oficina.<br>
      • Cadastro rápido e busca preditiva de clientes por WhatsApp.<br>
      • Catálogo de máquinas com marcas, modelos e número de série.<br>
      • Checklist digital obrigatório de acessórios na entrada e na devolução.<br>
      • Triagem e fila de bancada (40 min vs 4 horas).<br>
      • Elaboração de laudo técnico e orçamentos.<br>
      • Disparo padronizado de orçamentos e avisos via WhatsApp.<br>
      • Portal público web mobile de consulta de OS pelo cliente.<br>
      • Simulação de pagamentos PIX/Cartão via Sandbox Mercado Pago.<br>
      • Emissão de termo de garantia de 90 dias.<br>
      • Aplicação desktop de bancada ultraleve (&lt; 50MB RAM) via Tauri v2.
    </td>
    <td>
      • Módulo fiscal oficial com emissão de NFC-e / NF-e (certificado A1).<br>
      • Venda no balcão e estoque de tecidos e produtos de armarinho.<br>
      • Transações em gateway de produção real (uso estrito de Sandbox de testes).<br>
      • Publicação de app nativo em lojas Google Play e App Store (será adotado Web App responsivo).
    </td>
  </tr>
</table>

<div class="footer">
  <span>UFERSA — Engenharia de Software 2026.2 | CosturaOS</span>
  <span>Documento 01 — Visão e Escopo • Página 1 de 1</span>
</div>
</body></html>"""

# 2. LEVANTAMENTO DE REQUISITOS
docs["02_Levantamento_Requisitos"] = f"""<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><title>Levantamento de Requisitos — CosturaOS</title><style>{css_common}</style></head><body>
<div class="header">
  <div>
    <h1>Universidade Federal Rural do Semi-Árido — UFERSA</h1>
    <h2>Engenharia de Software 2026.2 | Sistema CosturaOS</h2>
    <div class="doc-type">Documento 02 — Levantamento e Catálogo de Requisitos de Software</div>
  </div>
  <div class="meta">
    <strong>Data:</strong> 02/11/2026<br>
    <strong>Autor:</strong> Equipe CosturaOS<br>
    <strong>Versão:</strong> 2.0 (Unidade II)
  </div>
</div>

<div class="sec-title">1. Requisitos Funcionais (RF)</div>
<table>
  <thead>
    <tr>
      <th style="width: 10%;">Código</th>
      <th style="width: 25%;">Título</th>
      <th style="width: 53%;">Descrição Comportamental</th>
      <th style="width: 12%;">Prioridade</th>
    </tr>
  </thead>
  <tbody>
    <tr><td><strong>RF01</strong></td><td>Autenticação</td><td>Permitir login seguro de operadores da oficina com e-mail/senha.</td><td>Essencial</td></tr>
    <tr><td><strong>RF02</strong></td><td>Clientes</td><td>Cadastrar e pesquisar clientes por telefone/WhatsApp, nome e CPF.</td><td>Essencial</td></tr>
    <tr><td><strong>RF03</strong></td><td>Máquinas</td><td>Vincular máquina ao cliente: tipo (mecânica, industrial, overlock, bordar), marca, modelo e chassi.</td><td>Essencial</td></tr>
    <tr><td><strong>RF04</strong></td><td>Checklist</td><td>Registrar itens deixados na entrada e conferi-los na devolução: pedal, cabos, calcadores, bobinas e bastidores de bordar.</td><td>Essencial</td></tr>
    <tr><td><strong>RF05</strong></td><td>Abertura de OS</td><td>Gerar código sequencial único (OS-2026-XXXX) vinculando cliente, máquina e defeito relatado.</td><td>Essencial</td></tr>
    <tr><td><strong>RF06</strong></td><td>Triagem de Tempo</td><td>Classificar a OS: <em>Serviço Rápido (~40 min)</em> ou <em>Serviço Complexo (~4 horas)</em>.</td><td>Essencial</td></tr>
    <tr><td><strong>RF07</strong></td><td>Estados da OS</td><td>Controlar transição: Recebida ➔ Diagnóstico ➔ Aguard. Aprovação ➔ Em Bancada ➔ Pronta ➔ Entregue.</td><td>Essencial</td></tr>
    <tr><td><strong>RF08</strong></td><td>Painel de Bancada</td><td>Exibir Kanban e alertar visualmente quando o volume atingir o limite físico da bancada.</td><td>Importante</td></tr>
    <tr><td><strong>RF09</strong></td><td>Laudo e Orçamento</td><td>Discriminar mão de obra técnica e peças substituídas, totalizando valores líquidos.</td><td>Essencial</td></tr>
    <tr><td><strong>RF10</strong></td><td>Envio WhatsApp</td><td>Gerar mensagem estruturada pronta com link para envio do orçamento e aviso de máquina pronta.</td><td>Importante</td></tr>
    <tr><td><strong>RF11</strong></td><td>Portal Público</td><td>Disponibilizar página web para o cliente consultar o andamento da OS via Número OS + 4 últimos dígitos do celular.</td><td>Essencial</td></tr>
    <tr><td><strong>RF12</strong></td><td>Checkout Sandbox</td><td>Simular pagamentos PIX dinâmico e cartão de crédito via API Sandbox do Mercado Pago.</td><td>Desejável</td></tr>
    <tr><td><strong>RF13</strong></td><td>Termo de Garantia</td><td>Gerar comprovante digital de entrega e certificado formal de garantia técnica de 90 dias (CDC).</td><td>Importante</td></tr>
    <tr><td><strong>RF14</strong></td><td>Histórico por Chassi</td><td>Consultar manutenções passadas, peças trocadas e reincidências de uma máquina específica.</td><td>Importante</td></tr>
  </tbody>
</table>

<div class="sec-title">2. Requisitos Não-Funcionais (RNF)</div>
<table>
  <thead>
    <tr>
      <th style="width: 12%;">Código</th>
      <th style="width: 25%;">Categoria</th>
      <th style="width: 63%;">Critério de Aceitação e Métrica</th>
    </tr>
  </thead>
  <tbody>
    <tr><td><strong>RNF01</strong></td><td>Desempenho Desktop</td><td>A aplicação instalada na oficina (Tauri v2) deve operar consumindo menos de 50MB de RAM.</td></tr>
    <tr><td><strong>RNF02</strong></td><td>Tempo de Resposta</td><td>Consultas públicas de OS devem responder em menos de 800ms sob conexão móvel 4G.</td></tr>
    <tr><td><strong>RNF03</strong></td><td>Responsividade</td><td>A interface deve ser responsiva (Tailwind CSS), adaptando-se de celulares (360px) a monitores Full HD.</td></tr>
    <tr><td><strong>RNF04</strong></td><td>Privacidade</td><td>A consulta pública exige Número da OS + 4 últimos dígitos do celular, com limite de tentativas e RLS no banco, evitando acesso indevido a dados de terceiros.</td></tr>
    <tr><td><strong>RNF05</strong></td><td>Confiabilidade</td><td>Banco relacional PostgreSQL em nuvem (Supabase) com foreign keys estritas e backups automáticos.</td></tr>
    <tr><td><strong>RNF06</strong></td><td>Manutenibilidade</td><td>Código 100% tipado em TypeScript no modo estrito (*strict mode*), desacoplado em camadas limpas.</td></tr>
  </tbody>
</table>

<div class="sec-title">3. Regras de Negócio (RN)</div>
<ul>
  <li><strong>RN01:</strong> Nenhuma OS pode avançar para diagnóstico sem a confirmação formal do checklist de acessórios de entrada.</li>
  <li><strong>RN02:</strong> A OS não pode iniciar reparo mecânico (Em Bancada) sem aprovação expressa do cliente, salvo limite pré-autorizado.</li>
  <li><strong>RN03:</strong> Serviços Rápidos possuem prazo de entrega estimado de até 24h; Serviços Complexos dependem de peças sob encomenda.</li>
  <li><strong>RN04:</strong> Todo conserto concluído goza de garantia legal de 90 dias restrita aos componentes substituídos e ao serviço laudo.</li>
</ul>

<div class="footer">
  <span>UFERSA — Engenharia de Software 2026.2 | CosturaOS</span>
  <span>Documento 02 — Requisitos • Página 1 de 1</span>
</div>
</body></html>"""

# 3. CASOS DE USO UML
docs["03_Diagrama_Casos_de_Uso_UML"] = f"""<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><title>Diagrama de Casos de Uso UML — CosturaOS</title><style>{css_common}</style></head><body>
<div class="header">
  <div>
    <h1>Universidade Federal Rural do Semi-Árido — UFERSA</h1>
    <h2>Engenharia de Software 2026.2 | Sistema CosturaOS</h2>
    <div class="doc-type">Documento 03 — Diagrama de Casos de Uso UML e Especificações</div>
  </div>
  <div class="meta">
    <strong>Data:</strong> 02/11/2026<br>
    <strong>Autor:</strong> Equipe CosturaOS<br>
    <strong>Versão:</strong> 2.0 (Unidade II)
  </div>
</div>

<div class="sec-title">1. Diagrama de Casos de Uso UML do Sistema</div>
<div class="diagram-wrap">
  <svg width="670" height="270" viewBox="0 0 670 270" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <marker id="seta-dep" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
        <path d="M 0 0 L 7 3.5 L 0 7" fill="none" stroke="#64748b" stroke-width="1"/>
      </marker>
    </defs>
    <rect x="130" y="8" width="410" height="255" rx="8" fill="#f8fafc" stroke="#1e3a8a" stroke-width="1.8"/>
    <text x="335" y="22" fill="#1e3a8a" font-size="8.5" font-weight="bold" text-anchor="middle">SISTEMA COSTURAOS (FRONTEIRA DA APLICAÇÃO)</text>

    <!-- ATOR TÉCNICO -->
    <circle cx="50" cy="85" r="12" fill="#e0e7ff" stroke="#1e3a8a" stroke-width="1.5"/>
    <line x1="50" y1="97" x2="50" y2="125" stroke="#1e3a8a" stroke-width="1.5"/>
    <line x1="30" y1="108" x2="70" y2="108" stroke="#1e3a8a" stroke-width="1.5"/>
    <line x1="50" y1="125" x2="35" y2="148" stroke="#1e3a8a" stroke-width="1.5"/>
    <line x1="50" y1="125" x2="65" y2="148" stroke="#1e3a8a" stroke-width="1.5"/>
    <text x="50" y="162" fill="#0f172a" font-size="7.5" font-weight="bold" text-anchor="middle">Atendente /</text>
    <text x="50" y="172" fill="#0f172a" font-size="7.5" font-weight="bold" text-anchor="middle">Técnico</text>

    <!-- ATOR CLIENTE -->
    <circle cx="615" cy="65" r="12" fill="#dcfce7" stroke="#16a34a" stroke-width="1.5"/>
    <line x1="615" y1="77" x2="615" y2="105" stroke="#16a34a" stroke-width="1.5"/>
    <line x1="595" y1="88" x2="635" y2="88" stroke="#16a34a" stroke-width="1.5"/>
    <line x1="615" y1="105" x2="600" y2="128" stroke="#16a34a" stroke-width="1.5"/>
    <line x1="615" y1="105" x2="630" y2="128" stroke="#16a34a" stroke-width="1.5"/>
    <text x="615" y="142" fill="#065f46" font-size="7.5" font-weight="bold" text-anchor="middle">Cliente</text>
    <text x="615" y="152" fill="#065f46" font-size="7.5" font-weight="bold" text-anchor="middle">Final</text>

    <!-- ATOR GATEWAY (SÓ PIX E CARTÃO) -->
    <rect x="20" y="222" width="70" height="32" rx="4" fill="#fef3c7" stroke="#d97706" stroke-width="1.3"/>
    <text x="55" y="235" fill="#92400e" font-size="6.8" font-weight="bold" text-anchor="middle">&lt;&lt;serviço&gt;&gt;</text>
    <text x="55" y="245" fill="#0f172a" font-size="7" font-weight="bold" text-anchor="middle">Gateway MP</text>

    <!-- CASOS DE USO -->
    <ellipse cx="215" cy="42" rx="65" ry="14" fill="#ffffff" stroke="#2563eb" stroke-width="1.3"/>
    <text x="215" y="45" fill="#0f172a" font-size="6.8" text-anchor="middle">CSU01: Cadastrar Cliente</text>

    <ellipse cx="215" cy="78" rx="65" ry="14" fill="#ffffff" stroke="#2563eb" stroke-width="1.3"/>
    <text x="215" y="81" fill="#0f172a" font-size="6.8" text-anchor="middle">CSU02: Cadastrar Máquina</text>

    <ellipse cx="215" cy="114" rx="65" ry="14" fill="#ffffff" stroke="#2563eb" stroke-width="1.3"/>
    <text x="215" y="117" fill="#0f172a" font-size="6.6" text-anchor="middle">CSU03: Registrar Checklist</text>

    <ellipse cx="370" cy="78" rx="72" ry="16" fill="#eff6ff" stroke="#1e3a8a" stroke-width="1.6"/>
    <text x="370" y="81" fill="#1e3a8a" font-size="7" font-weight="bold" text-anchor="middle">CSU04: Abrir OS &amp; Triar Tempo</text>

    <ellipse cx="215" cy="150" rx="65" ry="14" fill="#ffffff" stroke="#2563eb" stroke-width="1.3"/>
    <text x="215" y="153" fill="#0f172a" font-size="6.8" text-anchor="middle">CSU05: Gerenciar Bancada</text>

    <ellipse cx="370" cy="126" rx="68" ry="14" fill="#ffffff" stroke="#2563eb" stroke-width="1.3"/>
    <text x="370" y="129" fill="#0f172a" font-size="6.8" text-anchor="middle">CSU06: Emitir Laudo/Orçamento</text>

    <ellipse cx="465" cy="162" rx="65" ry="14" fill="#f0fdf4" stroke="#16a34a" stroke-width="1.3"/>
    <text x="465" y="165" fill="#065f46" font-size="6.7" font-weight="bold" text-anchor="middle">CSU07: Disparar WhatsApp</text>

    <ellipse cx="465" cy="42" rx="65" ry="14" fill="#f0fdf4" stroke="#16a34a" stroke-width="1.4"/>
    <text x="465" y="45" fill="#065f46" font-size="6.8" font-weight="bold" text-anchor="middle">CSU08: Consultar OS Pública</text>

    <ellipse cx="360" cy="198" rx="72" ry="14" fill="#ffffff" stroke="#2563eb" stroke-width="1.3"/>
    <text x="360" y="201" fill="#0f172a" font-size="6.6" text-anchor="middle">CSU11: Registrar Entrega/Devolução</text>

    <ellipse cx="215" cy="236" rx="65" ry="14" fill="#fffbeb" stroke="#d97706" stroke-width="1.3"/>
    <text x="215" y="239" fill="#0f172a" font-size="6.6" text-anchor="middle">CSU09: Registrar Pagamento</text>

    <ellipse cx="480" cy="236" rx="58" ry="14" fill="#ffffff" stroke="#2563eb" stroke-width="1.3"/>
    <text x="480" y="239" fill="#0f172a" font-size="6.8" text-anchor="middle">CSU10: Emitir Garantia 90d</text>

    <!-- CONEXÕES TÉCNICO -->
    <line x1="70" y1="105" x2="150" y2="45" stroke="#1e3a8a" stroke-width="1.2"/>
    <line x1="70" y1="110" x2="150" y2="80" stroke="#1e3a8a" stroke-width="1.2"/>
    <line x1="70" y1="115" x2="150" y2="115" stroke="#1e3a8a" stroke-width="1.2"/>
    <line x1="70" y1="120" x2="150" y2="150" stroke="#1e3a8a" stroke-width="1.2"/>
    <line x1="70" y1="122" x2="305" y2="130" stroke="#1e3a8a" stroke-width="1.2"/>
    <line x1="70" y1="118" x2="300" y2="80" stroke="#1e3a8a" stroke-width="1.2"/>
    <line x1="70" y1="125" x2="289" y2="196" stroke="#1e3a8a" stroke-width="1.2"/>
    <line x1="70" y1="130" x2="154" y2="230" stroke="#1e3a8a" stroke-width="1.2"/>

    <!-- CONEXÕES CLIENTE -->
    <line x1="595" y1="80" x2="528" y2="48" stroke="#16a34a" stroke-width="1.2"/>
    <line x1="595" y1="95" x2="528" y2="155" stroke="#16a34a" stroke-width="1.2" stroke-dasharray="3,3"/>

    <!-- CONEXÃO GATEWAY (PIX / CARTÃO) -->
    <line x1="150" y1="238" x2="90" y2="238" stroke="#d97706" stroke-width="1.2" stroke-dasharray="2,2"/>
    <text x="120" y="233" fill="#92400e" font-size="5.6" text-anchor="middle">PIX / Cartão</text>

    <!-- INCLUDES (DA BASE PARA O INCLUÍDO) -->
    <path d="M 305 74 L 278 52" stroke="#64748b" stroke-width="1" stroke-dasharray="2,2" marker-end="url(#seta-dep)"/>
    <text x="295" y="60" fill="#64748b" font-size="5.8">&lt;&lt;include&gt;&gt;</text>
    <path d="M 300 80 L 282 80" stroke="#64748b" stroke-width="1" stroke-dasharray="2,2" marker-end="url(#seta-dep)"/>
    <text x="286" y="78" fill="#64748b" font-size="5.8">&lt;&lt;include&gt;&gt;</text>
    <path d="M 308 86 L 278 106" stroke="#64748b" stroke-width="1" stroke-dasharray="2,2" marker-end="url(#seta-dep)"/>
    <text x="296" y="100" fill="#64748b" font-size="5.8">&lt;&lt;include&gt;&gt;</text>

    <!-- EXTENDS (DA EXTENSÃO PARA A BASE) -->
    <path d="M 438 150 L 408 139" stroke="#64748b" stroke-width="1" stroke-dasharray="2,2" marker-end="url(#seta-dep)"/>
    <text x="442" y="141" fill="#64748b" font-size="5.8">&lt;&lt;extend&gt;&gt;</text>
    <path d="M 266 228 L 300 208" stroke="#64748b" stroke-width="1" stroke-dasharray="2,2" marker-end="url(#seta-dep)"/>
    <text x="288" y="230" fill="#64748b" font-size="5.6">&lt;&lt;extend&gt;&gt; [OS reparada]</text>
    <path d="M 438 226 L 414 208" stroke="#64748b" stroke-width="1" stroke-dasharray="2,2" marker-end="url(#seta-dep)"/>
    <text x="436" y="212" fill="#64748b" font-size="5.6">&lt;&lt;extend&gt;&gt; [reparada e quitada]</text>
  </svg>
  <div class="diagram-caption">Figura 1 — Diagrama de Casos de Uso UML do CosturaOS</div>
</div>

<div class="sec-title">2. Especificações dos Casos de Uso Críticos</div>
<p><strong>[CSU04] Abertura de OS com Triagem e Checklist:</strong> Ator Técnico. O operador busca/cadastra o cliente e máquina, registra o defeito relatado, preenche o checklist obrigatório de acessórios (pedal, calcadores, bastidores) e classifica o tempo (~40 min vs ~4 horas). O sistema gera a OS (OS-AAAA-XXXX) no status <code>Recebida</code> e permite disparar o comprovante de recepção no WhatsApp.</p>
<p><strong>[CSU08] Consulta Pública de Status de OS:</strong> Ator Cliente. O cliente acessa o portal web, digita o Número da OS e os 4 dígitos finais do celular. O sistema exibe o status em tempo real, acessórios deixados, laudo e alerta de máquina pronta.</p>
<p><strong>[CSU11] Registrar Entrega e Conferir Devolução:</strong> Ator Técnico. O sistema reexibe os acessórios marcados na entrada e o técnico confere a devolução com o cliente. Se a OS foi reparada, registra o pagamento em dinheiro, PIX ou cartão (CSU09, Gateway só em PIX e cartão) e emite o termo de garantia de 90 dias (CSU10). Se a OS foi recusada, a máquina é devolvida sem cobrança de reparo e sem garantia.</p>

<div class="footer">
  <span>UFERSA — Engenharia de Software 2026.2 | CosturaOS</span>
  <span>Documento 03 — Casos de Uso UML • Página 1 de 1</span>
</div>
</body></html>"""

# 4. DIAGRAMA DE CLASSES UML
docs["04_Diagrama_Classes_UML"] = f"""<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><title>Diagrama de Classes UML — CosturaOS</title><style>{css_common}</style></head><body>
<div class="header">
  <div>
    <h1>Universidade Federal Rural do Semi-Árido — UFERSA</h1>
    <h2>Engenharia de Software 2026.2 | Sistema CosturaOS</h2>
    <div class="doc-type">Documento 04 — Diagrama de Classes UML de Domínio</div>
  </div>
  <div class="meta">
    <strong>Data:</strong> 02/11/2026<br>
    <strong>Autor:</strong> Equipe CosturaOS<br>
    <strong>Versão:</strong> 2.0 (Unidade II)
  </div>
</div>

<div class="sec-title">1. Diagrama de Classes de Domínio do Software</div>
<div class="diagram-wrap">
  <svg width="670" height="340" viewBox="0 0 670 340" xmlns="http://www.w3.org/2000/svg">
    <!-- CLIENTE -->
    <rect x="10" y="10" width="165" height="110" fill="#ffffff" stroke="#1e3a8a" stroke-width="1.3"/>
    <rect x="10" y="10" width="165" height="18" fill="#1e3a8a"/>
    <text x="92" y="22" fill="#ffffff" font-size="7.5" font-weight="bold" text-anchor="middle">Cliente</text>
    <text x="15" y="38" fill="#0f172a" font-size="6.5">+ id: UUID</text>
    <text x="15" y="48" fill="#0f172a" font-size="6.5">+ nome: String</text>
    <text x="15" y="58" fill="#0f172a" font-size="6.5">+ telefone: String</text>
    <text x="15" y="68" fill="#0f172a" font-size="6.5">+ whatsapp: String</text>
    <text x="15" y="78" fill="#0f172a" font-size="6.5">+ cpfCnpj: String</text>
    <line x1="10" y1="83" x2="175" y2="83" stroke="#cbd5e1" stroke-width="0.8"/>
    <text x="15" y="94" fill="#1e40af" font-size="6.5">+ cadastrar(): void</text>
    <text x="15" y="104" fill="#1e40af" font-size="6.5">+ listarEquipamentos(): List</text>
    <text x="15" y="114" fill="#1e40af" font-size="6.5">+ buscarPorTelefone(): Cliente</text>

    <!-- EQUIPAMENTO -->
    <rect x="10" y="160" width="165" height="115" fill="#ffffff" stroke="#1e3a8a" stroke-width="1.3"/>
    <rect x="10" y="160" width="165" height="18" fill="#1e3a8a"/>
    <text x="92" y="172" fill="#ffffff" font-size="7.5" font-weight="bold" text-anchor="middle">Equipamento</text>
    <text x="15" y="188" fill="#0f172a" font-size="6.5">+ id: UUID</text>
    <text x="15" y="198" fill="#0f172a" font-size="6.5">+ clienteId: UUID</text>
    <text x="15" y="208" fill="#0f172a" font-size="6.5">+ tipo: TipoMaquina</text>
    <text x="15" y="218" fill="#0f172a" font-size="6.5">+ marca: String</text>
    <text x="15" y="228" fill="#0f172a" font-size="6.5">+ modelo: String</text>
    <text x="15" y="238" fill="#0f172a" font-size="6.5">+ numeroSerie: String</text>
    <line x1="10" y1="243" x2="175" y2="243" stroke="#cbd5e1" stroke-width="0.8"/>
    <text x="15" y="254" fill="#1e40af" font-size="6.5">+ vincularCliente(c: Cliente): void</text>
    <text x="15" y="264" fill="#1e40af" font-size="6.5">+ obterHistorico(): List&lt;OS&gt;</text>

    <line x1="92" y1="120" x2="92" y2="160" stroke="#0f172a" stroke-width="1.2"/>
    <text x="96" y="132" fill="#0f172a" font-size="6.5">1</text>
    <text x="96" y="152" fill="#0f172a" font-size="6.5">0..*</text>

    <!-- ORDEM_SERVICO -->
    <rect x="230" y="20" width="195" height="180" fill="#ffffff" stroke="#1e3a8a" stroke-width="1.5"/>
    <rect x="230" y="20" width="195" height="18" fill="#1e3a8a"/>
    <text x="327" y="32" fill="#ffffff" font-size="7.5" font-weight="bold" text-anchor="middle">OrdemServico</text>
    <text x="235" y="48" fill="#0f172a" font-size="6.5">+ id: UUID</text>
    <text x="235" y="58" fill="#0f172a" font-size="6.5">+ numeroOS: String</text>
    <text x="235" y="68" fill="#0f172a" font-size="6.5">+ status: StatusOS</text>
    <text x="235" y="78" fill="#0f172a" font-size="6.5">+ classificacaoTempo: TipoTempo</text>
    <text x="235" y="88" fill="#0f172a" font-size="6.5">+ defeitoRelatado: String</text>
    <text x="235" y="98" fill="#0f172a" font-size="6.5">+ laudoTecnico: String</text>
    <text x="235" y="108" fill="#0f172a" font-size="6.5">+ dataEntrada: DateTime</text>
    <text x="235" y="118" fill="#0f172a" font-size="6.5">+ dataConclusao: DateTime</text>
    <text x="235" y="128" fill="#0f172a" font-size="6.5">+ valorTotal: Decimal</text>
    <line x1="230" y1="133" x2="425" y2="133" stroke="#cbd5e1" stroke-width="0.8"/>
    <text x="235" y="144" fill="#1e40af" font-size="6.5">+ abrirOS(c, eq, check, tempo): OS</text>
    <text x="235" y="154" fill="#1e40af" font-size="6.5">+ triarComplexidade(t: TipoTempo): void</text>
    <text x="235" y="164" fill="#1e40af" font-size="6.5">+ adicionarItem(item: Item): void</text>
    <text x="235" y="174" fill="#1e40af" font-size="6.5">+ atualizarStatus(novoStatus): void</text>
    <text x="235" y="184" fill="#1e40af" font-size="6.5">+ calcularTotal(): Decimal</text>
    <text x="235" y="194" fill="#1e40af" font-size="6.5">+ emitirTermoGarantia(): Documento</text>

    <line x1="175" y1="65" x2="230" y2="65" stroke="#0f172a" stroke-width="1.2"/>
    <text x="180" y="60" fill="#0f172a" font-size="6.5">1</text>
    <text x="218" y="60" fill="#0f172a" font-size="6.5">0..*</text>

    <line x1="175" y1="210" x2="260" y2="210" stroke="#0f172a" stroke-width="1.2"/>
    <line x1="260" y1="210" x2="260" y2="200" stroke="#0f172a" stroke-width="1.2"/>
    <text x="180" y="205" fill="#0f172a" font-size="6.5">1</text>
    <text x="250" y="215" fill="#0f172a" font-size="6.5">0..*</text>

    <!-- CHECKLIST -->
    <rect x="470" y="10" width="190" height="120" fill="#ffffff" stroke="#1e3a8a" stroke-width="1.3"/>
    <rect x="470" y="10" width="190" height="18" fill="#1e3a8a"/>
    <text x="565" y="22" fill="#ffffff" font-size="7.5" font-weight="bold" text-anchor="middle">ChecklistAcessorios</text>
    <text x="475" y="38" fill="#0f172a" font-size="6.5">+ id: UUID | pedalEletrico: Boolean</text>
    <text x="475" y="48" fill="#0f172a" font-size="6.5">+ caboForca: Boolean | caixaBobina: Boolean</text>
    <text x="475" y="58" fill="#0f172a" font-size="6.5">+ calcadoresAdicionais: String</text>
    <text x="475" y="68" fill="#0f172a" font-size="6.5">+ bastidoresBordar: String</text>
    <line x1="470" y1="73" x2="660" y2="73" stroke="#cbd5e1" stroke-width="0.8"/>
    <text x="475" y="84" fill="#1e40af" font-size="6.5">+ conferirEntrada(): void</text>
    <text x="475" y="94" fill="#1e40af" font-size="6.5">+ conferirDevolucao(): Boolean</text>
    <text x="475" y="104" fill="#1e40af" font-size="6.5">+ gerarRelatorioPerifericos(): String</text>

    <polygon points="425,70 435,65 445,70 435,75" fill="#0f172a"/>
    <line x1="445" y1="70" x2="470" y2="70" stroke="#0f172a" stroke-width="1.2"/>
    <text x="448" y="65" fill="#0f172a" font-size="6.5">1</text>
    <text x="460" y="65" fill="#0f172a" font-size="6.5">1</text>

    <!-- ITEM_SERVICO_PECA -->
    <rect x="470" y="150" width="190" height="95" fill="#ffffff" stroke="#1e3a8a" stroke-width="1.3"/>
    <rect x="470" y="150" width="190" height="18" fill="#1e3a8a"/>
    <text x="565" y="162" fill="#ffffff" font-size="7.5" font-weight="bold" text-anchor="middle">ItemServicoPeca</text>
    <text x="475" y="178" fill="#0f172a" font-size="6.5">+ id: UUID | tipo: TipoItem</text>
    <text x="475" y="188" fill="#0f172a" font-size="6.5">+ descricao: String | quantidade: Int</text>
    <text x="475" y="198" fill="#0f172a" font-size="6.5">+ valorUnitario: Decimal | subtotal: Decimal</text>
    <line x1="470" y1="203" x2="660" y2="203" stroke="#cbd5e1" stroke-width="0.8"/>
    <text x="475" y="214" fill="#1e40af" font-size="6.5">+ calcularSubtotal(): Decimal</text>

    <polygon points="425,145 435,140 445,145 435,150" fill="#0f172a"/>
    <line x1="445" y1="145" x2="455" y2="145" stroke="#0f172a" stroke-width="1.2"/>
    <line x1="455" y1="145" x2="455" y2="185" stroke="#0f172a" stroke-width="1.2"/>
    <line x1="455" y1="185" x2="470" y2="185" stroke="#0f172a" stroke-width="1.2"/>
    <text x="448" y="140" fill="#0f172a" font-size="6.5">1</text>
    <text x="460" y="180" fill="#0f172a" font-size="6.5">0..*</text>

    <!-- HISTORICO -->
    <rect x="230" y="240" width="180" height="85" fill="#ffffff" stroke="#1e3a8a" stroke-width="1.3"/>
    <rect x="230" y="240" width="180" height="18" fill="#1e3a8a"/>
    <text x="320" y="252" fill="#ffffff" font-size="7.5" font-weight="bold" text-anchor="middle">HistoricoStatus</text>
    <text x="235" y="268" fill="#0f172a" font-size="6.5">+ id: UUID | statusAnterior: StatusOS</text>
    <text x="235" y="278" fill="#0f172a" font-size="6.5">+ statusNovo: StatusOS | data: DateTime</text>
    <line x1="230" y1="283" x2="410" y2="283" stroke="#cbd5e1" stroke-width="0.8"/>
    <text x="235" y="294" fill="#1e40af" font-size="6.5">+ registrarTransicao(): void</text>

    <line x1="320" y1="200" x2="320" y2="240" stroke="#0f172a" stroke-width="1.2"/>
    <text x="325" y="210" fill="#0f172a" font-size="6.5">1</text>
    <text x="325" y="235" fill="#0f172a" font-size="6.5">1..*</text>

    <!-- PAGAMENTO -->
    <rect x="470" y="260" width="190" height="75" fill="#ffffff" stroke="#1e3a8a" stroke-width="1.3"/>
    <rect x="470" y="260" width="190" height="18" fill="#1e3a8a"/>
    <text x="565" y="272" fill="#ffffff" font-size="7.5" font-weight="bold" text-anchor="middle">Pagamento</text>
    <text x="475" y="288" fill="#0f172a" font-size="6.5">+ id: UUID | valor: Decimal</text>
    <text x="475" y="298" fill="#0f172a" font-size="6.5">+ metodo: MetodoPagamento | status: Status</text>
    <line x1="470" y1="303" x2="660" y2="303" stroke="#cbd5e1" stroke-width="0.8"/>
    <text x="475" y="314" fill="#1e40af" font-size="6.5">+ gerarPixSandbox() | confirmar(): void</text>

    <line x1="425" y1="180" x2="450" y2="180" stroke="#0f172a" stroke-width="1.2"/>
    <line x1="450" y1="180" x2="450" y2="295" stroke="#0f172a" stroke-width="1.2"/>
    <line x1="450" y1="295" x2="470" y2="295" stroke="#0f172a" stroke-width="1.2"/>
    <text x="428" y="175" fill="#0f172a" font-size="6.5">1</text>
    <text x="460" y="290" fill="#0f172a" font-size="6.5">0..*</text>
  </svg>
  <div class="diagram-caption">Figura 2 — Diagrama de Classes UML de Domínio do CosturaOS</div>
</div>

<div class="footer">
  <span>UFERSA — Engenharia de Software 2026.2 | CosturaOS</span>
  <span>Documento 04 — Classes UML • Página 1 de 1</span>
</div>
</body></html>"""

# 5. DER (DIAGRAMA ENTIDADE-RELACIONAMENTO)
docs["05_Diagrama_Entidade_Relacionamento_DER"] = f"""<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><title>Diagrama Entidade-Relacionamento — CosturaOS</title><style>{css_common}</style></head><body>
<div class="header">
  <div>
    <h1>Universidade Federal Rural do Semi-Árido — UFERSA</h1>
    <h2>Engenharia de Software 2026.2 | Sistema CosturaOS</h2>
    <div class="doc-type">Documento 05 — Diagrama Entidade-Relacionamento (DER Lógico)</div>
  </div>
  <div class="meta">
    <strong>Data:</strong> 02/11/2026<br>
    <strong>Autor:</strong> Equipe CosturaOS<br>
    <strong>Versão:</strong> 2.0 (Unidade II)
  </div>
</div>

<div class="sec-title">1. Modelo Lógico Relacional de Banco de Dados (PostgreSQL / Supabase)</div>
<div class="diagram-wrap">
  <svg width="670" height="340" viewBox="0 0 670 340" xmlns="http://www.w3.org/2000/svg">
    <!-- CLIENTE -->
    <rect x="5" y="10" width="165" height="110" fill="#ffffff" stroke="#1e3a8a" stroke-width="1.4"/>
    <rect x="5" y="10" width="165" height="18" fill="#1e3a8a"/>
    <text x="87" y="22" fill="#ffffff" font-size="7.5" font-weight="bold" text-anchor="middle">CLIENTE</text>
    <text x="12" y="38" fill="#b91c1c" font-size="6.5" font-weight="bold">PK  id: UUID</text>
    <text x="12" y="48" fill="#0f172a" font-size="6.5">     nome: VARCHAR(150)</text>
    <text x="12" y="58" fill="#0f172a" font-size="6.5">     telefone: VARCHAR(20)</text>
    <text x="12" y="68" fill="#0f172a" font-size="6.5">     whatsapp: VARCHAR(20)</text>
    <text x="12" y="78" fill="#0f172a" font-size="6.5">     cpf_cnpj: VARCHAR(20)</text>
    <text x="12" y="88" fill="#0f172a" font-size="6.5">     endereco: TEXT</text>
    <text x="12" y="98" fill="#64748b" font-size="6.5">     criado_em: TIMESTAMPTZ</text>

    <!-- EQUIPAMENTO -->
    <rect x="5" y="155" width="165" height="120" fill="#ffffff" stroke="#1e3a8a" stroke-width="1.4"/>
    <rect x="5" y="155" width="165" height="18" fill="#1e3a8a"/>
    <text x="87" y="167" fill="#ffffff" font-size="7.5" font-weight="bold" text-anchor="middle">EQUIPAMENTO</text>
    <text x="12" y="183" fill="#b91c1c" font-size="6.5" font-weight="bold">PK  id: UUID</text>
    <text x="12" y="193" fill="#0369a1" font-size="6.5" font-weight="bold">FK  cliente_id: UUID</text>
    <text x="12" y="203" fill="#0f172a" font-size="6.5">     tipo_maquina: VARCHAR(50)</text>
    <text x="12" y="213" fill="#0f172a" font-size="6.5">     marca: VARCHAR(80)</text>
    <text x="12" y="223" fill="#0f172a" font-size="6.5">     modelo: VARCHAR(80)</text>
    <text x="12" y="233" fill="#0f172a" font-size="6.5">     numero_serie: VARCHAR(100)</text>
    <text x="12" y="243" fill="#0f172a" font-size="6.5">     estado_conservacao: TEXT</text>
    <text x="12" y="253" fill="#64748b" font-size="6.5">     criado_em: TIMESTAMPTZ</text>

    <line x1="87" y1="120" x2="87" y2="155" stroke="#0f172a" stroke-width="1.2"/>
    <circle cx="87" cy="123" r="2.5" fill="#ffffff" stroke="#0f172a"/>
    <path d="M 82 150 L 87 155 L 92 150" fill="none" stroke="#0f172a" stroke-width="1.2"/>

    <!-- ORDEM_SERVICO -->
    <rect x="225" y="10" width="200" height="195" fill="#ffffff" stroke="#1e3a8a" stroke-width="1.6"/>
    <rect x="225" y="10" width="200" height="18" fill="#1e3a8a"/>
    <text x="325" y="22" fill="#ffffff" font-size="7.5" font-weight="bold" text-anchor="middle">ORDEM_SERVICO</text>
    <text x="232" y="38" fill="#b91c1c" font-size="6.5" font-weight="bold">PK  id: UUID</text>
    <text x="232" y="48" fill="#0f172a" font-size="6.5">UK  numero_os: VARCHAR(30)</text>
    <text x="232" y="58" fill="#0369a1" font-size="6.5" font-weight="bold">FK  cliente_id: UUID</text>
    <text x="232" y="68" fill="#0369a1" font-size="6.5" font-weight="bold">FK  equipamento_id: UUID</text>
    <text x="232" y="78" fill="#0f172a" font-size="6.5">     status: VARCHAR(30)</text>
    <text x="232" y="88" fill="#0f172a" font-size="6.5">     classificacao_tempo: VARCHAR(30)</text>
    <text x="232" y="98" fill="#0f172a" font-size="6.5">     defeito_relatado: TEXT</text>
    <text x="232" y="108" fill="#0f172a" font-size="6.5">     laudo_tecnico: TEXT</text>
    <text x="232" y="118" fill="#0f172a" font-size="6.5">     data_entrada: TIMESTAMPTZ</text>
    <text x="232" y="128" fill="#0f172a" font-size="6.5">     previsao_entrega: TIMESTAMPTZ</text>
    <text x="232" y="138" fill="#0f172a" font-size="6.5">     data_conclusao: TIMESTAMPTZ</text>
    <text x="232" y="148" fill="#0f172a" font-size="6.5">     valor_servicos: NUMERIC(10,2)</text>
    <text x="232" y="158" fill="#0f172a" font-size="6.5">     valor_pecas: NUMERIC(10,2)</text>
    <text x="232" y="168" fill="#0f172a" font-size="6.5">     valor_desconto: NUMERIC(10,2)</text>
    <text x="232" y="178" fill="#15803d" font-size="6.5" font-weight="bold">     valor_total: NUMERIC(10,2)</text>

    <line x1="170" y1="58" x2="225" y2="58" stroke="#0f172a" stroke-width="1.2"/>
    <path d="M 220 53 L 225 58 L 220 63" fill="none" stroke="#0f172a" stroke-width="1.2"/>

    <line x1="170" y1="210" x2="245" y2="210" stroke="#0f172a" stroke-width="1.2"/>
    <line x1="245" y1="210" x2="245" y2="205" stroke="#0f172a" stroke-width="1.2"/>
    <path d="M 240 205 L 245 200 L 250 205" fill="none" stroke="#0f172a" stroke-width="1.2"/>

    <!-- CHECKLIST -->
    <rect x="475" y="10" width="185" height="120" fill="#ffffff" stroke="#1e3a8a" stroke-width="1.4"/>
    <rect x="475" y="10" width="185" height="18" fill="#1e3a8a"/>
    <text x="567" y="22" fill="#ffffff" font-size="7.5" font-weight="bold" text-anchor="middle">CHECKLIST_ACESSORIOS</text>
    <text x="482" y="38" fill="#b91c1c" font-size="6.5" font-weight="bold">PK  id: UUID</text>
    <text x="482" y="48" fill="#0369a1" font-size="6.5" font-weight="bold">FK  ordem_servico_id: UUID (UK)</text>
    <text x="482" y="58" fill="#0f172a" font-size="6.5">     pedal_eletrico: BOOLEAN</text>
    <text x="482" y="68" fill="#0f172a" font-size="6.5">     cabo_forca: BOOLEAN</text>
    <text x="482" y="78" fill="#0f172a" font-size="6.5">     caixa_bobina: BOOLEAN</text>
    <text x="482" y="88" fill="#0f172a" font-size="6.5">     qtd_bobinas: INT</text>
    <text x="482" y="98" fill="#0f172a" font-size="6.5">     calcador_instalado: BOOLEAN</text>
    <text x="482" y="108" fill="#0f172a" font-size="6.5">     calcadores_adicionais: TEXT</text>
    <text x="482" y="118" fill="#0f172a" font-size="6.5">     bastidores_bordar: TEXT</text>

    <line x1="425" y1="68" x2="475" y2="68" stroke="#0f172a" stroke-width="1.2"/>
    <line x1="435" y1="64" x2="435" y2="72" stroke="#0f172a"/>
    <line x1="465" y1="64" x2="465" y2="72" stroke="#0f172a"/>

    <!-- ITEM_SERVICO_PECA -->
    <rect x="475" y="150" width="185" height="95" fill="#ffffff" stroke="#1e3a8a" stroke-width="1.4"/>
    <rect x="475" y="150" width="185" height="18" fill="#1e3a8a"/>
    <text x="567" y="162" fill="#ffffff" font-size="7.5" font-weight="bold" text-anchor="middle">ITEM_SERVICO_PECA</text>
    <text x="482" y="178" fill="#b91c1c" font-size="6.5" font-weight="bold">PK  id: UUID</text>
    <text x="482" y="188" fill="#0369a1" font-size="6.5" font-weight="bold">FK  ordem_servico_id: UUID</text>
    <text x="482" y="198" fill="#0f172a" font-size="6.5">     tipo: VARCHAR(20) (servico|peca)</text>
    <text x="482" y="208" fill="#0f172a" font-size="6.5">     descricao: VARCHAR(150)</text>
    <text x="482" y="218" fill="#0f172a" font-size="6.5">     quantidade: INT</text>
    <text x="482" y="228" fill="#0f172a" font-size="6.5">     valor_unitario: NUMERIC(10,2)</text>
    <text x="482" y="238" fill="#15803d" font-size="6.5">     subtotal: NUMERIC(10,2)</text>

    <line x1="425" y1="140" x2="455" y2="140" stroke="#0f172a" stroke-width="1.2"/>
    <line x1="455" y1="140" x2="455" y2="188" stroke="#0f172a" stroke-width="1.2"/>
    <line x1="455" y1="188" x2="475" y2="188" stroke="#0f172a" stroke-width="1.2"/>
    <path d="M 470 183 L 475 188 L 470 193" fill="none" stroke="#0f172a" stroke-width="1.2"/>
    <text x="457" y="184" fill="#0f172a" font-size="5.8">0..N</text>

    <!-- HISTORICO -->
    <rect x="225" y="235" width="200" height="90" fill="#ffffff" stroke="#1e3a8a" stroke-width="1.4"/>
    <rect x="225" y="235" width="200" height="18" fill="#1e3a8a"/>
    <text x="325" y="247" fill="#ffffff" font-size="7.5" font-weight="bold" text-anchor="middle">HISTORICO_STATUS</text>
    <text x="232" y="263" fill="#b91c1c" font-size="6.5" font-weight="bold">PK  id: UUID</text>
    <text x="232" y="273" fill="#0369a1" font-size="6.5" font-weight="bold">FK  ordem_servico_id: UUID</text>
    <text x="232" y="283" fill="#0f172a" font-size="6.5">     status_anterior: VARCHAR(30)</text>
    <text x="232" y="293" fill="#0f172a" font-size="6.5">     status_novo: VARCHAR(30)</text>
    <text x="232" y="303" fill="#0f172a" font-size="6.5">     responsavel: VARCHAR(100)</text>
    <text x="232" y="313" fill="#64748b" font-size="6.5">     data_mudanca: TIMESTAMPTZ</text>

    <line x1="325" y1="205" x2="325" y2="235" stroke="#0f172a" stroke-width="1.2"/>
    <path d="M 320 230 L 325 235 L 330 230" fill="none" stroke="#0f172a" stroke-width="1.2"/>

    <!-- PAGAMENTO -->
    <rect x="475" y="260" width="185" height="75" fill="#ffffff" stroke="#1e3a8a" stroke-width="1.4"/>
    <rect x="475" y="260" width="185" height="18" fill="#1e3a8a"/>
    <text x="567" y="272" fill="#ffffff" font-size="7.5" font-weight="bold" text-anchor="middle">PAGAMENTO</text>
    <text x="482" y="288" fill="#b91c1c" font-size="6.5" font-weight="bold">PK  id: UUID</text>
    <text x="482" y="298" fill="#0369a1" font-size="6.5" font-weight="bold">FK  ordem_servico_id: UUID</text>
    <text x="482" y="308" fill="#0f172a" font-size="6.5">     metodo: VARCHAR(30) | valor: NUMERIC</text>
    <text x="482" y="318" fill="#0f172a" font-size="6.5">     status: VARCHAR(30) | gateway_id: VARCHAR</text>
  </svg>
  <div class="diagram-caption">Figura 3 — Diagrama Entidade-Relacionamento Lógico (DER)</div>
</div>

<div class="footer">
  <span>UFERSA — Engenharia de Software 2026.2 | CosturaOS</span>
  <span>Documento 05 — DER • Página 1 de 1</span>
</div>
</body></html>"""

# 6. ARQUITETURA E ESTADOS DA OS
docs["06_Arquitetura_e_Estados_OS"] = f"""<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><title>Arquitetura e Estados da OS — CosturaOS</title><style>{css_common}</style></head><body>
<div class="header">
  <div>
    <h1>Universidade Federal Rural do Semi-Árido — UFERSA</h1>
    <h2>Engenharia de Software 2026.2 | Sistema CosturaOS</h2>
    <div class="doc-type">Documento 06 — Arquitetura de Software e Máquina de Estados da OS</div>
  </div>
  <div class="meta">
    <strong>Data:</strong> 02/11/2026<br>
    <strong>Autor:</strong> Equipe CosturaOS<br>
    <strong>Versão:</strong> 2.0 (Unidade II)
  </div>
</div>

<div class="sec-title">1. Arquitetura em Camadas (Clean Architecture Simplificada)</div>
<div class="diagram-wrap">
  <svg width="670" height="95" viewBox="0 0 670 95" xmlns="http://www.w3.org/2000/svg">
    <rect x="5" y="8" width="185" height="80" rx="4" fill="#f8fafc" stroke="#1e3a8a" stroke-width="1.3"/>
    <rect x="5" y="8" width="185" height="16" rx="4" fill="#1e3a8a"/>
    <text x="97" y="20" fill="#ffffff" font-size="7" font-weight="bold" text-anchor="middle">1. Apresentação (UI)</text>
    <rect x="15" y="28" width="165" height="24" rx="3" fill="#ffffff" stroke="#cbd5e1"/>
    <text x="97" y="40" fill="#0f172a" font-size="6.8" font-weight="bold" text-anchor="middle">Desktop Bancada (Tauri v2 / Rust)</text>
    <text x="97" y="49" fill="#64748b" font-size="6" text-anchor="middle">Ultraleve (&lt; 40MB) + Impressão Térmica</text>
    <rect x="15" y="56" width="165" height="24" rx="3" fill="#ffffff" stroke="#cbd5e1"/>
    <text x="97" y="68" fill="#0f172a" font-size="6.8" font-weight="bold" text-anchor="middle">Portal Web Mobile (React/Vite)</text>
    <text x="97" y="77" fill="#64748b" font-size="6" text-anchor="middle">Consulta de OS Pública pelo Celular</text>

    <polygon points="228,48 222,44 222,52" fill="#2563eb"/>
    <path d="M 190 48 L 226 48" stroke="#2563eb" stroke-width="1.8"/>

    <rect x="232" y="8" width="195" height="80" rx="4" fill="#f8fafc" stroke="#2563eb" stroke-width="1.3"/>
    <rect x="232" y="8" width="195" height="16" rx="4" fill="#2563eb"/>
    <text x="329" y="20" fill="#ffffff" font-size="7" font-weight="bold" text-anchor="middle">2. Borda & Aplicação (Edge/Node)</text>
    <rect x="242" y="28" width="175" height="24" rx="3" fill="#ffffff" stroke="#cbd5e1"/>
    <text x="329" y="40" fill="#0f172a" font-size="6.8" font-weight="bold" text-anchor="middle">Hospedagem & CI/CD (Vercel)</text>
    <text x="329" y="49" fill="#64748b" font-size="6" text-anchor="middle">Deploy Contínuo Automático por PR</text>
    <rect x="242" y="56" width="175" height="24" rx="3" fill="#ffffff" stroke="#cbd5e1"/>
    <text x="329" y="68" fill="#0f172a" font-size="6.8" font-weight="bold" text-anchor="middle">API Serverless TypeScript</text>
    <text x="329" y="77" fill="#64748b" font-size="6" text-anchor="middle">Regras de Negócio e Casos de Uso</text>

    <polygon points="468,48 462,44 462,52" fill="#059669"/>
    <path d="M 427 48 L 466 48" stroke="#059669" stroke-width="1.8"/>

    <rect x="472" y="8" width="190" height="80" rx="4" fill="#f0fdf4" stroke="#059669" stroke-width="1.3"/>
    <rect x="472" y="8" width="190" height="16" rx="4" fill="#059669"/>
    <text x="567" y="20" fill="#ffffff" font-size="7" font-weight="bold" text-anchor="middle">3. Dados & Serviços</text>
    <rect x="482" y="28" width="170" height="24" rx="3" fill="#ffffff" stroke="#a7f3d0"/>
    <text x="567" y="40" fill="#065f46" font-size="6.8" font-weight="bold" text-anchor="middle">Supabase (PostgreSQL Nuvem)</text>
    <text x="567" y="49" fill="#047857" font-size="6" text-anchor="middle">Banco Relacional, Auth e Realtime</text>
    <rect x="482" y="56" width="170" height="24" rx="3" fill="#ffffff" stroke="#a7f3d0"/>
    <text x="567" y="68" fill="#065f46" font-size="6.8" font-weight="bold" text-anchor="middle">Gateways Sandbox & WhatsApp</text>
    <text x="567" y="77" fill="#047857" font-size="6" text-anchor="middle">Mercado Pago (PIX) + Links wa.me</text>
  </svg>
  <div class="diagram-caption">Figura 4 — Arquitetura de Software em Camadas do CosturaOS</div>
</div>

<div class="sec-title">2. Ciclo de Vida da Ordem de Serviço (Máquina de Estados)</div>
<div class="diagram-wrap">
  <svg width="670" height="106" viewBox="0 0 670 106" xmlns="http://www.w3.org/2000/svg">
    <rect x="5" y="20" width="85" height="34" rx="4" fill="#f1f5f9" stroke="#1e3a8a" stroke-width="1.3"/>
    <text x="47" y="35" fill="#1e3a8a" font-size="6.8" font-weight="bold" text-anchor="middle">RECEBIDA</text>
    <text x="47" y="45" fill="#64748b" font-size="6" text-anchor="middle">Balcão / Entrada</text>

    <polygon points="112,37 106,33 106,41" fill="#2563eb"/>
    <path d="M 90 37 L 110 37" stroke="#2563eb" stroke-width="1.5"/>

    <rect x="115" y="20" width="95" height="34" rx="4" fill="#f1f5f9" stroke="#1e3a8a" stroke-width="1.3"/>
    <text x="162" y="35" fill="#1e3a8a" font-size="6.8" font-weight="bold" text-anchor="middle">DIAGNÓSTICO</text>
    <text x="162" y="45" fill="#64748b" font-size="6" text-anchor="middle">Avaliação Mecânica</text>

    <polygon points="232,37 226,33 226,41" fill="#2563eb"/>
    <path d="M 210 37 L 230 37" stroke="#2563eb" stroke-width="1.5"/>

    <rect x="235" y="20" width="105" height="34" rx="4" fill="#fef3c7" stroke="#d97706" stroke-width="1.3"/>
    <text x="287" y="35" fill="#b45309" font-size="6.6" font-weight="bold" text-anchor="middle">AGUARD. APROVAÇÃO</text>
    <text x="287" y="45" fill="#78350f" font-size="6" text-anchor="middle">Orçamento WhatsApp</text>

    <polygon points="362,37 356,33 356,41" fill="#2563eb"/>
    <path d="M 340 37 L 360 37" stroke="#2563eb" stroke-width="1.5"/>

    <rect x="365" y="20" width="95" height="34" rx="4" fill="#e0e7ff" stroke="#4338ca" stroke-width="1.3"/>
    <text x="412" y="35" fill="#3730a3" font-size="6.8" font-weight="bold" text-anchor="middle">EM BANCADA</text>
    <text x="412" y="45" fill="#4338ca" font-size="6" text-anchor="middle">Execução do Reparo</text>

    <rect x="365" y="60" width="95" height="18" rx="3" fill="#fff1f2" stroke="#e11d48" stroke-width="1" stroke-dasharray="2,2"/>
    <text x="412" y="72" fill="#be123c" font-size="6.2" font-weight="bold" text-anchor="middle">Aguardando Peça</text>
    <path d="M 412 54 L 412 60" stroke="#e11d48" stroke-width="1"/>

    <polygon points="482,37 476,33 476,41" fill="#059669"/>
    <path d="M 460 37 L 480 37" stroke="#059669" stroke-width="1.5"/>

    <rect x="485" y="20" width="85" height="34" rx="4" fill="#ecfdf5" stroke="#059669" stroke-width="1.3"/>
    <text x="527" y="35" fill="#065f46" font-size="6.8" font-weight="bold" text-anchor="middle">PRONTA</text>
    <text x="527" y="45" fill="#047857" font-size="6" text-anchor="middle">Avisar Retirada</text>

    <text x="582" y="9" fill="#166534" font-size="5.6" text-anchor="middle">[checklist de devolução ok e OS quitada]</text>
    <text x="582" y="16" fill="#166534" font-size="5.6" text-anchor="middle">/ emitir garantia de 90 dias</text>
    <polygon points="592,37 586,33 586,41" fill="#059669"/>
    <path d="M 570 37 L 590 37" stroke="#059669" stroke-width="1.5"/>

    <rect x="595" y="20" width="70" height="34" rx="4" fill="#dcfce7" stroke="#16a34a" stroke-width="1.3"/>
    <text x="630" y="35" fill="#15803d" font-size="6.8" font-weight="bold" text-anchor="middle">ENTREGUE</text>
    <text x="630" y="45" fill="#166534" font-size="6" text-anchor="middle">Devolução Conferida</text>

    <polygon points="283,72 291,72 287,78" fill="#64748b"/>
    <path d="M 287 54 L 287 73" stroke="#64748b" stroke-width="1.3"/>
    <text x="291" y="66" fill="#475569" font-size="5.6">reprovado</text>

    <rect x="235" y="78" width="105" height="22" rx="4" fill="#f1f5f9" stroke="#64748b" stroke-width="1.3"/>
    <text x="287" y="92" fill="#334155" font-size="6.6" font-weight="bold" text-anchor="middle">RECUSADA</text>

    <path d="M 340 89 L 630 89 L 630 59" fill="none" stroke="#64748b" stroke-width="1.3"/>
    <polygon points="626,60 634,60 630,54" fill="#64748b"/>
    <text x="510" y="98" fill="#475569" font-size="5.6" text-anchor="middle">retirada sem reparo [checklist de devolução ok] — sem termo de garantia</text>
  </svg>
  <div class="diagram-caption">Figura 5 — Máquina de Estados da Ordem de Serviço</div>
</div>

<div class="footer">
  <span>UFERSA — Engenharia de Software 2026.2 | CosturaOS</span>
  <span>Documento 06 — Arquitetura e Estados • Página 1 de 1</span>
</div>
</body></html>"""

# 7. GUIA DE TAREFAS DA EQUIPE E CRONOGRAMA
docs["07_Guia_Tarefas_Equipe_e_Cronograma"] = f"""<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><title>Guia de Tarefas da Equipe e Cronograma — CosturaOS</title><style>{css_common}</style></head><body>
<div class="header">
  <div>
    <h1>Universidade Federal Rural do Semi-Árido — UFERSA</h1>
    <h2>Engenharia de Software 2026.2 | Sistema CosturaOS</h2>
    <div class="doc-type">Documento 07 — Guia de Atribuições Individuais e Cronograma de Entregas</div>
  </div>
  <div class="meta">
    <strong>Data:</strong> 02/11/2026<br>
    <strong>Distribuição:</strong> 5 Integrantes<br>
    <strong>Versão:</strong> 2.0 (Unidade II / III)
  </div>
</div>

<div class="sec-title">1. Cronograma Oficial e Marcos da Disciplina (UFERSA 2026.2)</div>
<div class="box-callout">
  <strong>Parâmetros Oficiais do Calendário Acadêmico:</strong><br>
  • <strong>Unidade II (Fechamento):</strong> 29/09/2026 a <strong>03/11/2026</strong> (Entrega Documental de Requisitos + UML/DER).<br>
  • <strong>Unidade III (Desenvolvimento & Testes):</strong> 04/11/2026 a <strong>20/11/2026</strong> (Congelamento Final do Código).<br>
  • <strong>Margem de Folga Garantida:</strong> Congelamento em 20/11 confere <strong>17 dias de folga antes do fim das aulas (07/12)</strong> e <strong>25 dias antes dos Exames Finais (08/12)</strong>!
</div>

<div class="sec-title">2. Guia de Atribuições e Tarefas por Integrante</div>

<div class="box-member">
  <div class="box-member-title">1. Guilherme Silva Aguiar (Gil) — Tech Lead, Arquiteto & Scrum Master (12h/sem)</div>
  <p>• Arquitetura, DevOps/CI-CD na Vercel e banco Supabase (PostgreSQL).</p>
  <p>• Scaffolding do projeto (Vite + React + TypeScript + Tailwind), revisão mandatória de PRs e envoltório desktop Tauri v2.</p>
</div>

<div class="box-member">
  <div class="box-member-title">2. João Victor Ferreira da Silva — Frontend Developer & UI/UX (8h/sem)</div>
  <p>• Construção de componentes visuais em React com Tailwind CSS e shadcn/ui.</p>
  <p>• Implementação da tela de recepção com checklist de acessórios e portal público web mobile de consulta de OS.</p>
</div>

<div class="box-member">
  <div class="box-member-title">3. Lucas Assis da Costa Pereira — Full Stack Developer (8h/sem)</div>
  <p>• Implementação das regras de negócio, endpoints de API e tipagens TypeScript.</p>
  <p>• Módulo de catálogo de máquinas de costura e bordar e validações de esquemas de dados.</p>
</div>

<div class="box-member">
  <div class="box-member-title">4. Anderson da Cruz Almeida — Full Stack Developer (8h/sem)</div>
  <p>• Implementação da máquina de estados da OS (Recebida, Em Bancada, Pronta, Entregue).</p>
  <p>• Painel visual Kanban de bancada da oficina e histórico de manutenções por número de série.</p>
</div>

<div class="box-member">
  <div class="box-member-title">5. Roniere Freire de Oliveira Junior — Full Stack & Representante do Cliente (8h/sem)</div>
  <p>• Implementação do módulo de clientes, elaboração de laudo técnico preliminar e cálculo de orçamentos.</p>
  <p>• Integração com WhatsApp para disparo de mensagens e validação contínua com a oficina real do seu pai.</p>
</div>

<div class="sec-title">3. Acordo de Convivência e Processo Git</div>
<ul>
  <li><strong>Reunião Semanal Síncrona:</strong> Toda terça-feira às 20h00 (Google Meet / Discord) com duração de 45 min.</li>
  <li><strong>Daily Assíncrona no WhatsApp:</strong> Responder até as 18h: <em>1) O que fiz? 2) O que farei? 3) Algum impedimento?</em></li>
  <li><strong>Fluxo Git:</strong> NUNCA commitar na <code>main</code>. Criar branch <code>feature/nome-da-tarefa</code> e abrir Pull Request para o Tech Lead.</li>
</ul>

<div class="footer">
  <span>UFERSA — Engenharia de Software 2026.2 | CosturaOS</span>
  <span>Documento 07 — Guia da Equipe • Página 1 de 1</span>
</div>
</body></html>"""

print("Gerando arquivos HTML e PDFs...")
for name, html_content in docs.items():
    html_file = os.path.join(base_dir, f"{name}.html")
    pdf_file = os.path.join(base_dir, f"{name}.pdf")
    
    with open(html_file, "w", encoding="utf-8") as f:
        f.write(html_content)
        
    cmd = [
        chrome_path,
        "--headless=new",
        "--disable-gpu",
        f'--print-to-pdf={pdf_file}',
        "--no-pdf-header-footer",
        html_file
    ]
    subprocess.run(cmd, check=True)
    
    # Copiar para os destinos
    for dest_dir in [dist_desktop, dist_repo, dist_obsidian]:
        shutil.copy2(pdf_file, os.path.join(dest_dir, f"{name}.pdf"))
    print(f"OK: {name}.pdf")

# Copiar o consolidado de 6 páginas também para a pasta
shutil.copy2(os.path.join(base_dir, "Documento_Completo_Engenharia_Software_CosturaOS.pdf"), os.path.join(dist_desktop, "00_Documento_Completo_Consolidado.pdf"))
shutil.copy2(os.path.join(base_dir, "Documento_Completo_Engenharia_Software_CosturaOS.pdf"), os.path.join(dist_repo, "00_Documento_Completo_Consolidado.pdf"))
shutil.copy2(os.path.join(base_dir, "Documento_Completo_Engenharia_Software_CosturaOS.pdf"), os.path.join(dist_obsidian, "00_Documento_Completo_Consolidado.pdf"))

print("Todos os PDFs individuais foram gerados e sincronizados com sucesso!")
