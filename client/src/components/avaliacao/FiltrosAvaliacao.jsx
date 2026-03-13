import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Filter, X, ChevronDown, ChevronUp, SlidersHorizontal } from "lucide-react";

const EMPTY_FILTERS = {
  cpf: "",
  cns: "",
  nome: "",
  data_nascimento: "",
  protocolo: "",
  data_solicitacao: "",
  cid10: "",
  medicamento: "",
  tipo: "",
};

export default function FiltrosAvaliacao({ filters, onChange, ordenacao, onOrdenacaoChange }) {
  const [open, setOpen] = useState(false);
  const [local, setLocal] = useState(filters);

  const activeCount = Object.values(filters).filter(Boolean).length;

  const handleApply = () => {
    onChange(local);
    setOpen(false);
  };

  const handleClear = () => {
    setLocal(EMPTY_FILTERS);
    onChange(EMPTY_FILTERS);
  };

  const handleLocalChange = (field, value) => {
    setLocal((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="mb-6">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        <Button
          variant="outline"
          onClick={() => setOpen((v) => !v)}
          className="gap-2 relative"
        >
          <SlidersHorizontal className="w-4 h-4" />
          Filtros
          {activeCount > 0 && (
            <span className="absolute -top-2 -right-2 w-5 h-5 bg-purple-600 text-white text-xs rounded-full flex items-center justify-center font-bold">
              {activeCount}
            </span>
          )}
          {open ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </Button>

        {/* Ordenação sempre visível */}
        <Select value={ordenacao} onValueChange={onOrdenacaoChange}>
          <SelectTrigger className="w-48 h-9">
            <SelectValue placeholder="Ordenar por..." />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="-created_date">Mais recentes primeiro</SelectItem>
            <SelectItem value="created_date">Mais antigas primeiro</SelectItem>
            <SelectItem value="nome_completo">Nome (A-Z)</SelectItem>
            <SelectItem value="-nome_completo">Nome (Z-A)</SelectItem>
            <SelectItem value="status">Status</SelectItem>
          </SelectContent>
        </Select>

        {/* Active filter badges */}
        {activeCount > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {Object.entries(filters).map(([key, val]) =>
              val ? (
                <Badge
                  key={key}
                  variant="secondary"
                  className="gap-1 pr-1 text-xs bg-purple-50 text-purple-700 border border-purple-200"
                >
                  {val}
                  <button
                    onClick={() => {
                      const updated = { ...filters, [key]: "" };
                      setLocal(updated);
                      onChange(updated);
                    }}
                    className="hover:text-red-500 ml-0.5"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              ) : null
            )}
            <Button variant="ghost" size="sm" onClick={handleClear} className="h-6 text-xs text-slate-500 px-2">
              Limpar tudo
            </Button>
          </div>
        )}
      </div>

      {/* Painel de filtros */}
      {open && (
        <div className="mt-3 p-4 bg-white border border-slate-200 rounded-xl shadow-sm">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {/* Paciente */}
            <div className="col-span-2 md:col-span-4">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2 flex items-center gap-1">
                <Filter className="w-3 h-3" /> Paciente
              </p>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">CPF</Label>
              <Input
                placeholder="000.000.000-00"
                value={local.cpf}
                onChange={(e) => handleLocalChange("cpf", e.target.value)}
                className="h-8 text-sm"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Cartão Nacional de Saúde</Label>
              <Input
                placeholder="CNS do paciente"
                value={local.cns}
                onChange={(e) => handleLocalChange("cns", e.target.value)}
                className="h-8 text-sm"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Nome</Label>
              <Input
                placeholder="Nome do paciente"
                value={local.nome}
                onChange={(e) => handleLocalChange("nome", e.target.value)}
                className="h-8 text-sm"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Data de Nascimento</Label>
              <Input
                type="date"
                value={local.data_nascimento}
                onChange={(e) => handleLocalChange("data_nascimento", e.target.value)}
                className="h-8 text-sm"
              />
            </div>

            {/* Solicitação */}
            <div className="col-span-2 md:col-span-4 border-t border-slate-100 pt-3 mt-1">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2 flex items-center gap-1">
                <Filter className="w-3 h-3" /> Solicitação
              </p>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Código / Protocolo</Label>
              <Input
                placeholder="FD2025..."
                value={local.protocolo}
                onChange={(e) => handleLocalChange("protocolo", e.target.value)}
                className="h-8 text-sm"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Data da Solicitação</Label>
              <Input
                type="date"
                value={local.data_solicitacao}
                onChange={(e) => handleLocalChange("data_solicitacao", e.target.value)}
                className="h-8 text-sm"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">CID-10</Label>
              <Input
                placeholder="Ex: C50"
                value={local.cid10}
                onChange={(e) => handleLocalChange("cid10", e.target.value)}
                className="h-8 text-sm"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Medicamento</Label>
              <Input
                placeholder="Nome do medicamento"
                value={local.medicamento}
                onChange={(e) => handleLocalChange("medicamento", e.target.value)}
                className="h-8 text-sm"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Tipo</Label>
              <Select value={local.tipo} onValueChange={(v) => handleLocalChange("tipo", v)}>
                <SelectTrigger className="h-8 text-sm">
                  <SelectValue placeholder="Todos" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={null}>Todos</SelectItem>
                  <SelectItem value="nova">Nova</SelectItem>
                  <SelectItem value="renovacao">Renovação</SelectItem>
                  <SelectItem value="adequacao">Adequação</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex justify-end gap-2 mt-4 border-t border-slate-100 pt-3">
            <Button variant="ghost" size="sm" onClick={handleClear}>Limpar</Button>
            <Button size="sm" onClick={handleApply} className="bg-purple-600 hover:bg-purple-700">
              Aplicar Filtros
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}