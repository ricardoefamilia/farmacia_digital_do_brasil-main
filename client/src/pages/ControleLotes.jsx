import React, { useState, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertCircle,
  Package,
  AlertTriangle,
  CheckCircle,
  Clock,
  Trash2,
  Eye,
  Filter,
  Calendar,
  MapPin,
  User,
  FileText,
  Loader2
} from "lucide-react";
import { format, differenceInDays, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";
import { toast } from "sonner";
import { createNotificacao } from "@/components/notifications/createNotificacao";
import { useEffect } from "react";

export default function ControleLotes() {
  const [selectedLote, setSelectedLote] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [showMovimentacao, setShowMovimentacao] = useState(false);
  const [filtroStatus, setFiltroStatus] = useState("todos");
  const [filtroAlerta, setFiltroAlerta] = useState("todos");
  const [searchTerm, setSearchTerm] = useState("");
  const [diasAlerta, setDiasAlerta] = useState(90);
  
  const [movimentacaoData, setMovimentacaoData] = useState({
    tipo: "",
    quantidade: "",
    destino: "",
    observacoes: ""
  });

  const queryClient = useQueryClient();

  const { data: user } = useQuery({
    queryKey: ["user"],
    queryFn: () => base44.auth.me(),
  });

  const { data: lotes = [], isLoading } = useQuery({
    queryKey: ["lotes"],
    queryFn: () => base44.entities.Lote.list("-created_date"),
  });

  // Check for near-expiry lotes once on load
  useEffect(() => {
    if (!lotes.length) return;
    const alreadyAlerted = sessionStorage.getItem("lote_alerts_sent");
    if (alreadyAlerted) return;

    const criticos = lotes.filter(l => {
      const dias = Math.ceil((new Date(l.data_validade) - new Date()) / (1000 * 60 * 60 * 24));
      return dias > 0 && dias <= 30 && l.status === "disponivel";
    });

    if (criticos.length > 0) {
      criticos.forEach(lote => {
        const dias = Math.ceil((new Date(lote.data_validade) - new Date()) / (1000 * 60 * 60 * 24));
        createNotificacao({
          titulo: "⚠️ Lote próximo ao vencimento",
          mensagem: `O lote ${lote.numero_lote} de ${lote.medicamento_nome} vence em ${dias} dia(s) (${lote.data_validade}). Tome as providências necessárias.`,
          tipo: "warning",
          categoria: "lote",
          referencia_id: lote.id,
          referencia_tipo: "Lote",
        });
      });
      sessionStorage.setItem("lote_alerts_sent", "1");
    }
  }, [lotes]);

  const registrarMovimentacaoMutation = useMutation({
    mutationFn: async ({ loteId, movimentacao }) => {
      const lote = lotes.find(l => l.id === loteId);
      const novaQuantidade = lote.quantidade_disponivel - parseFloat(movimentacao.quantidade);
      
      const novoHistorico = [
        ...(lote.historico_movimentacoes || []),
        {
          data: new Date().toISOString(),
          tipo: movimentacao.tipo,
          quantidade: parseFloat(movimentacao.quantidade),
          destino: movimentacao.destino,
          responsavel: user?.email,
          observacoes: movimentacao.observacoes
        }
      ];

      await base44.entities.Lote.update(loteId, {
        quantidade_disponivel: novaQuantidade,
        historico_movimentacoes: novoHistorico,
        status: novaQuantidade <= 0 ? "em_uso" : lote.status
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lotes"] });
      toast.success("Movimentação registrada com sucesso!");
      resetMovimentacaoForm();
    },
    onError: () => {
      toast.error("Erro ao registrar movimentação");
    }
  });

  const descartarLoteMutation = useMutation({
    mutationFn: async (loteId) => {
      await base44.entities.Lote.update(loteId, {
        status: "descartado",
        historico_movimentacoes: [
          ...(selectedLote.historico_movimentacoes || []),
          {
            data: new Date().toISOString(),
            tipo: "descarte",
            quantidade: selectedLote.quantidade_disponivel,
            responsavel: user?.email,
            observacoes: "Lote descartado"
          }
        ],
        quantidade_disponivel: 0
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lotes"] });
      toast.success("Lote descartado com sucesso!");
      setShowDetails(false);
      setSelectedLote(null);
    },
    onError: () => {
      toast.error("Erro ao descartar lote");
    }
  });

  const resetMovimentacaoForm = () => {
    setShowMovimentacao(false);
    setMovimentacaoData({
      tipo: "",
      quantidade: "",
      destino: "",
      observacoes: ""
    });
  };

  const handleRegistrarMovimentacao = () => {
    if (!movimentacaoData.tipo || !movimentacaoData.quantidade) {
      toast.error("Preencha os campos obrigatórios");
      return;
    }

    if (parseFloat(movimentacaoData.quantidade) > selectedLote.quantidade_disponivel) {
      toast.error("Quantidade maior que o disponível em estoque");
      return;
    }

    registrarMovimentacaoMutation.mutate({
      loteId: selectedLote.id,
      movimentacao: movimentacaoData
    });
  };

  const getAlertaVencimento = (dataValidade) => {
    const dias = differenceInDays(parseISO(dataValidade), new Date());
    
    if (dias < 0) {
      return { nivel: "vencido", dias: Math.abs(dias), cor: "red" };
    } else if (dias <= 30) {
      return { nivel: "critico", dias, cor: "red" };
    } else if (dias <= 60) {
      return { nivel: "alerta", dias, cor: "orange" };
    } else if (dias <= 90) {
      return { nivel: "atencao", dias, cor: "yellow" };
    }
    return { nivel: "normal", dias, cor: "green" };
  };

  const lotesFiltrados = useMemo(() => {
    return lotes.filter(lote => {
      const matchStatus = filtroStatus === "todos" || lote.status === filtroStatus;
      
      const alerta = getAlertaVencimento(lote.data_validade);
      const matchAlerta = filtroAlerta === "todos" || 
        (filtroAlerta === "vencidos" && alerta.nivel === "vencido") ||
        (filtroAlerta === "critico" && alerta.nivel === "critico") ||
        (filtroAlerta === "alerta" && alerta.nivel === "alerta") ||
        (filtroAlerta === "atencao" && alerta.nivel === "atencao");
      
      const matchSearch = searchTerm === "" || 
        lote.numero_lote.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lote.medicamento_nome.toLowerCase().includes(searchTerm.toLowerCase());
      
      return matchStatus && matchAlerta && matchSearch;
    });
  }, [lotes, filtroStatus, filtroAlerta, searchTerm]);

  const estatisticas = useMemo(() => {
    const total = lotes.length;
    const disponiveis = lotes.filter(l => l.status === "disponivel").length;
    const vencidos = lotes.filter(l => getAlertaVencimento(l.data_validade).nivel === "vencido").length;
    const alertas = lotes.filter(l => {
      const alerta = getAlertaVencimento(l.data_validade);
      return alerta.nivel === "critico" || alerta.nivel === "alerta" || alerta.nivel === "atencao";
    }).length;
    
    return { total, disponiveis, vencidos, alertas };
  }, [lotes]);

  return (
    <div className="min-h-screen bg-slate-50">
      <section className="bg-gradient-to-r from-indigo-600 to-indigo-700 text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <Package className="w-10 h-10" />
            <div>
              <h1 className="text-2xl md:text-3xl font-bold">Controle de Lotes</h1>
              <p className="text-indigo-100 mt-1">
                Rastreabilidade e gestão de validade dos medicamentos manipulados
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                  <Package className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-slate-500">Total de Lotes</p>
                  <p className="text-2xl font-bold text-slate-900">{estatisticas.total}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-slate-500">Disponíveis</p>
                  <p className="text-2xl font-bold text-slate-900">{estatisticas.disponiveis}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
                  <AlertTriangle className="w-6 h-6 text-amber-600" />
                </div>
                <div>
                  <p className="text-sm text-slate-500">Com Alertas</p>
                  <p className="text-2xl font-bold text-slate-900">{estatisticas.alertas}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                  <AlertCircle className="w-6 h-6 text-red-600" />
                </div>
                <div>
                  <p className="text-sm text-slate-500">Vencidos</p>
                  <p className="text-2xl font-bold text-slate-900">{estatisticas.vencidos}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex items-center gap-4 mb-4">
              <Filter className="w-5 h-5 text-slate-400" />
              <h3 className="font-semibold text-slate-900">Filtros</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label>Buscar</Label>
                <Input
                  placeholder="Lote ou medicamento..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={filtroStatus} onValueChange={setFiltroStatus}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todos">Todos</SelectItem>
                    <SelectItem value="disponivel">Disponível</SelectItem>
                    <SelectItem value="em_uso">Em Uso</SelectItem>
                    <SelectItem value="vencido">Vencido</SelectItem>
                    <SelectItem value="descartado">Descartado</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Alerta de Vencimento</Label>
                <Select value={filtroAlerta} onValueChange={setFiltroAlerta}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todos">Todos</SelectItem>
                    <SelectItem value="vencidos">Vencidos</SelectItem>
                    <SelectItem value="critico">Crítico (&lt; 30 dias)</SelectItem>
                    <SelectItem value="alerta">Alerta (&lt; 60 dias)</SelectItem>
                    <SelectItem value="atencao">Atenção (&lt; 90 dias)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Dias para Alerta</Label>
                <Input
                  type="number"
                  value={diasAlerta}
                  onChange={(e) => setDiasAlerta(parseInt(e.target.value))}
                  min="1"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
          </div>
        ) : lotesFiltrados.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <Package className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-500">
                {searchTerm || filtroStatus !== "todos" || filtroAlerta !== "todos"
                  ? "Nenhum lote encontrado com os filtros aplicados"
                  : "Nenhum lote cadastrado"}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {lotesFiltrados.map((lote) => {
              const alerta = getAlertaVencimento(lote.data_validade);
              
              return (
                <Card
                  key={lote.id}
                  className={`hover:shadow-lg transition-shadow ${
                    alerta.nivel === "vencido" ? "border-red-300 bg-red-50" :
                    alerta.nivel === "critico" ? "border-red-200 bg-red-50" :
                    alerta.nivel === "alerta" ? "border-orange-200 bg-orange-50" :
                    alerta.nivel === "atencao" ? "border-yellow-200 bg-yellow-50" : ""
                  }`}
                >
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3 flex-wrap">
                          <Badge
                            className={
                              lote.status === "disponivel"
                                ? "bg-green-100 text-green-700"
                                : lote.status === "em_uso"
                                ? "bg-blue-100 text-blue-700"
                                : lote.status === "vencido"
                                ? "bg-red-100 text-red-700"
                                : "bg-slate-100 text-slate-700"
                            }
                          >
                            {lote.status === "disponivel" ? "Disponível" :
                             lote.status === "em_uso" ? "Em Uso" :
                             lote.status === "vencido" ? "Vencido" : "Descartado"}
                          </Badge>
                          
                          {alerta.nivel !== "normal" && (
                            <Badge
                              className={
                                alerta.nivel === "vencido" ? "bg-red-100 text-red-700 border-red-300" :
                                alerta.nivel === "critico" ? "bg-red-100 text-red-700" :
                                alerta.nivel === "alerta" ? "bg-orange-100 text-orange-700" :
                                "bg-yellow-100 text-yellow-700"
                              }
                            >
                              <AlertTriangle className="w-3 h-3 mr-1" />
                              {alerta.nivel === "vencido" 
                                ? `Vencido há ${alerta.dias} dias`
                                : `Vence em ${alerta.dias} dias`
                              }
                            </Badge>
                          )}
                          
                          <span className="font-mono text-sm font-semibold text-slate-700">
                            {lote.numero_lote}
                          </span>
                        </div>

                        <h3 className="font-semibold text-lg text-slate-900 mb-3">
                          {lote.medicamento_nome}
                        </h3>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div>
                            <p className="text-slate-500">Quantidade</p>
                            <p className="font-medium">
                              {lote.quantidade_disponivel}/{lote.quantidade_inicial} {lote.unidade}
                            </p>
                          </div>
                          <div>
                            <p className="text-slate-500">Validade</p>
                            <p className="font-medium">
                              {format(parseISO(lote.data_validade), "dd/MM/yyyy", { locale: ptBR })}
                            </p>
                          </div>
                          <div>
                            <p className="text-slate-500">Dose</p>
                            <p className="font-medium">{lote.dose || "-"}</p>
                          </div>
                          <div>
                            <p className="text-slate-500">Localização</p>
                            <p className="font-medium">{lote.localizacao || "-"}</p>
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-2 ml-4">
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => {
                            setSelectedLote(lote);
                            setShowDetails(true);
                          }}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      <Dialog open={showDetails} onOpenChange={setShowDetails}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Detalhes do Lote - {selectedLote?.numero_lote}</DialogTitle>
          </DialogHeader>

          {selectedLote && (
            <div className="space-y-6">
              <Card className="bg-slate-50">
                <CardHeader>
                  <CardTitle className="text-base">Informações do Lote</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="text-slate-500">Medicamento</p>
                    <p className="font-medium">{selectedLote.medicamento_nome}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Apresentação</p>
                    <p className="font-medium">{selectedLote.apresentacao || "-"}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Dose</p>
                    <p className="font-medium">{selectedLote.dose || "-"}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Data de Manipulação</p>
                    <p className="font-medium">
                      {selectedLote.data_manipulacao 
                        ? format(parseISO(selectedLote.data_manipulacao), "dd/MM/yyyy", { locale: ptBR })
                        : "-"
                      }
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Data de Validade</p>
                    <p className="font-medium">
                      {format(parseISO(selectedLote.data_validade), "dd/MM/yyyy", { locale: ptBR })}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Status</p>
                    <Badge
                      className={
                        selectedLote.status === "disponivel" ? "bg-green-100 text-green-700" :
                        selectedLote.status === "em_uso" ? "bg-blue-100 text-blue-700" :
                        selectedLote.status === "vencido" ? "bg-red-100 text-red-700" :
                        "bg-slate-100 text-slate-700"
                      }
                    >
                      {selectedLote.status}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-slate-500">Profissional Responsável</p>
                    <p className="font-medium">{selectedLote.nome_profissional || "-"}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Localização</p>
                    <p className="font-medium">{selectedLote.localizacao || "-"}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Quantidade</p>
                    <p className="font-medium">
                      {selectedLote.quantidade_disponivel}/{selectedLote.quantidade_inicial} {selectedLote.unidade}
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="text-base">Histórico de Movimentações</CardTitle>
                  {selectedLote.status === "disponivel" && selectedLote.quantidade_disponivel > 0 && (
                    <Button
                      size="sm"
                      onClick={() => setShowMovimentacao(true)}
                      className="bg-indigo-600 hover:bg-indigo-700"
                    >
                      Registrar Movimentação
                    </Button>
                  )}
                </CardHeader>
                <CardContent>
                  {!selectedLote.historico_movimentacoes || selectedLote.historico_movimentacoes.length === 0 ? (
                    <p className="text-sm text-slate-500 text-center py-8">
                      Nenhuma movimentação registrada
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {selectedLote.historico_movimentacoes
                        .sort((a, b) => new Date(b.data) - new Date(a.data))
                        .map((mov, idx) => (
                          <div key={idx} className="p-4 bg-slate-50 rounded-lg border">
                            <div className="flex items-start justify-between mb-2">
                              <div className="flex items-center gap-2">
                                <Badge variant="outline">
                                  {mov.tipo === "recebimento" ? "Recebimento" :
                                   mov.tipo === "manipulacao" ? "Manipulação" :
                                   mov.tipo === "distribuicao" ? "Distribuição" :
                                   mov.tipo === "administracao" ? "Administração" : "Descarte"}
                                </Badge>
                                <span className="text-sm font-medium text-slate-900">
                                  {mov.quantidade} {selectedLote.unidade}
                                </span>
                              </div>
                              <span className="text-xs text-slate-500">
                                {format(parseISO(mov.data), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                              </span>
                            </div>
                            {mov.destino && (
                              <p className="text-sm text-slate-600">
                                <span className="font-medium">Destino:</span> {mov.destino}
                              </p>
                            )}
                            {mov.observacoes && (
                              <p className="text-sm text-slate-600">
                                <span className="font-medium">Obs:</span> {mov.observacoes}
                              </p>
                            )}
                            {mov.responsavel && (
                              <p className="text-xs text-slate-500 mt-1">
                                Por: {mov.responsavel}
                              </p>
                            )}
                          </div>
                        ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {selectedLote.observacoes && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Observações</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-slate-700">{selectedLote.observacoes}</p>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          <DialogFooter>
            {selectedLote?.status === "disponivel" && (
              <Button
                variant="destructive"
                onClick={() => descartarLoteMutation.mutate(selectedLote.id)}
                disabled={descartarLoteMutation.isPending}
              >
                {descartarLoteMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : (
                  <Trash2 className="w-4 h-4 mr-2" />
                )}
                Descartar Lote
              </Button>
            )}
            <Button variant="outline" onClick={() => setShowDetails(false)}>
              Fechar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showMovimentacao} onOpenChange={setShowMovimentacao}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Registrar Movimentação</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Tipo de Movimentação *</Label>
              <Select
                value={movimentacaoData.tipo}
                onValueChange={(value) => setMovimentacaoData({ ...movimentacaoData, tipo: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="distribuicao">Distribuição</SelectItem>
                  <SelectItem value="administracao">Administração</SelectItem>
                  <SelectItem value="descarte">Descarte</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Quantidade *</Label>
              <Input
                type="number"
                placeholder="Ex: 10"
                value={movimentacaoData.quantidade}
                onChange={(e) => setMovimentacaoData({ ...movimentacaoData, quantidade: e.target.value })}
              />
              <p className="text-xs text-slate-500">
                Disponível: {selectedLote?.quantidade_disponivel} {selectedLote?.unidade}
              </p>
            </div>

            <div className="space-y-2">
              <Label>Destino/Paciente</Label>
              <Input
                placeholder="Ex: Paciente João Silva"
                value={movimentacaoData.destino}
                onChange={(e) => setMovimentacaoData({ ...movimentacaoData, destino: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label>Observações</Label>
              <Textarea
                placeholder="Informações adicionais..."
                value={movimentacaoData.observacoes}
                onChange={(e) => setMovimentacaoData({ ...movimentacaoData, observacoes: e.target.value })}
                rows={3}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={resetMovimentacaoForm}>
              Cancelar
            </Button>
            <Button
              onClick={handleRegistrarMovimentacao}
              disabled={registrarMovimentacaoMutation.isPending}
              className="bg-indigo-600 hover:bg-indigo-700"
            >
              {registrarMovimentacaoMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <CheckCircle className="w-4 h-4 mr-2" />
              )}
              Registrar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}