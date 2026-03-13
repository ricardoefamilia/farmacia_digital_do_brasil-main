import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle2, Circle, Plus, X, FileText, Info, AlertCircle, MessageSquare } from "lucide-react";

const DOCUMENTOS_OBRIGATORIOS = [
  { id: "doc_identidade", label: "Documento de Identificação", descricao: "RG, CNH ou outro documento com foto" },
  { id: "receita_medica", label: "Receita Médica", descricao: "Receita original assinada pelo médico" },
];

const DOCUMENTOS_COMUNS = [
  { id: "comp_residencia", label: "Comprovante de Residência", descricao: "Conta de luz, água ou contrato de locação" },
  { id: "termo_responsabilidade", label: "Termo de Esclarecimento e Responsabilidade", descricao: "TER assinado pelo paciente" },
  { id: "laudo_medico", label: "Laudo Médico", descricao: "Laudo com diagnóstico e justificativa clínica" },
  { id: "exames", label: "Exames Laboratoriais / Complementares", descricao: "Exames pertinentes ao diagnóstico" },
  { id: "cartao_sus", label: "Cartão SUS", descricao: "Cartão Nacional de Saúde" },
];

export default function DocumentosCeafForm({ data, onChange }) {
  const documentos = data.documentos_apresentados || [];
  const [novoDoc, setNovoDoc] = useState("");

  const toggle = (label) => {
    const jaExiste = documentos.includes(label);
    const novos = jaExiste
      ? documentos.filter((d) => d !== label)
      : [...documentos, label];
    onChange({ ...data, documentos_apresentados: novos });
  };

  const adicionarPersonalizado = () => {
    const texto = novoDoc.trim();
    if (!texto || documentos.includes(texto)) return;
    onChange({ ...data, documentos_apresentados: [...documentos, texto] });
    setNovoDoc("");
  };

  const remover = (label) => {
    onChange({ ...data, documentos_apresentados: documentos.filter((d) => d !== label) });
  };

  return (
    <div className="space-y-6">
      <Alert className="bg-blue-50 border-blue-200">
        <Info className="w-4 h-4 text-blue-600" />
        <AlertDescription className="text-blue-800 text-sm">
          Marque todos os documentos apresentados pelo paciente durante o atendimento presencial.
          Você também pode adicionar documentos não listados clicando em "Adicionar outro".
        </AlertDescription>
      </Alert>

      {/* Documentos Obrigatórios */}
      <Card className="border-red-100">
        <CardContent className="p-5">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-7 h-7 rounded-lg bg-red-50 flex items-center justify-center">
              <AlertCircle className="w-4 h-4 text-red-500" />
            </div>
            <h3 className="font-semibold text-slate-800 text-sm">Documentos Obrigatórios</h3>
            <div className="flex-1 h-px bg-red-100 ml-2" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {DOCUMENTOS_OBRIGATORIOS.map((doc) => {
              const selecionado = documentos.includes(doc.label);
              return (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => toggle(doc.label)}
                  className={`flex items-center gap-2.5 p-2.5 rounded-lg border text-left transition-all ${
                    selecionado
                      ? "bg-blue-50 border-blue-300"
                      : "bg-white border-slate-200 hover:border-blue-200 hover:bg-slate-50"
                  }`}
                >
                  {selecionado ? (
                    <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                  ) : (
                    <Circle className="w-4 h-4 text-slate-300 shrink-0" />
                  )}
                  <div className="min-w-0">
                    <p className={`text-sm font-medium leading-tight ${selecionado ? "text-blue-800" : "text-slate-700"}`}>
                      {doc.label}
                    </p>
                    <p className="text-xs text-slate-400 truncate">{doc.descricao}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Documentos comuns */}
      <Card>
        <CardContent className="p-5">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-7 h-7 rounded-lg bg-blue-50 flex items-center justify-center">
              <FileText className="w-4 h-4 text-blue-600" />
            </div>
            <h3 className="font-semibold text-slate-800 text-sm">Documentos Complementares</h3>
            <div className="flex-1 h-px bg-slate-100 ml-2" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {DOCUMENTOS_COMUNS.map((doc) => {
              const selecionado = documentos.includes(doc.label);
              return (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => toggle(doc.label)}
                  className={`flex items-center gap-2.5 p-2.5 rounded-lg border text-left transition-all ${
                    selecionado
                      ? "bg-blue-50 border-blue-300"
                      : "bg-white border-slate-200 hover:border-blue-200 hover:bg-slate-50"
                  }`}
                >
                  {selecionado ? (
                    <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                  ) : (
                    <Circle className="w-4 h-4 text-slate-300 shrink-0" />
                  )}
                  <div className="min-w-0">
                    <p className={`text-sm font-medium leading-tight ${selecionado ? "text-blue-800" : "text-slate-700"}`}>
                      {doc.label}
                    </p>
                    <p className="text-xs text-slate-400 truncate">{doc.descricao}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Adicionar documento personalizado */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center">
              <Plus className="w-4 h-4 text-slate-600" />
            </div>
            <h3 className="font-semibold text-slate-800">Adicionar Outro Documento</h3>
            <div className="flex-1 h-px bg-slate-100 ml-2" />
          </div>
          <div className="flex gap-2">
            <Input
              placeholder="Nome do documento..."
              value={novoDoc}
              onChange={(e) => setNovoDoc(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && adicionarPersonalizado()}
              className="h-10"
            />
            <Button type="button" variant="outline" onClick={adicionarPersonalizado} className="gap-1 shrink-0">
              <Plus className="w-4 h-4" /> Adicionar
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Observações */}
      <Card>
        <CardContent className="p-5">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-7 h-7 rounded-lg bg-amber-50 flex items-center justify-center">
              <MessageSquare className="w-4 h-4 text-amber-600" />
            </div>
            <h3 className="font-semibold text-slate-800 text-sm">Observações do Atendimento</h3>
            <div className="flex-1 h-px bg-slate-100 ml-2" />
          </div>
          <Textarea
            placeholder="Informe observações relevantes sobre o atendimento (opcional)..."
            value={data.observacoes_atendimento || ""}
            onChange={(e) => onChange({ ...data, observacoes_atendimento: e.target.value })}
            rows={3}
            className="resize-none"
          />
        </CardContent>
      </Card>

      {/* Resumo dos documentos selecionados */}
      {documentos.length > 0 && (
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-slate-800 text-sm">
                Documentos Selecionados ({documentos.length})
              </h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {documentos.map((doc) => (
                <Badge
                  key={doc}
                  variant="secondary"
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-100 text-blue-800 hover:bg-blue-100"
                >
                  <CheckCircle2 className="w-3 h-3" />
                  {doc}
                  <button
                    type="button"
                    onClick={() => remover(doc)}
                    className="ml-1 hover:text-red-600 transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}