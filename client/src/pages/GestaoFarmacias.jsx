import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Building2,
  Plus,
  Pencil,
  Loader2,
  X,
  Hash,
  MapPin,
  Phone,
  Mail,
  Calendar,
  Clock,
  Users,
  ShieldAlert,
} from "lucide-react";
import { toast } from "sonner";
import GovBrLogin, { getGovBrSession } from "@/components/auth/GovBrLogin";

const EMPTY_FORM = {
  nome: "",
  cnes: "",
  municipio: "",
  uf: "PE",
  endereco: "",
  telefone: "",
  email: "",
  dias_atendimento: "",
  horario_atendimento: "",
  municipios_atendidos: [],
  ativa: true,
  observacoes: "",
};

export default function GestaoFarmacias() {
  const [govSession, setGovSession] = useState(() => getGovBrSession());
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [municipioInput, setMunicipioInput] = useState("");
  const queryClient = useQueryClient();

  const { data: user } = useQuery({
    queryKey: ["user"],
    queryFn: () => base44.auth.me(),
    enabled: !!govSession,
  });

  const isGestor = user?.role === "admin";

  const { data: farmacias = [], isLoading } = useQuery({
    queryKey: ["farmacias-gestao"],
    queryFn: () => base44.entities.Farmacia.list("municipio"),
    enabled: !!govSession,
  });

  const saveMutation = useMutation({
    mutationFn: (data) =>
      editing
        ? base44.entities.Farmacia.update(editing.id, data)
        : base44.entities.Farmacia.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["farmacias-gestao"] });
      queryClient.invalidateQueries({ queryKey: ["farmacias-publico"] });
      toast.success(editing ? "Farmácia atualizada!" : "Farmácia cadastrada!");
      setModalOpen(false);
    },
  });

  const handleOpen = (farm = null) => {
    if (farm) {
      setEditing(farm);
      setForm({ ...EMPTY_FORM, ...farm });
    } else {
      setEditing(null);
      setForm(EMPTY_FORM);
    }
    setMunicipioInput("");
    setModalOpen(true);
  };

  const handleSave = () => {
    if (!form.nome || !form.municipio || !form.uf) {
      toast.error("Preencha nome, município e UF.");
      return;
    }
    saveMutation.mutate(form);
  };

  const addMunicipio = () => {
    const m = municipioInput.trim();
    if (!m) return;
    if (form.municipios_atendidos.includes(m)) { setMunicipioInput(""); return; }
    setForm((prev) => ({ ...prev, municipios_atendidos: [...prev.municipios_atendidos, m] }));
    setMunicipioInput("");
  };

  const removeMunicipio = (m) => {
    setForm((prev) => ({ ...prev, municipios_atendidos: prev.municipios_atendidos.filter((x) => x !== m) }));
  };

  if (!govSession) return <GovBrLogin onSuccess={setGovSession} />;

  if (!isGestor) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center p-8">
          <ShieldAlert className="w-14 h-14 text-red-400 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-slate-800 mb-2">Acesso Restrito</h2>
          <p className="text-slate-500">Somente gestores (admin) podem acessar esta área.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <section className="bg-gradient-to-r from-blue-700 to-blue-800 text-white py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">Gestão de Estabelecimentos</h1>
            <p className="text-blue-100 mt-1">Cadastro e manutenção das farmácias CEAF</p>
          </div>
          <Button onClick={() => handleOpen()} className="bg-white text-blue-700 hover:bg-blue-50 font-semibold">
            <Plus className="w-4 h-4 mr-2" /> Nova Farmácia
          </Button>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isLoading ? (
          <div className="flex justify-center py-24">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          </div>
        ) : farmacias.length === 0 ? (
          <div className="text-center py-24">
            <Building2 className="w-14 h-14 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500">Nenhum estabelecimento cadastrado.</p>
            <Button onClick={() => handleOpen()} className="mt-4">Cadastrar primeiro</Button>
          </div>
        ) : (
          <div className="space-y-4">
            {farmacias.map((farm) => (
              <Card key={farm.id} className="shadow-sm border-0">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4 flex-1 min-w-0">
                      <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center flex-shrink-0">
                        <Building2 className="w-6 h-6 text-white" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-0.5">
                          <h3 className="font-bold text-slate-900">{farm.nome}</h3>
                          <Badge className={farm.ativa !== false ? "bg-green-100 text-green-700 border-green-200" : "bg-red-100 text-red-700 border-red-200"}>
                            {farm.ativa !== false ? "Ativa" : "Inativa"}
                          </Badge>
                        </div>
                        <p className="text-sm text-blue-600 font-medium">{farm.municipio}/{farm.uf}</p>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-xs text-slate-500">
                          {farm.cnes && <span><strong>CNES:</strong> {farm.cnes}</span>}
                          {farm.telefone && <span>{farm.telefone}</span>}
                          {farm.email && <span>{farm.email}</span>}
                          {farm.dias_atendimento && <span>{farm.dias_atendimento}</span>}
                          {farm.horario_atendimento && <span>{farm.horario_atendimento}</span>}
                        </div>
                        {farm.municipios_atendidos?.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {farm.municipios_atendidos.map((m) => (
                              <Badge key={m} variant="secondary" className="text-xs bg-blue-50 text-blue-700 border-blue-100">{m}</Badge>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                    <Button variant="outline" size="icon" onClick={() => handleOpen(farm)}>
                      <Pencil className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? "Editar Farmácia" : "Nova Farmácia"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-5 pt-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2 space-y-1">
                <Label>Nome do Estabelecimento *</Label>
                <Input value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} placeholder="Ex: Farmácia de Alto Custo Recife" />
              </div>
              <div className="space-y-1">
                <Label>CNES</Label>
                <Input value={form.cnes} onChange={(e) => setForm({ ...form, cnes: e.target.value })} placeholder="0000000" />
              </div>
              <div className="space-y-1">
                <Label>UF *</Label>
                <Input value={form.uf} onChange={(e) => setForm({ ...form, uf: e.target.value.toUpperCase().slice(0, 2) })} placeholder="PE" maxLength={2} />
              </div>
              <div className="space-y-1">
                <Label>Município Sede *</Label>
                <Input value={form.municipio} onChange={(e) => setForm({ ...form, municipio: e.target.value })} placeholder="Ex: Recife" />
              </div>
              <div className="space-y-1">
                <Label>Endereço</Label>
                <Input value={form.endereco} onChange={(e) => setForm({ ...form, endereco: e.target.value })} placeholder="Rua, número, bairro" />
              </div>
              <div className="space-y-1">
                <Label>Telefone</Label>
                <Input value={form.telefone} onChange={(e) => setForm({ ...form, telefone: e.target.value })} placeholder="(81) 99999-9999" />
              </div>
              <div className="space-y-1">
                <Label>E-mail</Label>
                <Input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="contato@farmacia.pe.gov.br" />
              </div>
              <div className="space-y-1">
                <Label>Dias de Atendimento</Label>
                <Input value={form.dias_atendimento} onChange={(e) => setForm({ ...form, dias_atendimento: e.target.value })} placeholder="Segunda a Sexta" />
              </div>
              <div className="space-y-1">
                <Label>Horário de Atendimento</Label>
                <Input value={form.horario_atendimento} onChange={(e) => setForm({ ...form, horario_atendimento: e.target.value })} placeholder="07h às 17h" />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Municípios Atendidos</Label>
              <div className="flex gap-2">
                <Input
                  value={municipioInput}
                  onChange={(e) => setMunicipioInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addMunicipio())}
                  placeholder="Digite um município e pressione Enter"
                />
                <Button type="button" variant="outline" onClick={addMunicipio}>
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              {form.municipios_atendidos.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {form.municipios_atendidos.map((m) => (
                    <Badge key={m} className="bg-blue-50 text-blue-700 border-blue-200 pr-1 flex items-center gap-1">
                      {m}
                      <button onClick={() => removeMunicipio(m)} className="hover:text-red-500 ml-0.5">
                        <X className="w-3 h-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-1">
              <Label>Observações</Label>
              <Textarea value={form.observacoes} onChange={(e) => setForm({ ...form, observacoes: e.target.value })} rows={2} placeholder="Informações adicionais..." />
            </div>
            <div className="flex items-center gap-3">
              <Switch checked={form.ativa} onCheckedChange={(v) => setForm({ ...form, ativa: v })} />
              <Label>Estabelecimento ativo</Label>
            </div>

            <div className="flex justify-end gap-3 pt-2 border-t border-slate-100">
              <Button variant="outline" onClick={() => setModalOpen(false)}>Cancelar</Button>
              <Button onClick={handleSave} disabled={saveMutation.isPending} className="bg-blue-600 hover:bg-blue-700">
                {saveMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                {editing ? "Salvar Alterações" : "Cadastrar"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}