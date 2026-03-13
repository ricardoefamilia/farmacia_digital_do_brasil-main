import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Loader2, Zap, Users, CheckCircle } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { toast } from "sonner";
import { createNotificacao } from "@/components/notifications/createNotificacao";

export default function Manipulacao() {
  const [showDialog, setShowDialog] = useState(false);
  const [selectedManipulacao, setSelectedManipulacao] = useState(null);
  const [formData, setFormData] = useState({
    apresentacao: "",
    dose: "",
    volume_diluente: "",
    lote: "",
    validade: "",
    observacoes: ""
  });
  const queryClient = useQueryClient();

  const { data: user } = useQuery({
    queryKey: ["user"],
    queryFn: () => base44.auth.me(),
  });

  const { data: programacoes = [] } = useQuery({
    queryKey: ["programacoes-manipulacao"],
    queryFn: () => base44.entities.ProgramacaoManipulacao.filter({ status: "em_manipulacao" }, "-data_programada"),
  });

  const { data: manipulacoes = [], isLoading } = useQuery({
    queryKey: ["manipulacoes"],
    queryFn: () => base44.entities.Manipulacao.list("-data_inicio"),
  });

  const finalizarManipulacaoMutation = useMutation({
    mutationFn: async (data) => {
      const manipulacao = await base44.entities.Manipulacao.create(data);
      
      if (data.lote && data.validade) {
        await base44.entities.Lote.create({
          numero_lote: data.lote,
          medicamento_id: data.medicamento_id,
          medicamento_nome: data.medicamento_nome,
          manipulacao_id: manipulacao.id,
          data_manipulacao: new Date().toISOString().split('T')[0],
          data_validade: data.validade,
          quantidade_inicial: parseFloat(data.volume_diluente) || 100,
          quantidade_disponivel: parseFloat(data.volume_diluente) || 100,
          unidade: "mL",
          dose: data.dose,
          apresentacao: data.apresentacao,
          volume_diluente: data.volume_diluente,
          profissional_responsavel: user?.email,
          nome_profissional: user?.full_name,
          status: "disponivel",
          observacoes: data.observacoes,
          historico_movimentacoes: [{
            data: new Date().toISOString(),
            tipo: "manipulacao",
            quantidade: parseFloat(data.volume_diluente) || 100,
            responsavel: user?.email,
            observacoes: "Lote criado após manipulação"
          }]
        });
      }

      await base44.entities.ProgramacaoManipulacao.update(data.programacao_id, {
        status: "concluido"
      });

      await createNotificacao({
        titulo: "Manipulação concluída",
        mensagem: `Manipulação de ${data.medicamento_nome} concluída. Lote ${data.lote} criado com validade até ${data.validade}. Medicamento disponível para administração.`,
        tipo: "success",
        categoria: "lote",
        referencia_tipo: "Lote",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["manipulacoes"] });
      queryClient.invalidateQueries({ queryKey: ["programacoes-manipulacao"] });
      queryClient.invalidateQueries({ queryKey: ["lotes"] });
      toast.success("Manipulação registrada e lote criado com sucesso!");
      resetForm();
    },
    onError: () => {
      toast.error("Erro ao registrar manipulação");
    }
  });

  const resetForm = () => {
    setShowDialog(false);
    setSelectedManipulacao(null);
    setFormData({
      apresentacao: "",
      dose: "",
      volume_diluente: "",
      lote: "",
      validade: "",
      observacoes: ""
    });
  };

  const handleSubmit = () => {
    if (!formData.apresentacao || !formData.dose || !formData.lote || !formData.validade) {
      toast.error("Preencha todos os campos obrigatórios");
      return;
    }

    const pacientesAtendidos = selectedManipulacao.pacientes?.length || 1;
    const pacientesPorFrasco = Math.ceil(pacientesAtendidos / (parseInt(formData.volume_diluente) || 1));

    finalizarManipulacaoMutation.mutate({
      programacao_id: selectedManipulacao.id,
      medicamento_id: selectedManipulacao.medicamento_id,
      medicamento_nome: selectedManipulacao.medicamento_nome,
      apresentacao: formData.apresentacao,
      dose: formData.dose,
      volume_diluente: formData.volume_diluente,
      pacientes_atendidos: selectedManipulacao.pacientes?.map(p => p.solicitacao_id) || [],
      total_pacientes: pacientesAtendidos,
      pacientes_por_frasco: pacientesPorFrasco,
      data_inicio: new Date().toISOString(),
      data_fim: new Date().toISOString(),
      profissional_responsavel: user?.email,
      nome_profissional: user?.full_name,
      lote: formData.lote,
      validade: formData.validade,
      observacoes: formData.observacoes
    });
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <section className="bg-gradient-to-r from-cyan-600 to-cyan-700 text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <Zap className="w-10 h-10" />
            <div>
              <h1 className="text-2xl md:text-3xl font-bold">Manipulação de Medicamentos</h1>
              <p className="text-cyan-100 mt-1">
                Registre o processo de manipulação dos medicamentos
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
                <div className="w-12 h-12 bg-cyan-100 rounded-xl flex items-center justify-center">
                  <Zap className="w-6 h-6 text-cyan-600" />
                </div>
                <div>
                  <p className="text-sm text-slate-500">Em Manipulação</p>
                  <p className="text-2xl font-bold text-slate-900">{programacoes.length}</p>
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
                  <p className="text-sm text-slate-500">Concluídas</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {manipulacoes.length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                  <Users className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-slate-500">Pacientes Atendidos</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {manipulacoes.reduce((acc, m) => acc + (m.total_pacientes || 0), 0)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-bold text-slate-900 mb-4">Programações em Andamento</h2>
            {programacoes.length === 0 ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <Zap className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                  <p className="text-slate-500">Nenhuma manipulação em andamento</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {programacoes.map((prog) => (
                  <Card key={prog.id} className="hover:shadow-lg transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-3">
                            <Badge className="bg-cyan-100 text-cyan-700">Em Manipulação</Badge>
                            <h3 className="font-semibold text-lg text-slate-900">
                              {prog.medicamento_nome}
                            </h3>
                          </div>
                          <div className="grid grid-cols-3 gap-4 mb-3">
                            <div>
                              <p className="text-xs text-slate-500">Data Programada</p>
                              <p className="text-sm font-medium">
                                {format(new Date(prog.data_programada), "dd/MM/yyyy", { locale: ptBR })}
                              </p>
                            </div>
                            <div>
                              <p className="text-xs text-slate-500">Farmacêutico</p>
                              <p className="text-sm font-medium">{prog.nome_farmaceutico}</p>
                            </div>
                            <div>
                              <p className="text-xs text-slate-500">Pacientes</p>
                              <p className="text-sm font-medium">{prog.pacientes?.length || 0}</p>
                            </div>
                          </div>
                        </div>
                        <Button 
                          onClick={() => {
                            setSelectedManipulacao(prog);
                            setShowDialog(true);
                          }}
                          className="bg-cyan-600 hover:bg-cyan-700"
                        >
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Finalizar
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          <div>
            <h2 className="text-xl font-bold text-slate-900 mb-4">Histórico de Manipulações</h2>
            {isLoading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="w-8 h-8 animate-spin text-cyan-600" />
              </div>
            ) : manipulacoes.length === 0 ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <CheckCircle className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                  <p className="text-slate-500">Nenhuma manipulação realizada</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {manipulacoes.map((manip) => (
                  <Card key={manip.id} className="bg-green-50 border-green-200">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-3 mb-3">
                            <Badge className="bg-green-100 text-green-700">Concluído</Badge>
                            <h3 className="font-semibold text-slate-900">{manip.medicamento_nome}</h3>
                          </div>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                            <div>
                              <p className="text-slate-500">Dose</p>
                              <p className="font-medium">{manip.dose}</p>
                            </div>
                            <div>
                              <p className="text-slate-500">Volume Diluente</p>
                              <p className="font-medium">{manip.volume_diluente}</p>
                            </div>
                            <div>
                              <p className="text-slate-500">Pacientes Atendidos</p>
                              <p className="font-medium">{manip.total_pacientes}</p>
                            </div>
                            <div>
                              <p className="text-slate-500">Lote</p>
                              <p className="font-medium">{manip.lote}</p>
                            </div>
                          </div>
                          <p className="text-xs text-slate-500 mt-3">
                            Profissional: {manip.nome_profissional}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Finalizar Manipulação - {selectedManipulacao?.medicamento_nome}</DialogTitle>
          </DialogHeader>

          {selectedManipulacao && (
            <div className="space-y-6">
              <div className="bg-slate-50 p-4 rounded-lg">
                <p className="text-sm text-slate-600">
                  <span className="font-medium">Pacientes a atender:</span> {selectedManipulacao.pacientes?.length || 0}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Apresentação *</Label>
                  <Input
                    placeholder="Ex: Solução injetável"
                    value={formData.apresentacao}
                    onChange={(e) => setFormData({ ...formData, apresentacao: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Dose *</Label>
                  <Input
                    placeholder="Ex: 10 UI/mL"
                    value={formData.dose}
                    onChange={(e) => setFormData({ ...formData, dose: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Volume do Diluente</Label>
                  <Input
                    placeholder="Ex: 100 mL"
                    value={formData.volume_diluente}
                    onChange={(e) => setFormData({ ...formData, volume_diluente: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Número do Lote *</Label>
                  <Input
                    placeholder="Ex: LOTE123456"
                    value={formData.lote}
                    onChange={(e) => setFormData({ ...formData, lote: e.target.value })}
                  />
                  <p className="text-xs text-slate-500">
                    Será criado um registro de rastreabilidade para este lote
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Data de Validade *</Label>
                <Input
                  type="date"
                  value={formData.validade}
                  onChange={(e) => setFormData({ ...formData, validade: e.target.value })}
                  min={new Date().toISOString().split('T')[0]}
                />
                <p className="text-xs text-slate-500">
                  Alertas serão gerados automaticamente próximo ao vencimento
                </p>
              </div>

              <div className="space-y-2">
                <Label>Observações</Label>
                <Textarea
                  placeholder="Observações sobre a manipulação..."
                  value={formData.observacoes}
                  onChange={(e) => setFormData({ ...formData, observacoes: e.target.value })}
                  rows={3}
                />
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={resetForm}>
              Cancelar
            </Button>
            <Button 
              onClick={handleSubmit}
              disabled={finalizarManipulacaoMutation.isPending}
              className="bg-cyan-600 hover:bg-cyan-700"
            >
              {finalizarManipulacaoMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <CheckCircle className="w-4 h-4 mr-2" />
              )}
              Finalizar Manipulação
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}