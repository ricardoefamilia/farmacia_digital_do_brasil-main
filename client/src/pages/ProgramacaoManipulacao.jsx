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
import { Clock, Loader2, Plus, Beaker, Users, CheckCircle } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { toast } from "sonner";

export default function ProgramacaoManipulacao() {
  const [showDialog, setShowDialog] = useState(false);
  const [formData, setFormData] = useState({
    medicamento_id: "",
    medicamento_nome: "",
    data_programada: "",
    horario_programado: "",
    observacoes: ""
  });
  const [selectedPacientes, setSelectedPacientes] = useState([]);
  const queryClient = useQueryClient();

  const { data: user } = useQuery({
    queryKey: ["user"],
    queryFn: () => base44.auth.me(),
  });

  const { data: solicitacoesAprovadas = [] } = useQuery({
    queryKey: ["solicitacoes-aprovadas"],
    queryFn: () => base44.entities.Solicitacao.filter({ status: "aprovada" }, "-created_date"),
  });

  const { data: programacoes = [], isLoading } = useQuery({
    queryKey: ["programacoes-manipulacao"],
    queryFn: () => base44.entities.ProgramacaoManipulacao.list("-data_programada"),
  });

  const criarProgramacaoMutation = useMutation({
    mutationFn: (data) => base44.entities.ProgramacaoManipulacao.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["programacoes-manipulacao"] });
      toast.success("Programação criada com sucesso!");
      resetForm();
    },
    onError: () => {
      toast.error("Erro ao criar programação");
    }
  });

  const resetForm = () => {
    setShowDialog(false);
    setFormData({
      medicamento_id: "",
      medicamento_nome: "",
      data_programada: "",
      horario_programado: "",
      observacoes: ""
    });
    setSelectedPacientes([]);
  };

  const handleSubmit = () => {
    if (!formData.medicamento_nome || !formData.data_programada || selectedPacientes.length === 0) {
      toast.error("Preencha todos os campos obrigatórios");
      return;
    }

    criarProgramacaoMutation.mutate({
      ...formData,
      pacientes: selectedPacientes,
      farmaceutico_responsavel: user?.email,
      nome_farmaceutico: user?.full_name,
      status: "programado"
    });
  };

  const togglePaciente = (sol) => {
    const pacienteData = {
      solicitacao_id: sol.id,
      protocolo: sol.protocolo,
      nome_paciente: sol.nome_completo,
      cpf: sol.cpf
    };

    setSelectedPacientes(prev => {
      const exists = prev.find(p => p.solicitacao_id === sol.id);
      if (exists) {
        return prev.filter(p => p.solicitacao_id !== sol.id);
      } else {
        return [...prev, pacienteData];
      }
    });
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <section className="bg-gradient-to-r from-indigo-600 to-indigo-700 text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Beaker className="w-10 h-10" />
              <div>
                <h1 className="text-2xl md:text-3xl font-bold">Programação da Manipulação</h1>
                <p className="text-indigo-100 mt-1">
                  Agende a manipulação dos medicamentos autorizados
                </p>
              </div>
            </div>
            <Button onClick={() => setShowDialog(true)} className="bg-white text-indigo-600 hover:bg-indigo-50">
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
                <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center">
                  <Beaker className="w-6 h-6 text-indigo-600" />
                </div>
                <div>
                  <p className="text-sm text-slate-500">Programadas</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {programacoes.filter(p => p.status === "programado").length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
                  <Clock className="w-6 h-6 text-amber-600" />
                </div>
                <div>
                  <p className="text-sm text-slate-500">Em Manipulação</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {programacoes.filter(p => p.status === "em_manipulacao").length}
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
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                  <Users className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-slate-500">Pacientes</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {solicitacoesAprovadas.length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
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
                          prog.status === "programado" 
                            ? "bg-indigo-100 text-indigo-700 border-indigo-200"
                            : prog.status === "em_manipulacao"
                            ? "bg-amber-100 text-amber-700 border-amber-200"
                            : "bg-green-100 text-green-700 border-green-200"
                        }>
                          {prog.status === "programado" ? "Programado" 
                           : prog.status === "em_manipulacao" ? "Em Manipulação" 
                           : "Concluído"}
                        </Badge>
                        <h3 className="font-semibold text-lg text-slate-900">
                          {prog.medicamento_nome}
                        </h3>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
                        <div>
                          <p className="text-xs text-slate-500">Data</p>
                          <p className="text-sm font-medium">
                            {format(new Date(prog.data_programada), "dd/MM/yyyy", { locale: ptBR })}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-500">Horário</p>
                          <p className="text-sm font-medium">{prog.horario_programado}</p>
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

                      {prog.pacientes && prog.pacientes.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {prog.pacientes.slice(0, 3).map((pac, idx) => (
                            <Badge key={idx} variant="outline" className="text-xs">
                              {pac.nome_paciente}
                            </Badge>
                          ))}
                          {prog.pacientes.length > 3 && (
                            <Badge variant="outline" className="text-xs">
                              +{prog.pacientes.length - 3} mais
                            </Badge>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Nova Programação de Manipulação</DialogTitle>
          </DialogHeader>

          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Medicamento *</Label>
                <Input
                  placeholder="Nome do medicamento"
                  value={formData.medicamento_nome}
                  onChange={(e) => setFormData({ ...formData, medicamento_nome: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Data Programada *</Label>
                <Input
                  type="date"
                  value={formData.data_programada}
                  onChange={(e) => setFormData({ ...formData, data_programada: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Horário</Label>
                <Input
                  type="time"
                  value={formData.horario_programado}
                  onChange={(e) => setFormData({ ...formData, horario_programado: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Observações</Label>
              <Textarea
                placeholder="Observações sobre a programação..."
                value={formData.observacoes}
                onChange={(e) => setFormData({ ...formData, observacoes: e.target.value })}
                rows={2}
              />
            </div>

            <div>
              <Label className="mb-3 block">Pacientes Autorizados ({selectedPacientes.length} selecionados)</Label>
              <div className="space-y-2 max-h-60 overflow-y-auto border rounded-lg p-3">
                {solicitacoesAprovadas.map((sol) => (
                  <div
                    key={sol.id}
                    onClick={() => togglePaciente(sol)}
                    className={`p-3 rounded-lg cursor-pointer transition-all ${
                      selectedPacientes.find(p => p.solicitacao_id === sol.id)
                        ? "bg-indigo-50 border-2 border-indigo-300"
                        : "bg-slate-50 border border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-slate-900">{sol.nome_completo}</p>
                        <p className="text-xs text-slate-500">{sol.protocolo} • {sol.cpf}</p>
                      </div>
                      {selectedPacientes.find(p => p.solicitacao_id === sol.id) && (
                        <CheckCircle className="w-5 h-5 text-indigo-600" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={resetForm}>
              Cancelar
            </Button>
            <Button 
              onClick={handleSubmit}
              disabled={criarProgramacaoMutation.isPending}
              className="bg-indigo-600 hover:bg-indigo-700"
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