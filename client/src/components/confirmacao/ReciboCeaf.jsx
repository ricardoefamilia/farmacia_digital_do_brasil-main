/**
 * Gera e abre uma janela de impressão com o recibo CEAF em PDF.
 * Não é um componente React — é uma função utilitária chamada diretamente.
 */
export function imprimirReciboCeaf({ solicitacao, govSession, farmacia }) {
  const now = new Date();
  const dataHora = now.toLocaleString("pt-BR", {
    day: "2-digit", month: "2-digit", year: "numeric",
    hour: "2-digit", minute: "2-digit", second: "2-digit",
  });

  const medicamentosHtml = (solicitacao.medicamentos_prescritos || [])
    .map((med, i) => `
      <tr>
        <td>${i + 1}</td>
        <td>${med.nome || "-"}</td>
        <td>${med.quantidade_mensal || med.posologia || med.dose || "-"}</td>
      </tr>
    `).join("");

  const html = `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8"/>
  <title>Recibo de Solicitação CEAF — ${solicitacao.protocolo}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: Arial, sans-serif; font-size: 11px; color: #1a1a1a; padding: 20px; }

    /* ── CABEÇALHO SUS/CEAF ── */
    .header { border: 2px solid #0063a6; border-radius: 4px; overflow: hidden; margin-bottom: 14px; }
    .header-top { background: #0063a6; color: white; display: flex; align-items: center; padding: 8px 14px; gap: 14px; }
    .header-top .sus-logo { font-size: 26px; font-weight: 900; letter-spacing: -1px; line-height: 1; border: 3px solid white; padding: 2px 7px; border-radius: 3px; }
    .header-top .header-titles { flex: 1; }
    .header-top .header-titles h1 { font-size: 14px; font-weight: bold; letter-spacing: 0.5px; }
    .header-top .header-titles p { font-size: 10px; opacity: 0.85; margin-top: 2px; }
    .header-top .ceaf-badge { background: #fff; color: #0063a6; font-weight: 900; font-size: 12px; padding: 4px 10px; border-radius: 3px; letter-spacing: 1px; }
    .header-bottom { background: #e8f2fa; padding: 6px 14px; display: flex; justify-content: space-between; font-size: 10px; color: #0063a6; font-weight: bold; }

    /* ── TÍTULO DO RECIBO ── */
    .recibo-title { text-align: center; font-size: 13px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 14px; padding: 7px; border-top: 1.5px solid #0063a6; border-bottom: 1.5px solid #0063a6; color: #0063a6; }

    /* ── SEÇÕES ── */
    .section { margin-bottom: 12px; }
    .section-title { font-size: 11px; font-weight: bold; color: #0063a6; text-transform: uppercase; border-bottom: 1px solid #0063a6; padding-bottom: 2px; margin-bottom: 6px; }
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 4px 16px; }
    .grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 4px 16px; }
    .field label { font-size: 9px; color: #555; text-transform: uppercase; display: block; }
    .field span { font-size: 11px; font-weight: bold; }

    /* ── TABELA MEDICAMENTOS ── */
    table { width: 100%; border-collapse: collapse; margin-top: 4px; }
    th { background: #0063a6; color: white; padding: 4px 8px; font-size: 10px; text-align: left; }
    td { padding: 4px 8px; border-bottom: 1px solid #dde; font-size: 10px; }
    tr:nth-child(even) td { background: #f0f6fc; }

    /* ── RODAPÉ ── */
    .footer { margin-top: 18px; border-top: 1.5px solid #0063a6; padding-top: 10px; }
    .assinaturas { display: grid; grid-template-columns: 1fr 1fr; gap: 30px; margin-top: 8px; }
    .assinatura-line { border-top: 1px solid #333; padding-top: 4px; text-align: center; font-size: 10px; color: #444; }
    .disclaimer { font-size: 9px; color: #777; text-align: center; margin-top: 12px; }

    @media print {
      body { padding: 10px; }
      button { display: none; }
    }
  </style>
</head>
<body>

  <!-- CABEÇALHO -->
  <div class="header">
    <div class="header-top">
      <div class="sus-logo">SUS</div>
      <div class="header-titles">
        <h1>SISTEMA ÚNICO DE SAÚDE — ASSISTÊNCIA FARMACÊUTICA</h1>
        <p>Componente Especializado da Assistência Farmacêutica (CEAF)</p>
      </div>
      <div class="ceaf-badge">CEAF</div>
    </div>
    <div class="header-bottom">
      <span>Farmácia de Alto Custo — Pernambuco</span>
      <span>Data/Hora: ${dataHora}</span>
    </div>
  </div>

  <!-- TÍTULO -->
  <div class="recibo-title">Recibo de Solicitação de Medicamento</div>

  <!-- PROTOCOLO + ATENDENTE -->
  <div class="section">
    <div class="section-title">Identificação da Solicitação</div>
    <div class="grid-3">
      <div class="field"><label>Protocolo</label><span>${solicitacao.protocolo || "-"}</span></div>
      <div class="field"><label>Tipo</label><span>${(solicitacao.tipo || "nova").toUpperCase()}</span></div>
      <div class="field"><label>Canal</label><span>Presencial — CEAF</span></div>
      <div class="field"><label>Atendente (CPF)</label><span>${govSession?.cpf ? govSession.cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4") : "-"}</span></div>
      <div class="field"><label>Data da Solicitação</label><span>${new Date(solicitacao.created_date || now).toLocaleString("pt-BR")}</span></div>
      <div class="field"><label>Estabelecimento</label><span>${solicitacao.estabelecimento || "Farmácia CEAF/PE"}</span></div>
    </div>
  </div>

  <!-- DADOS DO PACIENTE -->
  <div class="section">
    <div class="section-title">Dados do Paciente</div>
    <div class="grid-3">
      <div class="field" style="grid-column: span 2"><label>Nome Completo</label><span>${solicitacao.nome_completo || "-"}</span></div>
      <div class="field"><label>CPF</label><span>${solicitacao.cpf ? solicitacao.cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4") : "-"}</span></div>
      <div class="field"><label>Cartão SUS</label><span>${solicitacao.cartao_sus || "-"}</span></div>
      <div class="field"><label>Data de Nascimento</label><span>${solicitacao.data_nascimento || "-"}</span></div>
      <div class="field"><label>Telefone</label><span>${solicitacao.telefone || "-"}</span></div>
      <div class="field" style="grid-column: span 2"><label>Endereço</label><span>${solicitacao.endereco || "-"}</span></div>
      <div class="field"><label>Município / UF</label><span>${solicitacao.municipio || "-"}${solicitacao.uf ? ` / ${solicitacao.uf}` : ""}</span></div>
    </div>
  </div>

  <!-- RECEITA MÉDICA -->
  <div class="section">
    <div class="section-title">Dados da Prescrição</div>
    <div class="grid-3">
      <div class="field"><label>CID-10</label><span>${solicitacao.cid10 || "-"}</span></div>
      <div class="field" style="grid-column: span 2"><label>Descrição</label><span>${solicitacao.cid10_descricao || "-"}</span></div>
      <div class="field" style="grid-column: span 2"><label>Médico Prescritor</label><span>${solicitacao.nome_medico || "-"}</span></div>
      <div class="field"><label>CRM</label><span>${solicitacao.crm_medico || "-"}</span></div>
      <div class="field"><label>Data da Prescrição</label><span>${solicitacao.data_prescricao || "-"}</span></div>
    </div>
  </div>

  <!-- MEDICAMENTOS -->
  <div class="section">
    <div class="section-title">Medicamentos Solicitados</div>
    <table>
      <thead>
        <tr><th>#</th><th>Medicamento</th><th>Quantidade / Posologia</th></tr>
      </thead>
      <tbody>
        ${medicamentosHtml || '<tr><td colspan="3" style="text-align:center;color:#888">Nenhum medicamento registrado</td></tr>'}
      </tbody>
    </table>
  </div>

  <!-- DADOS ANTROPOMÉTRICOS -->
  <div class="section">
    <div class="section-title">Dados Antropométricos</div>
    <div class="grid-3">
      <div class="field"><label>Peso</label><span>${solicitacao.peso ? solicitacao.peso + " kg" : "-"}</span></div>
      <div class="field"><label>Altura</label><span>${solicitacao.altura ? solicitacao.altura + " cm" : "-"}</span></div>
      <div class="field"><label>Sup. Corporal (ASC)</label><span>${solicitacao.superficie_corporal ? solicitacao.superficie_corporal + " m²" : "-"}</span></div>
    </div>
  </div>

  <!-- FARMÁCIA DE DISPENSAÇÃO -->
  ${farmacia ? `
  <div class="section">
    <div class="section-title">Unidade de Dispensação</div>
    <div class="grid-3">
      <div class="field" style="grid-column: span 2"><label>Estabelecimento</label><span>${farmacia.nome || "-"}</span></div>
      ${farmacia.cnes ? `<div class="field"><label>CNES</label><span>${farmacia.cnes}</span></div>` : ""}
      ${farmacia.endereco ? `<div class="field" style="grid-column: span 2"><label>Endereço</label><span>${farmacia.endereco}</span></div>` : ""}
      <div class="field"><label>Município / UF</label><span>${farmacia.municipio || "-"}${farmacia.uf ? `/${farmacia.uf}` : ""}</span></div>
      ${farmacia.telefone ? `<div class="field"><label>Telefone</label><span>${farmacia.telefone}</span></div>` : ""}
      ${farmacia.email ? `<div class="field"><label>E-mail</label><span>${farmacia.email}</span></div>` : ""}
      ${farmacia.dias_atendimento ? `<div class="field"><label>Dias de Atendimento</label><span>${farmacia.dias_atendimento}</span></div>` : ""}
      ${farmacia.horario_atendimento ? `<div class="field"><label>Horário</label><span>${farmacia.horario_atendimento}</span></div>` : ""}
    </div>
  </div>
  ` : ""}

  <!-- OBSERVAÇÕES (somente se preenchido) -->
  ${solicitacao.observacoes_atendimento ? `
  <div class="section">
    <div class="section-title">Observações do Atendimento</div>
    <p style="font-size:11px; color:#1a1a1a; white-space:pre-wrap;">${solicitacao.observacoes_atendimento}</p>
  </div>
  ` : ""}

  <!-- ASSINATURAS -->
  <div class="footer">
    <div class="assinaturas">
      <div class="assinatura-line">Assinatura do Paciente / Responsável</div>
      <div class="assinatura-line">Assinatura do Atendente CEAF</div>
    </div>
    <p class="disclaimer">
      Este recibo confirma o recebimento da solicitação e não implica autorização do medicamento. 
      A análise será realizada pela equipe técnica da Assistência Farmacêutica de Pernambuco. 
      Guarde este documento. Protocolo: <strong>${solicitacao.protocolo}</strong>
    </p>
  </div>

</body>
</html>
  `;

  const win = window.open("", "_blank", "width=800,height=900");
  if (!win) { alert("Permita pop-ups para imprimir o recibo."); return; }
  win.document.write(html);
  win.document.close();
  win.focus();
  setTimeout(() => { win.print(); }, 400);
}