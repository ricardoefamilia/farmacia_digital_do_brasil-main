import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  ClipboardCheck, 
  FileText, 
  CheckCircle, 
  XCircle,
  Clock,
  Loader2,
  Eye,
  User,
  MapPin,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { toast } from "sonner";
import GovBrLogin, { getGovBrSession } from "@/components/auth/GovBrLogin";
import FiltrosAvaliacao from "@/components/avaliacao/FiltrosAvaliacao";
import AvaliacaoModal from "@/components/avaliacao/AvaliacaoModal";

const EMPTY_FILTERS = { cpf: "", cns: "", nome: "", data_nascimento: "", protocolo: "", data_solicitacao: "", cid10: "", medicamento: "", tipo: "" };
const PAGE_SIZE = 10;

export default function Avaliacao() {
  const [govSession, setGovSession] = useState(null);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [ordenacao, setOrdenacao] = useState("-created_date");
  const [page, setPage] = useState(1);
  const [selectedSolicitacao, setSelectedSolicitacao] = useState(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    const session = getGovBrSession();
    if (session) setGovSession(session);
  }, []);

  const { data: user } = useQuery({
    queryKey: ["user"],
    queryFn: () => base44.auth.me(),
    enabled: !!govSession,
  });

  const { data: solicitacoes = [], isLoading } = useQuery({
    queryKey: ["solicitacoes-pendentes"],
    queryFn: () => base44.entities.Solicitacao.filter({ 
      status: { $in: ["pendente", "em_analise"] } 
    }, "-created_date"),
    enabled: !!govSession,
  });



  // Filtering + sorting + pagination (client-side on fetched data)
  const solicitacoesFiltradas = React.useMemo(() => {
    let result = [...solicitacoes];
    const f = filters;
    if (f.cpf) result = result.filter(s => s.cpf?.includes(f.cpf.replace(/\D/g, "")));
    if (f.cns) result = result.filter(s => s.cartao_sus?.includes(f.cns));
    if (f.nome) result = result.filter(s => s.nome_completo?.toLowerCase().includes(f.nome.toLowerCase()));
    if (f.data_nascimento) result = result.filter(s => s.data_nascimento === f.data_nascimento);
    if (f.protocolo) result = result.filter(s => s.protocolo?.toLowerCase().includes(f.protocolo.toLowerCase()));
    if (f.data_solicitacao) result = result.filter(s => s.created_date?.startsWith(f.data_solicitacao));
    if (f.cid10) result = result.filter(s => s.cid10?.toLowerCase().includes(f.cid10.toLowerCase()));
    if (f.medicamento) result = result.filter(s => s.medicamentos_prescritos?.some(m => m.nome?.toLowerCase().includes(f.medicamento.toLowerCase())));
    if (f.tipo) result = result.filter(s => s.tipo === f.tipo);

    // Sort
    const field = ordenacao.startsWith("-") ? ordenacao.slice(1) : ordenacao;
    const desc = ordenacao.startsWith("-");
    result.sort((a, b) => {
      const va = a[field] ?? "";
      const vb = b[field] ?? "";
      return desc ? vb.localeCompare(va) : va.localeCompare(vb);
    });

    return result;
  }, [solicitacoes, filters, ordenacao]);

  const totalPages = Math.max(1, Math.ceil(solicitacoesFiltradas.length / PAGE_SIZE));
  const solicitacoesPagina = solicitacoesFiltradas.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleFiltersChange = (newFilters) => {
    setFilters(newFilters);
    setPage(1);
  };

  if (!govSession) {
    return <GovBrLogin onSuccess={(session) => setGovSession(session)} />;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <section className="bg-gradient-to-r from-purple-600 to-purple-700 text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <ClipboardCheck className="w-10 h-10" />
            <div>
              <h1 className="text-2xl md:text-3xl font-bold">Avaliação de Solicitações</h1>
              <p className="text-purple-100 mt-1">
                Validação de documentos e autorização de medicamentos
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
                  <Clock className="w-6 h-6 text-yellow-600" />
                </div>
                <div>
                  <p className="text-sm text-slate-500">Pendentes</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {solicitacoes.filter(s => s.status === "pendente").length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                  <Eye className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-slate-500">Em Análise</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {solicitacoes.filter(s => s.status === "em_analise").length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                  <ClipboardCheck className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-slate-500">Total</p>
                  <p className="text-2xl font-bold text-slate-900">{solicitacoes.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <FiltrosAvaliacao
          filters={filters}
          onChange={handleFiltersChange}
          ordenacao={ordenacao}
          onOrdenacaoChange={(v) => { setOrdenacao(v); setPage(1); }}
        />

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
          </div>
        ) : solicitacoesFiltradas.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-slate-900 mb-2">
                Nenhuma solicitação encontrada
              </h3>
              <p className="text-slate-500">Tente ajustar os filtros aplicados</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {solicitacoesPagina.map((sol) => (
              <Card key={sol.id} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <Badge className={
                          sol.status === "pendente"
                            ? "bg-yellow-100 text-yellow-700 border-yellow-200"
                            : "bg-blue-100 text-blue-700 border-blue-200"
                        }>
                          {sol.status === "pendente" ? "Pendente" : "Em Análise"}
                        </Badge>
                        <span className="font-mono text-sm text-slate-500">
                          {sol.protocolo}
                        </span>
                        <Badge variant="outline">{sol.tipo}</Badge>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4 text-slate-400" />
                          <div>
                            <p className="text-sm font-medium text-slate-900">{sol.nome_completo}</p>
                            <p className="text-xs text-slate-500">{sol.cpf}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-slate-400" />
                          <div>
                            <p className="text-sm text-slate-600">{sol.tratamento}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-slate-400" />
                          <div>
                            <p className="text-sm text-slate-600">{sol.municipio}</p>
                          </div>
                        </div>
                      </div>
                      <p className="text-xs text-slate-400 mt-3">
                        Solicitado em {format(new Date(sol.created_date), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                      </p>
                    </div>
                    <Button
                      onClick={() => setSelectedSolicitacao(sol)}
                      className="bg-purple-600 hover:bg-purple-700"
                    >
                      <ClipboardCheck className="w-4 h-4 mr-2" />
                      Avaliar
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
            {totalPages > 1 && (
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-100">
                <p className="text-sm text-slate-500">
                  Mostrando {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, solicitacoesFiltradas.length)} de {solicitacoesFiltradas.length} solicitações
                </p>
                <div className="flex items-center gap-1">
                  <Button variant="outline" size="icon" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).filter(p => p === 1 || p === totalPages || Math.abs(p - page) <= 1).map((p, idx, arr) => (
                    <React.Fragment key={p}>
                      {idx > 0 && arr[idx - 1] !== p - 1 && <span className="px-1 text-slate-400">…</span>}
                      <Button
                        variant={p === page ? "default" : "outline"}
                        size="icon"
                        onClick={() => setPage(p)}
                        className={p === page ? "bg-purple-600 hover:bg-purple-700 w-8 h-8" : "w-8 h-8"}
                      >
                        {p}
                      </Button>
                    </React.Fragment>
                  ))}
                  <Button variant="outline" size="icon" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}>
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
      {selectedSolicitacao && (
        <AvaliacaoModal
          solicitacao={selectedSolicitacao}
          govSession={govSession}
          onClose={() => setSelectedSolicitacao(null)}
          onSuccess={() => queryClient.invalidateQueries({ queryKey: ["solicitacoes-pendentes"] })}
        />
      )}
    </div>
  );
}