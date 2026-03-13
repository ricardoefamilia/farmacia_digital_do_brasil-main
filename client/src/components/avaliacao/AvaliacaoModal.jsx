import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  CheckCircle, XCircle, Loader2, ChevronDown, ChevronUp,
  Calendar, Monitor, Building2, MapPin, FileText, Printer,
} from "lucide-react";
import { format, addMonths, startOfMonth } from "date-fns";
import { ptBR } from "date-fns/locale";
import { toast } from "sonner";
import { createNotificacao } from "@/components/notifications/createNotificacao";
import { imprimirReciboAvaliacao } from "@/components/avaliacao/ReciboAvaliacao";

const PARECER_OPTIONS = [
  { val: "autorizado", label: "Autorizar", icon: CheckCircle, activeClass: "bg-green-600 hover:bg-green-700 border-green-600 text-white", outlineClass: "border-green-300 text-green-700 hover:bg-green-50" },
  { val: "nao_autorizado", label: "Não Autorizar", icon: XCircle, activeClass: "bg-red-600 hover:bg-red-700 border-red-600 text-white", outlineClass: "border-red-300 text-red-700 hover:bg-red-50" },
  { val: "adequacao_solicitada", label: "Adequação", icon: FileText, activeClass: "bg-amber-600 hover:bg-amber-700 border-amber-600 text-white", outlineClass: "border-amber-300 text-amber-700 hover:bg-amber-50" },
];

