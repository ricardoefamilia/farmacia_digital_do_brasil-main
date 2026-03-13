/**
 * Gera e abre uma janela de impressão com o recibo da Avaliação CEAF.
 */
export function imprimirReciboAvaliacao({ avaliacao, solicitacao, govSession }) {
  const now = new Date();
  const dataHora = now.toLocaleString("pt-BR", {
    day: "2-digit", month: "2-digit", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });

  const parecerLabel = {
    autorizado: "AUTORIZADO",
    nao_autorizado: "NÃO AUTORIZADO",
    adequacao_solicitada: "ADEQUAÇÃO SOLICITADA",
  };
  const parecerColor = {
    autorizado: "#16a34a",
    nao_autorizado: "#dc2626",
    adequacao_solicitada: "#d97706",
  };

  const medicamentosHtml = (avaliacao.medicamentos_avaliados || []).map((med, i) => {
    const qtds = [1,2,3,4,5,6].map(m => `
      <td style="padding:3px 6px;border-bottom:1px solid #dde;font-size:10px;text-align:center;">
        ${med[`qtd_avaliada_mes_${m}`] ?? "-"}
      </td>`).join("");

    const cor = parecerColor[med.parecer] || "#555";
    return `
      <tr>
        <td style="padding:4px 8px;border-bottom:1px solid #dde;font-size:10px;">${i + 1}</td>
        <td style="padding:4px 8px;border-bottom:1px solid #dde;font-size:10px;font-weight:bold;">${med.nome || "-"}</td>
        <td style="padding:4px 8px;border-bottom:1px solid #dde;font-size:10px;color:${cor};font-weight:bold;">${parecerLabel[med.parecer] || "-"}</td>
        ${qtds}
        <td style="padding:4px 8px;border-bottom:1px solid #dde;font-size:10px;">${med.qtd_maxima_ataque ?? "-"}</td>
        <td style="padding:4px 8px;border-bottom:1px solid #dde;font-size:10px;">${med.qtd_maxima_manutencao ?? "-"}</td>
        <td style="padding:4px 8px;border-bottom:1px solid #dde;font-size:10px;">${med.justificativa || "-"}</td>
      </tr>`;
  }).join("");

  const decisaoGeral = avaliacao.decisao;
  const decisaoCor = parecerColor[decisaoGeral] || "#555";

  const html = `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8"/>
  <title>Recibo de Avaliação CEAF — ${avaliacao.protocolo}</title>
  <style>
    * { margin:0; padding:0; box-sizing:border-box; }
    body { font-family:Arial,sans-serif; font-size:11px; color:#1a1a1a; padding:20px; }
    .header { border:2px solid #0063a6; border-radius:4px; overflow:hidden; margin-bottom:14px; }
    .header-top { background:#0063a6; color:white; display:flex; align-items:center; padding:8px 14px; gap:14px; }
    .header-top .sus-logo { font-size:26px; font-weight:900; letter-spacing:-1px; border:3px solid white; padding:2px 7px; border-radius:3px; }
    .header-top .header-titles { flex:1; }
    .header-top .header-titles h1 { font-size:14px; font-weight:bold; }
    .header-top .header-titles p { font-size:10px; opacity:0.85; margin-top:2px; }
    .header-top .ceaf-badge { background:#fff; color:#0063a6; font-weight:900; font-size:12px; padding:4px 10px; border-radius:3px; letter-spacing:1px; }
    .header-bottom { background:#e8f2fa; padding:6px 14px; display:flex; justify-content:space-between; font-size:10px; color:#0063a6; font-weight:bold; }
    .recibo-title { text-align:center; font-size:13px; font-weight:bold; text-transform:uppercase; letter-spacing:1px; margin-bottom:14px; padding:7px; border-top:1.5px solid #0063a6; border-bottom:1.5px solid #0063a6; color:#0063a6; }
    .section { margin-bottom:12px; }
    .section-title { font-size:11px; font-weight:bold; color:#0063a6; text-transform:uppercase; border-bottom:1px solid #0063a6; padding-bottom:2px; margin-bottom:6px; }
    .grid-3 { display:grid; grid-template-columns:1fr 1fr 1fr; gap:4px 16px; }
    .field label { font-size:9px; color:#555; text-transform:uppercase; display:block; }
    .field span { font-size:11px; font-weight:bold; }
    table { width:100%; border-collapse:collapse; margin-top:4px; font-size:10px; }
    th { background:#0063a6; color:white; padding:4px 8px; text-align:left; }
    td { padding:4px 8px; border-bottom:1px solid #dde; }
    tr:nth-child(even) td { background:#f0f6fc; }
    .footer { margin-top:18px; border-top:1.5px solid #0063a6; padding-top:10px; }
    .assinaturas { display:grid; grid-template-columns:1fr 1fr; gap:30px; margin-top:8px; }
    .assinatura-line { border-top:1px solid #333; padding-top:4px; text-align:center; font-size:10px; color:#444; }
    .disclaimer { font-size:9px; color:#777; text-align:center; margin-top:12px; }
    @media print { body { padding:10px; } }
  </style>
</head>
<body>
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

  <div class="recibo-title">Recibo de Avaliação de Solicitação</div>

  <div class="section">
    <div class="section-title">Identificação</div>
    <div class="grid-3">
      <div class="field"><label>Protocolo</label><span>${avaliacao.protocolo || "-"}</span></div>
      <div class="field"><label>Decisão Geral</label><span style="color:${decisaoCor}">${parecerLabel[decisaoGeral] || "-"}</span></div>
      <div class="field"><label>Data da Avaliação</label><span>${new Date(avaliacao.data_avaliacao || now).toLocaleString("pt-BR")}</span></div>
      <div class="field"><label>Avaliador (CPF)</label><span>${govSession?.cpf ? govSession.cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4") : (avaliacao.avaliador || "-")}</span></div>
      <div class="field"><label>Unidade de Dispensação</label><span>${avaliacao.unidade_dispensacao_nome || "-"}</span></div>
      ${avaliacao.vigencia_inicio ? `<div class="field"><label>Vigência</label><span>${avaliacao.vigencia_inicio} a ${avaliacao.vigencia_fim || "?"}</span></div>` : ""}
      ${avaliacao.agendamento ? `<div class="field"><label>Agendamento</label><span>${avaliacao.agendamento}</span></div>` : ""}
    </div>
  </div>

  <div class="section">
    <div class="section-title">Dados do Paciente</div>
    <div class="grid-3">
      <div class="field" style="grid-column:span 2"><label>Nome Completo</label><span>${solicitacao?.nome_completo || "-"}</span></div>
      <div class="field"><label>CPF</label><span>${solicitacao?.cpf ? solicitacao.cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4") : "-"}</span></div>
      <div class="field"><label>Cartão SUS</label><span>${solicitacao?.cartao_sus || "-"}</span></div>
      <div class="field"><label>Data de Nascimento</label><span>${solicitacao?.data_nascimento || "-"}</span></div>
      <div class="field"><label>Município / UF</label><span>${solicitacao?.municipio || "-"}${solicitacao?.uf ? ` / ${solicitacao.uf}` : ""}</span></div>
    </div>
  </div>

  <div class="section">
    <div class="section-title">Avaliação por Medicamento</div>
    <table>
      <thead>
        <tr>
          <th>#</th><th>Medicamento</th><th>Parecer</th>
          <th>Mês 1</th><th>Mês 2</th><th>Mês 3</th><th>Mês 4</th><th>Mês 5</th><th>Mês 6</th>
          <th>Qtd Máx. Ataque</th><th>Qtd Máx. Manut.</th><th>Justificativa</th>
        </tr>
      </thead>
      <tbody>
        ${medicamentosHtml || '<tr><td colspan="12" style="text-align:center;color:#888">Nenhum medicamento</td></tr>'}
      </tbody>
    </table>
  </div>

  ${avaliacao.observacoes ? `
  <div class="section">
    <div class="section-title">Observações Gerais</div>
    <p style="font-size:11px;white-space:pre-wrap;">${avaliacao.observacoes}</p>
  </div>` : ""}

  <div class="footer">
    <div class="assinaturas">
      <div class="assinatura-line">Assinatura do Avaliador CEAF</div>
      <div class="assinatura-line">Ciente — Paciente / Responsável</div>
    </div>
    <p class="disclaimer">
      Este recibo confirma o resultado da avaliação da solicitação. Protocolo: <strong>${avaliacao.protocolo}</strong>
    </p>
  </div>
</body>
</html>`;

  const win = window.open("", "_blank", "width=900,height=900");
  if (!win) { alert("Permita pop-ups para imprimir o recibo."); return; }
  win.document.write(html);
  win.document.close();
  win.focus();
  setTimeout(() => win.print(), 400);
}