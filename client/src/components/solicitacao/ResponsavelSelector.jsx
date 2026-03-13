import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Settings, Plus, Pencil, ToggleLeft, ToggleRight, Loader2 } from "lucide-react";
import { toast } from "sonner";

const SEXO_OPTIONS = ["Masculino", "Feminino", "Outro"];

const EMPTY_FORM = { nome: "", cpf: "", data_nascimento: "", sexo: "", telefone: "", endereco: "", ativo: true };

function formatCpf(value) {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  return digits
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
}

export default function ResponsavelSelector({ value, onChange }) {
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const queryClient = useQueryClient();

  const { data: responsaveis = [], isLoading } = useQuery({
    queryKey: ["responsaveis"],
    queryFn: () => base44.entities.Responsavel.list(),
  });

  const ativos = responsaveis.filter((r) => r.ativo !== false);

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      const cpfRaw = data.cpf.replace(/\D/g, "");
      if (editingId) {
        return base44.entities.Responsavel.update(editingId, { ...data, cpf: cpfRaw });
      }
      return base44.entities.Responsavel.create({ ...data, cpf: cpfRaw });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["responsaveis"] });
      toast.success(editingId ? "Responsável atualizado!" : "Responsável cadastrado!");
      setEditingId(null);
      setForm(EMPTY_FORM);
    },
  });

  const toggleMutation = useMutation({
    mutationFn: (resp) =>
      base44.entities.Responsavel.update(resp.id, { ativo: !resp.ativo }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["responsaveis"] }),
  });

  const handleEdit = (resp) => {
    setEditingId(resp.id);
    setForm({
      nome: resp.nome,
      cpf: formatCpf(resp.cpf),
      data_nascimento: resp.data_nascimento || "",
      sexo: resp.sexo || "",
      telefone: resp.telefone || "",
      endereco: resp.endereco || "",
      ativo: resp.ativo !== false,
    });
  };

  const handleSave = () => {
    if (!form.nome.trim() || !form.cpf.trim()) {
      toast.error("Preencha nome e CPF.");
      return;
    }
    saveMutation.mutate(form);
  };

  const handleNew = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-2">
        <Select value={value || "O mesmo"} onValueChange={onChange} className="flex-1">
          <SelectTrigger className="h-12 flex-1">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="O mesmo">O mesmo (paciente)</SelectItem>
            {isLoading ? (
              <SelectItem value="__loading" disabled>Carregando...</SelectItem>
            ) : (
              ativos.map((r) => (
                <SelectItem key={r.id} value={r.id}>
                  {r.nome} — CPF: {r.cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4")}
                </SelectItem>
              ))
            )}
          </SelectContent>
        </Select>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="text-xs text-blue-600 border-blue-200 h-12 px-3 gap-1 flex-shrink-0"
          onClick={() => setShowModal(true)}
        >
          <Settings className="w-3.5 h-3.5" />
          Gerenciar
        </Button>
      </div>

      {/* Modal de gerenciamento */}
      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Gerenciar Responsáveis</DialogTitle>
          </DialogHeader>

          {/* Formulário */}
          <div className="border rounded-xl p-4 bg-slate-50 space-y-3">
            <p className="text-sm font-semibold text-slate-700">
              {editingId ? "Editar responsável" : "Novo responsável"}
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">Nome *</Label>
                <Input
                  placeholder="Nome completo"
                  value={form.nome}
                  onChange={(e) => setForm({ ...form, nome: e.target.value })}
                  className="h-10"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">CPF *</Label>
                <Input
                  placeholder="000.000.000-00"
                  value={form.cpf}
                  onChange={(e) => setForm({ ...form, cpf: formatCpf(e.target.value) })}
                  className="h-10"
                  inputMode="numeric"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Data de Nascimento</Label>
                <Input
                  type="date"
                  value={form.data_nascimento}
                  onChange={(e) => setForm({ ...form, data_nascimento: e.target.value })}
                  className="h-10"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Sexo</Label>
                <Select value={form.sexo} onValueChange={(v) => setForm({ ...form, sexo: v })}>
                  <SelectTrigger className="h-10">
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    {SEXO_OPTIONS.map((s) => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Telefone</Label>
                <Input
                  placeholder="(81) 99999-9999"
                  value={form.telefone}
                  onChange={(e) => setForm({ ...form, telefone: e.target.value })}
                  className="h-10"
                />
              </div>
              <div className="space-y-1 col-span-2">
                <Label className="text-xs">Endereço</Label>
                <Input
                  placeholder="Rua, número, bairro, cidade"
                  value={form.endereco}
                  onChange={(e) => setForm({ ...form, endereco: e.target.value })}
                  className="h-10"
                />
              </div>
            </div>
            <div className="flex gap-2 justify-end">
              {editingId && (
                <Button type="button" variant="outline" size="sm" onClick={handleNew}>
                  Cancelar edição
                </Button>
              )}
              <Button
                type="button"
                size="sm"
                onClick={handleSave}
                disabled={saveMutation.isPending}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {saveMutation.isPending ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" />
                ) : (
                  <Plus className="w-3.5 h-3.5 mr-1" />
                )}
                {editingId ? "Salvar" : "Adicionar"}
              </Button>
            </div>
          </div>

          {/* Lista */}
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {responsaveis.length === 0 && (
              <p className="text-sm text-slate-400 text-center py-4">Nenhum responsável cadastrado</p>
            )}
            {responsaveis.map((r) => (
              <div
                key={r.id}
                className="flex items-center justify-between p-3 rounded-lg border bg-white"
              >
                <div>
                  <p className="text-sm font-medium text-slate-800">{r.nome}</p>
                  <p className="text-xs text-slate-500">
                    {r.cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4")}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge
                    variant="outline"
                    className={r.ativo !== false ? "text-green-600 border-green-200 bg-green-50" : "text-slate-400 border-slate-200"}
                  >
                    {r.ativo !== false ? "Ativo" : "Inativo"}
                  </Badge>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => handleEdit(r)}
                  >
                    <Pencil className="w-3.5 h-3.5 text-slate-500" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => toggleMutation.mutate(r)}
                    disabled={toggleMutation.isPending}
                  >
                    {r.ativo !== false ? (
                      <ToggleRight className="w-4 h-4 text-green-600" />
                    ) : (
                      <ToggleLeft className="w-4 h-4 text-slate-400" />
                    )}
                  </Button>
                </div>
              </div>
            ))}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowModal(false)}>
              Fechar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}