// ── Parcela de medicamento ──────────────────────────────────────────────────
function MedicamentoAvaliacaoCard({ med, idx, isCeaf, onChange }) {
  const parecer = med.parecer || "";

  // border color based on parecer
  const cardBorder = parecer === "autorizado" ? "border-green-300" : parecer === "nao_autorizado" ? "border-red-300" : parecer === "adequacao_solicitada" ? "border-amber-300" : "border-slate-200";

  return (
    <Card className={`border-2 ${cardBorder} transition-colors`}>
      <CardContent className="p-4 space-y-4">
        {/* Nome + parecer */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="font-semibold text-slate-900">{med.nome}</p>
            {!isCeaf && med.posologia && (
              <p className="text-xs text-slate-500 mt-0.5">Posologia: {med.posologia}</p>
            )}
          </div>
          <div className="flex gap-2 flex-wrap">
            {PARECER_OPTIONS.map(({ val, label, icon: Icon, activeClass, outlineClass }) => (
              <button
                key={val}
                type="button"
                onClick={() => onChange({ ...med, parecer: val })}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${parecer === val ? activeClass : `bg-white ${outlineClass}`}`}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Quantidades por mês */}
        <div>
          <p className="text-xs font-semibold text-slate-500 mb-2 uppercase tracking-wide">Quantidades mensais (6 meses)</p>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {[1, 2, 3, 4, 5, 6].map((mes) => (
              <div key={mes} className="space-y-1">
                <p className="text-[10px] text-center text-slate-400 font-medium uppercase tracking-wide">{mes}º mês</p>
                <div className="flex flex-col gap-1">
                  <div className="relative">
                    <span className="absolute left-1.5 top-1 text-[9px] text-slate-400 leading-none">Sol.</span>
                    <Input
                      value={med[`qtd_mes_${mes}`] || ""}
                      readOnly
                      className="h-8 text-xs bg-slate-50 text-slate-500 cursor-not-allowed pt-4 pb-1 px-1.5 text-center"
                    />
                  </div>
                  <div className="relative">
                    <span className="absolute left-1.5 top-1 text-[9px] text-blue-500 leading-none">Aval.</span>
                    <Input
                      type="number"
                      min={0}
                      value={med[`qtd_avaliada_mes_${mes}`] ?? ""}
                      onChange={(e) => onChange({ ...med, [`qtd_avaliada_mes_${mes}`]: e.target.value === "" ? "" : Number(e.target.value) })}
                      className="h-8 text-xs pt-4 pb-1 px-1.5 text-center border-blue-200 focus:border-blue-400"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quantidade máxima diretriz clínica — inline, menos destaque */}
        <div className="flex items-center gap-4 text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
          <span className="font-medium text-slate-600 shrink-0">Qtd. máx. Diretriz:</span>
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400">Ataque</span>
            <input
              type="number"
              min={0}
              placeholder="—"
              value={med.qtd_maxima_ataque ?? ""}
              onChange={(e) => onChange({ ...med, qtd_maxima_ataque: e.target.value === "" ? "" : Number(e.target.value) })}
              className="w-16 h-7 text-xs text-center border border-slate-300 rounded px-1 bg-white focus:outline-none focus:ring-1 focus:ring-slate-400"
            />
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400">Manutenção</span>
            <input
              type="number"
              min={0}
              placeholder="—"
              value={med.qtd_maxima_manutencao ?? ""}
              onChange={(e) => onChange({ ...med, qtd_maxima_manutencao: e.target.value === "" ? "" : Number(e.target.value) })}
              className="w-16 h-7 text-xs text-center border border-slate-300 rounded px-1 bg-white focus:outline-none focus:ring-1 focus:ring-slate-400"
            />
          </div>
        </div>

        {/* Justificativa do medicamento */}
        <div className="space-y-1">
          <Label className="text-xs">Justificativa do parecer</Label>
          <Textarea
            placeholder="Justificativa para este medicamento..."
            value={med.justificativa || ""}
            onChange={(e) => onChange({ ...med, justificativa: e.target.value })}
            rows={2}
            className="text-sm resize-none"
          />
        </div>
      </CardContent>
    </Card>
  );
}

// ── Modal principal ─────────────────────────────────────────────────────────
export default function AvaliacaoModal({ solicitacao, govSession, onClose, onSuccess }) {
  const isCeaf = solicitacao.perfil_solicitante === "ceaf";
  const isOnline = !isCeaf;

  // Inicializa medicamentos avaliados a partir dos prescritos
  const initMeds = () =>
    (solicitacao.medicamentos_prescritos || []).map((m) => {
      // CEAF stores quantities in m.quantidades.mes1..mes6
      // SUS stores them flat as m.qtd_mes_1..6
      const getQtd = (mes) => {
        if (m.quantidades) return m.quantidades[`mes${mes}`] || "";
        return m[`qtd_mes_${mes}`] || "";
      };
      return {
        nome: m.nome,
        posologia: m.posologia || m.dose || "",
        qtd_mes_1: getQtd(1),
        qtd_mes_2: getQtd(2),
        qtd_mes_3: getQtd(3),
        qtd_mes_4: getQtd(4),
        qtd_mes_5: getQtd(5),
        qtd_mes_6: getQtd(6),
        qtd_avaliada_mes_1: getQtd(1),
        qtd_avaliada_mes_2: getQtd(2),
        qtd_avaliada_mes_3: getQtd(3),
        qtd_avaliada_mes_4: getQtd(4),
        qtd_avaliada_mes_5: getQtd(5),
        qtd_avaliada_mes_6: getQtd(6),
        qtd_maxima_ataque: "",
        qtd_maxima_manutencao: "",
        parecer: "",
        justificativa: "",
      };
    });

  const [meds, setMeds] = useState(initMeds);
  const [observacoes, setObservacoes] = useState("");
  const [vigenciaInicio, setVigenciaInicio] = useState(""); // yyyy-mm-dd
  const [vigenciaFim, setVigenciaFim] = useState("");       // yyyy-mm-dd
  const [agendamento, setAgendamento] = useState("");
  const [unidadeId, setUnidadeId] = useState("");
  const [unidadeNome, setUnidadeNome] = useState("");
  const [expandedPaciente, setExpandedPaciente] = useState(false);
  const [documentos_validados, setDocumentosValidados] = useState({
    documento_identidade: false,
    comprovante_residencia: false,
    receita_medica: false,
    laudo_medico: false,
    exames: false,
  });
  const [avaliacaoSalva, setAvaliacaoSalva] = useState(null);

  // Vigência: auto calcula fim quando inicio muda (6 meses a frente)
  useEffect(() => {
    if (vigenciaInicio) {
      const ini = new Date(vigenciaInicio);
      const fim = addMonths(ini, 6);
      // last day of that month
      const lastDay = new Date(fim.getFullYear(), fim.getMonth(), 0);
      setVigenciaFim(format(lastDay, "yyyy-MM-dd"));
    }
  }, [vigenciaInicio]);

  // Unidades de dispensação (farmácias ativas)
  const { data: farmacias = [] } = useQuery({
    queryKey: ["farmacias-ativas"],
    queryFn: () => base44.entities.Farmacia.filter({ ativa: true }),
  });

  const temAutorizado = meds.some((m) => m.parecer === "autorizado");

  // Decisão geral: se todos autorizado → autorizado; se algum → mais restritivo
  const calcDecisaoGeral = () => {
    const pareceres = meds.map((m) => m.parecer).filter(Boolean);
    if (!pareceres.length) return "";
    if (pareceres.every((p) => p === "autorizado")) return "autorizado";
    if (pareceres.some((p) => p === "nao_autorizado")) return "nao_autorizado";
    return "adequacao_solicitada";
  };

  const updateMed = (idx, updated) => {
    setMeds((prev) => prev.map((m, i) => (i === idx ? updated : m)));
  };

  const avaliarMutation = useMutation({
    mutationFn: async () => {
      const decisao = calcDecisaoGeral();
      if (!decisao) throw new Error("Informe o parecer de pelo menos um medicamento.");

      const unidFarmacia = farmacias.find((f) => f.id === unidadeId);

      // Sanitize: convert empty strings to null for numeric fields
      const toNum = (v) => (v === "" || v === undefined || v === null) ? null : Number(v);
      const medsSanitized = meds.map((m) => ({
        ...m,
        qtd_avaliada_mes_1: toNum(m.qtd_avaliada_mes_1),
        qtd_avaliada_mes_2: toNum(m.qtd_avaliada_mes_2),
        qtd_avaliada_mes_3: toNum(m.qtd_avaliada_mes_3),
        qtd_avaliada_mes_4: toNum(m.qtd_avaliada_mes_4),
        qtd_avaliada_mes_5: toNum(m.qtd_avaliada_mes_5),
        qtd_avaliada_mes_6: toNum(m.qtd_avaliada_mes_6),
        qtd_maxima_ataque: toNum(m.qtd_maxima_ataque),
        qtd_maxima_manutencao: toNum(m.qtd_maxima_manutencao),
        qtd_mes_1: toNum(m.qtd_mes_1),
        qtd_mes_2: toNum(m.qtd_mes_2),
        qtd_mes_3: toNum(m.qtd_mes_3),
        qtd_mes_4: toNum(m.qtd_mes_4),
        qtd_mes_5: toNum(m.qtd_mes_5),
        qtd_mes_6: toNum(m.qtd_mes_6),
      }));

      const novaAvaliacao = await base44.entities.Avaliacao.create({
        solicitacao_id: solicitacao.id,
        protocolo: solicitacao.protocolo,
        avaliador: govSession?.cpf || "desconhecido",
        nome_avaliador: govSession?.nome || "Avaliador",
        decisao,
        medicamentos_avaliados: medsSanitized,
        documentos_validados,
        observacoes,
        vigencia_inicio: temAutorizado ? vigenciaInicio : undefined,
        vigencia_fim: temAutorizado ? vigenciaFim : undefined,
        agendamento: isOnline ? agendamento : undefined,
        unidade_dispensacao_id: unidadeId || undefined,
        unidade_dispensacao_nome: unidFarmacia?.nome || unidadeNome || undefined,
        data_avaliacao: new Date().toISOString(),
      });

      const novoStatus =
        decisao === "autorizado" ? "aprovada"
        : decisao === "nao_autorizado" ? "nao_aprovada"
        : "aguardando_documentos";

      await base44.entities.Solicitacao.update(solicitacao.id, {
        status: novoStatus,
        avaliacao_id: novaAvaliacao.id,
        data_aprovacao: decisao === "autorizado" ? new Date().toISOString() : undefined,
      });

      const tituloMap = {
        autorizado: "Solicitação aprovada",
        nao_autorizado: "Solicitação não autorizada",
        adequacao_solicitada: "Adequação solicitada",
      };
      await createNotificacao({
        titulo: tituloMap[decisao],
        mensagem: `Solicitação ${solicitacao.protocolo} de ${solicitacao.nome_completo}: ${tituloMap[decisao]}.`,
        tipo: decisao === "autorizado" ? "success" : decisao === "nao_autorizado" ? "error" : "warning",
        categoria: "solicitacao",
        referencia_id: solicitacao.id,
        referencia_tipo: "Solicitacao",
        emailTo: solicitacao.email || undefined,
      });

      return novaAvaliacao;
    },
    onSuccess: (novaAvaliacao) => {
      toast.success("Avaliação registrada com sucesso!");
      setAvaliacaoSalva(novaAvaliacao);
      onSuccess && onSuccess();
    },
    onError: (error) => {
      toast.error(error?.message || "Erro ao registrar avaliação.");
    },
  });

  const handleImprimir = () => {
    imprimirReciboAvaliacao({
      avaliacao: avaliacaoSalva,
      solicitacao,
      govSession,
    });
  };

  return (
    <Dialog open={!!solicitacao} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-5xl max-h-[92vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Avaliar Solicitação — {solicitacao?.protocolo}</DialogTitle>
        </DialogHeader>

        {avaliacaoSalva ? (
          /* ── Tela pós-salvo ── */
          <div className="flex flex-col items-center gap-6 py-8">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <div className="text-center">
              <p className="text-lg font-bold text-slate-900">Avaliação registrada!</p>
              <p className="text-slate-500 text-sm mt-1">Protocolo: {avaliacaoSalva.protocolo}</p>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={onClose}>Fechar</Button>
              <Button onClick={handleImprimir} className="bg-blue-600 hover:bg-blue-700 gap-2">
                <Printer className="w-4 h-4" /> Imprimir Recibo da Avaliação
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Canal */}
            <div className="flex flex-wrap items-center gap-3 p-4 bg-purple-50 border border-purple-200 rounded-xl">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-purple-600" />
                <span className="text-sm font-semibold text-purple-900">
                  Solicitado em {format(new Date(solicitacao.created_date), "dd 'de' MMMM 'de' yyyy 'às' HH:mm", { locale: ptBR })}
                </span>
              </div>
              {!isCeaf && (
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white border border-purple-200 text-purple-700">
                  <Monitor className="w-3.5 h-3.5" /> Online
                </div>
              )}
              {isCeaf && (
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white border border-purple-200 text-purple-700">
                  <Building2 className="w-3.5 h-3.5" /> Presencial
                </div>
              )}
              {isCeaf && solicitacao.estabelecimento && (
                <div className="flex items-center gap-1.5 text-xs text-purple-700">
                  <MapPin className="w-3.5 h-3.5" /><span>{solicitacao.estabelecimento}</span>
                </div>
              )}
            </div>

            {/* Dados do Paciente */}
            <Card className="bg-slate-50">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Dados do Paciente</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div><p className="text-slate-500">Nome</p><p className="font-medium">{solicitacao.nome_completo}</p></div>
                  <div><p className="text-slate-500">CPF</p><p className="font-medium">{solicitacao.cpf}</p></div>
                  <div>
                    <p className="text-slate-500">Idade</p>
                    <p className="font-medium">
                      {solicitacao.data_nascimento
                        ? `${Math.floor((new Date() - new Date(solicitacao.data_nascimento)) / (365.25 * 24 * 3600 * 1000))} anos`
                        : "-"}
                    </p>
                  </div>
                  <div><p className="text-slate-500">Município/UF</p><p className="font-medium">{solicitacao.municipio}{solicitacao.uf ? `/${solicitacao.uf}` : ""}</p></div>
                </div>
                <button
                  type="button"
                  onClick={() => setExpandedPaciente((v) => !v)}
                  className="flex items-center gap-1.5 text-xs text-blue-600 hover:text-blue-800 font-medium"
                >
                  {expandedPaciente ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  {expandedPaciente ? "Ocultar dados completos" : "Ver dados completos"}
                </button>
                {expandedPaciente && (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm pt-2 border-t border-slate-200">
                    <div><p className="text-slate-500">Cartão SUS</p><p className="font-medium">{solicitacao.cartao_sus || "-"}</p></div>
                    <div><p className="text-slate-500">Data de Nascimento</p><p className="font-medium">{solicitacao.data_nascimento || "-"}</p></div>
                    <div><p className="text-slate-500">Telefone</p><p className="font-medium">{solicitacao.telefone || "-"}</p></div>
                    <div><p className="text-slate-500">Email</p><p className="font-medium">{solicitacao.email || "-"}</p></div>
                    <div><p className="text-slate-500">Endereço</p><p className="font-medium">{solicitacao.endereco || "-"}</p></div>
                    <div>
                      <p className="text-slate-500">Peso / Altura / ASC</p>
                      <p className="font-medium">
                        {solicitacao.peso ? `${solicitacao.peso} kg` : "-"}
                        {solicitacao.altura ? ` / ${solicitacao.altura} cm` : ""}
                        {solicitacao.superficie_corporal ? ` / ${solicitacao.superficie_corporal} m²` : ""}
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* CID */}
            <div className="grid grid-cols-2 gap-4 text-sm p-4 bg-slate-50 rounded-lg border border-slate-200">
              <div><p className="text-slate-500 text-xs uppercase">CID-10</p><p className="font-semibold">{solicitacao.cid10 || "-"}</p></div>
              <div><p className="text-slate-500 text-xs uppercase">Descrição</p><p className="font-semibold">{solicitacao.cid10_descricao || "-"}</p></div>
              <div><p className="text-slate-500 text-xs uppercase">Médico Prescritor</p><p className="font-semibold">{solicitacao.nome_medico || "-"}</p></div>
              <div><p className="text-slate-500 text-xs uppercase">Data Prescrição</p><p className="font-semibold">{solicitacao.data_prescricao || "-"}</p></div>
            </div>

            {/* ── Avaliação por medicamento ── */}
            <div>
              <h3 className="font-semibold text-slate-900 mb-3">Parecer por Medicamento</h3>
              <div className="space-y-4">
                {meds.map((med, idx) => (
                  <MedicamentoAvaliacaoCard
                    key={idx}
                    med={med}
                    idx={idx}
                    isCeaf={isCeaf}
                    onChange={(updated) => updateMed(idx, updated)}
                  />
                ))}
                {meds.length === 0 && (
                  <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-700 text-center">
                    Nenhum medicamento prescrito nesta solicitação.
                  </div>
                )}
              </div>
            </div>

            {/* ── Seção: Validação de Documentos (apenas online/sus) ── */}
            {isOnline && (<div className="rounded-xl border border-slate-200 overflow-hidden">
              <div className="bg-slate-100 px-4 py-2.5 border-b border-slate-200">
                <h3 className="font-semibold text-slate-800 text-sm uppercase tracking-wide">Validação de Documentos</h3>
              </div>
              <div className="divide-y divide-slate-100">
                {[
                  { key: "documento_identidade", label: "Documento de Identidade", url: solicitacao.documento_identidade_url },
                  { key: "comprovante_residencia", label: "Comprovante de Residência", url: solicitacao.comprovante_residencia_url },
                  { key: "receita_medica", label: "Receita Médica", url: solicitacao.receita_medica_url },
                  { key: "laudo_medico", label: "Laudo Médico", url: solicitacao.laudo_medico_url },
                  { key: "exames", label: `Exames (${solicitacao.exames_url?.length || 0})`, url: null },
                ].map(({ key, label, url }) => (
                  <div key={key} className="flex items-center justify-between px-4 py-3 bg-white hover:bg-slate-50 transition-colors">
                    <div className="flex items-center gap-3">
                      <Checkbox
                        checked={documentos_validados[key]}
                        onCheckedChange={(checked) => setDocumentosValidados((prev) => ({ ...prev, [key]: checked }))}
                      />
                      <Label className="cursor-pointer">{label}</Label>
                    </div>
                    {url && (
                      <a href={url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline text-xs">
                        Visualizar
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>)}

            {/* ── Seção: Parâmetros da Solicitação ── */}
            <div className="rounded-xl border border-slate-200 overflow-hidden">
              <div className="bg-slate-100 px-4 py-2.5 border-b border-slate-200">
                <h3 className="font-semibold text-slate-800 text-sm uppercase tracking-wide">Parâmetros da Solicitação</h3>
              </div>
              <div className="p-4 space-y-5">

                {/* Vigência */}
                {temAutorizado ? (
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-slate-700">Vigência da Autorização <span className="text-slate-400 font-normal">(até 6 meses)</span></Label>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <Label className="text-xs text-slate-500">Data de Início</Label>
                        <Input
                          type="date"
                          value={vigenciaInicio}
                          onChange={(e) => setVigenciaInicio(e.target.value)}
                          className="h-10"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs text-slate-500">Data de Fim <span className="text-slate-400">(calculado)</span></Label>
                        <Input
                          type="date"
                          value={vigenciaFim}
                          onChange={(e) => setVigenciaFim(e.target.value)}
                          className="h-10"
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-xs text-slate-400 italic py-1">
                    <Calendar className="w-3.5 h-3.5" />
                    Vigência disponível após autorizar ao menos um medicamento.
                  </div>
                )}

                {/* Agendamento (apenas online) */}
                {isOnline && (
                  <div className="space-y-1">
                    <Label className="text-sm font-medium text-slate-700">Agendamento de Dispensação</Label>
                    <Input
                      type="date"
                      value={agendamento}
                      onChange={(e) => setAgendamento(e.target.value)}
                      className="h-10 max-w-xs"
                    />
                  </div>
                )}

                {/* Unidade de Dispensação */}
                <div className="space-y-1">
                  <Label className="text-sm font-medium text-slate-700">Unidade de Dispensação</Label>
                  <Select
                    value={unidadeId}
                    onValueChange={(val) => {
                      setUnidadeId(val);
                      const f = farmacias.find((f) => f.id === val);
                      if (f) setUnidadeNome(f.nome);
                    }}
                  >
                    <SelectTrigger className="h-10">
                      <SelectValue placeholder="Selecione a unidade..." />
                    </SelectTrigger>
                    <SelectContent>
                      {farmacias.map((f) => (
                        <SelectItem key={f.id} value={f.id}>{f.nome} — {f.municipio}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Observações gerais */}
                <div className="space-y-1">
                  <Label className="text-sm font-medium text-slate-700">Observações Gerais</Label>
                  <Textarea
                    placeholder="Observações válidas para todos os medicamentos..."
                    value={observacoes}
                    onChange={(e) => setObservacoes(e.target.value)}
                    rows={3}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {!avaliacaoSalva && (
          <DialogFooter>
            <Button variant="outline" onClick={onClose}>Cancelar</Button>
            <Button
              onClick={() => avaliarMutation.mutate()}
              disabled={avaliarMutation.isPending}
              className="bg-purple-600 hover:bg-purple-700"
            >
              {avaliarMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <CheckCircle className="w-4 h-4 mr-2" />
              )}
              Registrar Avaliação
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}