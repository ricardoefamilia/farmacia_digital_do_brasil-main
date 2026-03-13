import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Loader2, Syringe, Users, CheckCircle, XCircle, AlertTriangle } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { toast } from "sonner";

export default function Administracao() {
  const [showDialog, setShowDialog] = useState(false);
  const [selectedProgramacao, setSelectedProgramacao] = useState(null);
  const [formData, setFormData] = useState({
    administrado: true,
    motivo_nao_administrado: "",
    observacoes: ""
  });
  const queryClient = useQueryClient();

  const { data: user } = useQuery({
    queryKey: ["user"],
    queryFn: () => base44.auth.me(),
  });

  const { data: programacoes = [] } = useQuery({
    queryKey: ["programacoes-administracao-agendadas"],
    queryFn: () => base44.entities.ProgramacaoAdministracao.filter({ 
      status: { $in: ["agendado", "em_andamento"] } 
    }, "-data_administracao"),
  });

  const { data: administracoes = [], isLoading } = useQuery({
    queryKey: ["administracoes"],
    queryFn: () => base44.entities.Administracao.list("-data_hora_administracao"),
  });

  const registrarAdministracaoMutation = useMutation({
    mutationFn: async (data) => {
      const promises = data.pacientes.map(paciente => 
        base44.entities.Administracao.create({
          programacao_id: data.programacao_id,
          solicitacao_id: paciente.solicitacao_id,
          protocolo: paciente.protocolo,
          nome_paciente: paciente.nome_paciente,
          cpf: paciente.cpf,
          medicamentos_administrados: paciente.medicamentos?.map(med => ({
            medicamento_nome: med,
            dose: data.dose,
            via_administracao: "Intravenosa",
            horario: new Date().toLocaleTimeString()
          })) || [],
          administrado: data.administrado,
          data_hora_administracao: new Date().toISOString(),
          profissional_responsavel: user?.email,
          nome_profissional: user?.full_name,
          motivo_nao_administrado: data.motivo_nao_administrado,
          observacoes: data.observacoes
        })
      );
      await Promise.all(promises);
      
      await base44.entities.ProgramacaoAdministracao.update(data.programacao_id, {
        status: "concluido"
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["administracoes"] });
      queryClient.invalidateQueries({ queryKey: ["programacoes-administracao-agendadas"] });
      toast.success("Administração registrada com sucesso!");
      resetForm();
    },
    onError: () => {
      toast.error("Erro ao registrar administração");
    }
  });

  const resetForm = () => {
    setShowDialog(false);
    setSelectedProgramacao(null);
    setFormData({
      administrado: true,
      motivo_nao_administrado: "",
      observacoes: ""
    });
  };

  const handleSubmit = () => {
    if (!formData.administrado && !formData.motivo_nao_administrado) {
      toast.error("Informe o motivo caso não tenha sido administrado");
      return;
    }

    registrarAdministracaoMutation.mutate({
      programacao_id: selectedProgramacao.id,
      pacientes: selectedProgramacao.pacientes_agendados || [],
      dose: selectedProgramacao.medicamentos?.[0]?.dose || "",
      administrado: formData.administrado,
      motivo_nao_administrado: formData.motivo_nao_administrado,
      observacoes: formData.observacoes
    });
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <section className="bg-gradient-to-r from-teal-600 to-teal-700 text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <Syringe className="w-10 h-10" />
            <div>
              <h1 className="text-2xl md:text-3xl font-bold">Administração de Medicamentos</h1>
              <p className="text-teal-100 mt-1">
                Registre a aplicação dos medicamentos aos pacientes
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
                <div className="w-12 h-12 bg-teal-100 rounded-xl flex items-center justify-center">
                  <Syringe className="w-6 h-6 text-teal-600" />
                </div>
                <div>
                  <p className="text-sm text-slate-500">Agendadas</p>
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
                  <p className="text-sm text-slate-500">Administradas</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {administracoes.filter(a => a.administrado).length}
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
                  <p className="text-sm text-slate-500">Total de Pacientes</p>
                  <p className="text-2xl font-bold text-slate-900">{administracoes.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-bold text-slate-900 mb-4">Programações Agendadas</h2>
            {programacoes.length === 0 ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <Syringe className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                  <p className="text-slate-500">Nenhuma administração agendada</p>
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
                            <Badge className="bg-teal-100 text-teal-700">Agendado</Badge>
                          </div>
                          <div className="grid grid-cols-3 gap-4">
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
                          </div>
                        </div>
                        <Button 
                          onClick={() => {
                            setSelectedProgramacao(prog);
                            setShowDialog(true);
                          }}
                          className="bg-teal-600 hover:bg-teal-700"
                        >
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Registrar
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          <div>
            <h2 className="text-xl font-bold text-slate-900 mb-4">Histórico de Administrações</h2>
            {isLoading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
              </div>
            ) : administracoes.length === 0 ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <CheckCircle className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                  <p className="text-slate-500">Nenhuma administração realizada</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {administracoes.map((admin) => (
                  <Card key={admin.id} className={admin.administrado ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200"}>
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-3 mb-3">
                            <Badge className={admin.administrado ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}>
                              {admin.administrado ? "Administrado" : "Não Administrado"}
                            </Badge>
                            <span className="text-sm text-slate-600">{admin.nome_paciente}</span>
                          </div>
                          <div className="grid grid-cols-3 gap-4 text-sm">
                            <div>
                              <p className="text-slate-500">Protocolo</p>
                              <p className="font-medium">{admin.protocolo}</p>
                            </div>
                            <div>
                              <p className="text-slate-500">Data/Hora</p>
                              <p className="font-medium">
                                {format(new Date(admin.data_hora_administracao), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                              </p>
                            </div>
                            <div>
                              <p className="text-slate-500">Profissional</p>
                              <p className="font-medium">{admin.nome_profissional}</p>
                            </div>
                          </div>
                          {!admin.administrado && admin.motivo_nao_administrado && (
                            <p className="text-sm text-red-600 mt-3">
                              Motivo: {admin.motivo_nao_administrado}
                            </p>
                          )}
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
            <DialogTitle>Registrar Administração</DialogTitle>
          </DialogHeader>

          {selectedProgramacao && (
            <div className="space-y-6">
              <div className="bg-slate-50 p-4 rounded-lg">
                <p className="text-sm text-slate-600">
                  <span className="font-medium">Pacientes:</span> {selectedProgramacao.pacientes_agendados?.length || 0}
                </p>
                <p className="text-sm text-slate-600">
                  <span className="font-medium">Data/Horário:</span> {format(new Date(selectedProgramacao.data_administracao), "dd/MM/yyyy", { locale: ptBR })} às {selectedProgramacao.horario_administracao}
                </p>
              </div>

              <div className="space-y-3">
                <Label>Status da Administração *</Label>
                <div className="grid grid-cols-2 gap-3">
                  <Button
                    variant={formData.administrado ? "default" : "outline"}
                    onClick={() => setFormData({ ...formData, administrado: true, motivo_nao_administrado: "" })}
                    className={formData.administrado ? "bg-green-600" : ""}
                  >
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Administrado
                  </Button>
                  <Button
                    variant={!formData.administrado ? "default" : "outline"}
                    onClick={() => setFormData({ ...formData, administrado: false })}
                    className={!formData.administrado ? "bg-red-600" : ""}
                  >
                    <XCircle className="w-4 h-4 mr-2" />
                    Não Administrado
                  </Button>
                </div>
              </div>

              {!formData.administrado && (
                <div className="space-y-2">
                  <Label>Motivo *</Label>
                  <Textarea
                    placeholder="Descreva o motivo de não ter sido administrado..."
                    value={formData.motivo_nao_administrado}
                    onChange={(e) => setFormData({ ...formData, motivo_nao_administrado: e.target.value })}
                    rows={3}
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label>Observações</Label>
                <Textarea
                  placeholder="Observações sobre a administração..."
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
              disabled={registrarAdministracaoMutation.isPending}
              className="bg-teal-600 hover:bg-teal-700"
            >
              {registrarAdministracaoMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <CheckCircle className="w-4 h-4 mr-2" />
              )}
              Registrar Administração
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}