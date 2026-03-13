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
import { Calendar, Clock, Loader2, Plus, Users, CheckCircle, Syringe } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { toast } from "sonner";

export default function ProgramacaoAdministracao() {
  const [showDialog, setShowDialog] = useState(false);
  const [formData, setFormData] = useState({
    manipulacao_id: "",
    data_administracao: "",
    horario_administracao: "",
    observacoes: ""
  });
  const [selectedManipulacao, setSelectedManipulacao] = useState(null);
  const queryClient = useQueryClient();

  const { data: manipulacoes = [] } = useQuery({
    queryKey: ["manipulacoes-concluidas"],
    queryFn: () => base44.entities.Manipulacao.list("-data_fim"),
  });

  const { data: programacoes = [], isLoading } = useQuery({
    queryKey: ["programacoes-administracao"],
    queryFn: () => base44.entities.ProgramacaoAdministracao.list("-data_administracao"),
  });

  const criarProgramacaoMutation = useMutation({
    mutationFn: (data) => base44.entities.ProgramacaoAdministracao.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["programacoes-administracao"] });
      toast.success("Programação criada com sucesso!");
      resetForm();
    },
    onError: () => {
      toast.error("Erro ao criar programação");
    }
  });

  const resetForm = () => {
    setShowDialog(false);
    setSelectedManipulacao(null);
    setFormData({
      manipulacao_id: "",
      data_administracao: "",
      horario_administracao: "",
      observacoes: ""
    });
  };

  const handleSubmit = () => {
    if (!selectedManipulacao || !formData.data_administracao || !formData.horario_administracao) {
      toast.error("Preencha todos os campos obrigatórios");
      return;
    }

    const pacientesAgendados = selectedManipulacao.pacientes_atendidos?.map((solId, idx) => ({
      solicitacao_id: solId,
      protocolo: `PROTO-${idx}`,
      nome_paciente: `Paciente ${idx + 1}`,
      cpf: "",
      medicamentos: [selectedManipulacao.medicamento_nome],
      dose_compartilhada: true
    })) || [];

    criarProgramacaoMutation.mutate({
      manipulacao_id: selectedManipulacao.id,
      data_administracao: formData.data_administracao,
      horario_administracao: formData.horario_administracao,
      pacientes_agendados: pacientesAgendados,
      medicamentos: [{
        medicamento_id: selectedManipulacao.medicamento_id,
        medicamento_nome: selectedManipulacao.medicamento_nome,
        dose: selectedManipulacao.dose
      }],
      status: "agendado",
      observacoes: formData.observacoes
    });
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <section className="bg-gradient-to-r from-emerald-600 to-emerald-700 text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Calendar className="w-10 h-10" />
              <div>
                <h1 className="text-2xl md:text-3xl font-bold">Programação da Administração</h1>
                <p className="text-emerald-100 mt-1">
                  Agende a aplicação dos medicamentos aos pacientes
                </p>
              </div>
            </div>
            <Button onClick={() => setShowDialog(true)} className="bg-white text-emerald-600 hover:bg-emerald-50">
              <Plus className="w-4 h-4 mr-2" />
              Nova Programação
            </Button>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-emerald-600" />
                </div>
                <div>
                  <p className="text-sm text-slate-500">Agendadas</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {programacoes.filter(p => p.status === "agendado").length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                  <Clock className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-slate-500">Em Andamento</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {programacoes.filter(p => p.status === "em_andamento").length}
                  </p>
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
                    {programacoes.filter(p => p.status === "concluido").length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-cyan-100 rounded-xl flex items-center justify-center">
                  <Syringe className="w-6 h-6 text-cyan-600" />
                </div>
                <div>
                  <p className="text-sm text-slate-500">Manipulações</p>
                  <p className="text-2xl font-bold text-slate-900">{manipulacoes.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
          </div>
        ) : (
          <div className="space-y-4">
            {programacoes.map((prog) => (
              <Card key={prog.id} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <Badge className={
                          prog.status === "agendado" 
                            ? "bg-emerald-100 text-emerald-700"
                            : prog.status === "em_andamento"
                            ? "bg-blue-100 text-blue-700"
                            : "bg-green-100 text-green-700"
                        }>
                          {prog.status === "agendado" ? "Agendado" 
                           : prog.status === "em_andamento" ? "Em Andamento" 
                           : "Concluído"}
                        </Badge>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div>
                          <p className="text-xs text-slate-500">Data</p>
                          <p className="text-sm font-medium">
                            {format(new Date(prog.data_administracao), "dd/MM/yyyy", { locale: ptBR })}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-500">Horário</p>
                          <p className="text-sm font-medium">{prog.horario_administracao}</p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-500">Pacientes</p>
                          <p className="text-sm font-medium">{prog.pacientes_agendados?.length || 0}</p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-500">Medicamentos</p>
                          <p className="text-sm font-medium">{prog.medicamentos?.length || 0}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Nova Programação de Administração</DialogTitle>
          </DialogHeader>

          <div className="space-y-6">
            <div>
              <Label className="mb-3 block">Selecione a Manipulação</Label>
              <div className="space-y-2 max-h-48 overflow-y-auto border rounded-lg p-3">
                {manipulacoes.map((manip) => (
                  <div
                    key={manip.id}
                    onClick={() => setSelectedManipulacao(manip)}
                    className={`p-3 rounded-lg cursor-pointer transition-all ${
                      selectedManipulacao?.id === manip.id
                        ? "bg-emerald-50 border-2 border-emerald-300"
                        : "bg-slate-50 border border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-slate-900">{manip.medicamento_nome}</p>
                        <p className="text-xs text-slate-500">
                          Lote: {manip.lote} • {manip.total_pacientes} pacientes
                        </p>
                      </div>
                      {selectedManipulacao?.id === manip.id && (
                        <CheckCircle className="w-5 h-5 text-emerald-600" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Data da Administração *</Label>
                <Input
                  type="date"
                  value={formData.data_administracao}
                  onChange={(e) => setFormData({ ...formData, data_administracao: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Horário *</Label>
                <Input
                  type="time"
                  value={formData.horario_administracao}
                  onChange={(e) => setFormData({ ...formData, horario_administracao: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Observações</Label>
              <Textarea
                placeholder="Observações sobre a administração..."
                value={formData.observacoes}
                onChange={(e) => setFormData({ ...formData, observacoes: e.target.value })}
                rows={2}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={resetForm}>
              Cancelar
            </Button>
            <Button 
              onClick={handleSubmit}
              disabled={criarProgramacaoMutation.isPending}
              className="bg-emerald-600 hover:bg-emerald-700"
            >
              {criarProgramacaoMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <Plus className="w-4 h-4 mr-2" />
              )}
              Criar Programação
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}