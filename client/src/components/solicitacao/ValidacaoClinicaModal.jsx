import React from "react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { AlertTriangle, XCircle, Info, Edit2, FileX, ArrowRight } from "lucide-react";

/**
 * Regras de validação clínica por medicamento (primeiros 4 da lista).
 *
 * Retorna array de { medicamento, tipo: "bloqueante"|"aviso", mensagem }
 */
export function validarMedicamentos(medicamentos, dataNascimento, profile) {
  const criticas = [];
  const isCeaf = profile === "ceaf";

  // Calcula idade em anos a partir da data de nascimento
  const calcIdade = (dob) => {
    if (!dob) return null;
    const nascimento = new Date(dob);
    const hoje = new Date();
    let idade = hoje.getFullYear() - nascimento.getFullYear();
    const m = hoje.getMonth() - nascimento.getMonth();
    if (m < 0 || (m === 0 && hoje.getDate() < nascimento.getDate())) idade--;
    return idade;
  };

  const maxMes = (med) => {
    const qtds = [1, 2, 3, 4, 5, 6].map((i) => {
      const v = med.quantidades?.[`mes${i}`];
      return v !== undefined && v !== "" ? Number(v) : 0;
    });
    return Math.max(...qtds);
  };

  const idade = calcIdade(dataNascimento);

  for (const med of medicamentos) {
    const nome = (med.nome || "").trim();

    // Bevacizumabe: bloqueante se idade < 2 anos
    if (nome === "Bevacizumabe") {
      if (idade !== null && idade < 2) {
        criticas.push({
          medicamento: nome,
          tipo: "bloqueante",
          mensagem: `Paciente com ${idade} ano(s). O uso de Bevacizumabe é contraindicado para pacientes com menos de 2 anos de idade.`,
        });
      }
    }

    // Bortezomibe: bloqueante (apenas CEAF) se qualquer mês > 1
    if (nome === "Bortezomibe" && isCeaf) {
      if (maxMes(med) > 1) {
        criticas.push({
          medicamento: nome,
          tipo: "bloqueante",
          mensagem: `Quantidade solicitada excede o máximo permitido de 1 unidade/mês conforme diretriz clínica. A solicitação de Bortezomibe não poderá ser avaliada.`,
        });
      }
    }

    // Cetuximabe: aviso (apenas CEAF) se qualquer mês > 0 (quantidade poderá ser reduzida)
    if (nome === "Cetuximabe" && isCeaf) {
      if (maxMes(med) > 0) {
        criticas.push({
          medicamento: nome,
          tipo: "aviso",
          mensagem: `A quantidade solicitada de Cetuximabe poderá ser reduzida durante a avaliação, conforme os limites da diretriz clínica.`,
        });
      }
    }
  }

  return criticas;
}

/**
 * Modal exibido quando há críticas clínicas ao clicar em Continuar na aba Receita Médica.
 *
 * Props:
 * - criticas: array retornado por validarMedicamentos()
 * - onEditar: usuário quer voltar e editar
 * - onSalvarNegado: salvar com recibo de negativa (apenas quando TODOS são bloqueantes)
 * - onProsseguir: prosseguir mesmo com avisos (quando há pelo menos 1 aviso sem bloqueante total)
 */
export default function ValidacaoClinicaModal({ criticas, onEditar, onSalvarNegado, onProsseguir }) {
  if (!criticas || criticas.length === 0) return null;

  const temBloqueante = criticas.some((c) => c.tipo === "bloqueante");
  const apenasAvisos = criticas.every((c) => c.tipo === "aviso");
  // "bloqueante total" = todos os medicamentos com crítica são bloqueantes e não há nenhum sem crítica
  // Simplificação: se há bloqueante → mostrar opção de salvar negado; se também há avisos, mostrar prosseguir
  const podeProsseguir = criticas.some((c) => c.tipo === "aviso");

  return (
    <Dialog open onOpenChange={() => {}}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-red-700">
            <AlertTriangle className="w-5 h-5" />
            Verificação de Diretrizes Clínicas
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
          {criticas.map((c, i) => (
            <div
              key={i}
              className={`flex items-start gap-3 rounded-lg p-3 border ${
                c.tipo === "bloqueante"
                  ? "bg-red-50 border-red-200"
                  : "bg-amber-50 border-amber-200"
              }`}
            >
              {c.tipo === "bloqueante" ? (
                <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              ) : (
                <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              )}
              <div>
                <p className={`text-xs font-bold uppercase mb-0.5 ${c.tipo === "bloqueante" ? "text-red-700" : "text-amber-700"}`}>
                  {c.tipo === "bloqueante" ? "Crítica — não permitido" : "Aviso — atenção"}
                </p>
                <p className="text-sm text-slate-700">
                  <span className="font-semibold">{c.medicamento}:</span> {c.mensagem}
                </p>
              </div>
            </div>
          ))}
        </div>

        <p className="text-xs text-slate-500 mt-1">
          {temBloqueante
            ? "Itens com crítica bloqueante serão marcados como indeferidos e não poderão ser avaliados."
            : "Você pode prosseguir, mas os itens com aviso poderão ter quantidade reduzida na avaliação."}
        </p>

        <DialogFooter className="flex-col sm:flex-row gap-2 mt-2">
          <Button variant="outline" onClick={onEditar} className="gap-2 flex-1">
            <Edit2 className="w-4 h-4" /> Editar solicitação
          </Button>
          {temBloqueante && (
            <Button
              variant="outline"
              onClick={onSalvarNegado}
              className="gap-2 flex-1 border-red-300 text-red-700 hover:bg-red-50"
            >
              <FileX className="w-4 h-4" /> Salvar com recibo de negativa
            </Button>
          )}
          {(apenasAvisos || (temBloqueante && podeProsseguir)) && (
            <Button onClick={onProsseguir} className="gap-2 flex-1 bg-blue-600 hover:bg-blue-700">
              Prosseguir mesmo assim <ArrowRight className="w-4 h-4" />
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}