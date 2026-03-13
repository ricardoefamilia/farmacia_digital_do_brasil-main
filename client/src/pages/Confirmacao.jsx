import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion } from "framer-motion";
import { CheckCircle, FileText, Search, Home, Copy, ClipboardCheck, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { getGovBrProfile, getGovBrSession } from "@/components/auth/GovBrLogin";
import AvaliacaoModal from "@/components/avaliacao/AvaliacaoModal";
import { imprimirReciboCeaf } from "@/components/confirmacao/ReciboCeaf";

export default function Confirmacao() {
  const urlParams = new URLSearchParams(window.location.search);
  const protocolo = urlParams.get("protocolo");
  const profile = getGovBrProfile();
  const govSession = getGovBrSession();
  const isCeaf = profile === "ceaf";

  const [solicitacao, setSolicitacao] = useState(null);
  const [farmacia, setFarmacia] = useState(null);
  const [showAvaliar, setShowAvaliar] = useState(false);

  useEffect(() => {
    if (protocolo) {
      base44.entities.Solicitacao.filter({ protocolo }).then((results) => {
        if (results?.length > 0) {
          const sol = results[0];
          setSolicitacao(sol);
          if (sol.unidade_dispensacao_id) {
            base44.entities.Farmacia.filter({ id: sol.unidade_dispensacao_id }).then((farrs) => {
              if (farrs?.length > 0) setFarmacia(farrs[0]);
            }).catch(() => {});
          }
        }
      });
    }
  }, [protocolo]);

  const copyProtocolo = () => {
    navigator.clipboard.writeText(protocolo);
    toast.success("Protocolo copiado!");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="max-w-lg w-full"
      >
        <Card className="border-0 shadow-2xl overflow-hidden">
          <div className="bg-gradient-to-r from-green-500 to-green-600 p-8 text-center text-white">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-4"
            >
              <CheckCircle className="w-10 h-10 text-green-600" />
            </motion.div>
            <h1 className="text-2xl font-bold">Solicitação Enviada!</h1>
            <p className="text-green-100 mt-2">
              Sua solicitação foi recebida com sucesso
            </p>
          </div>

          <CardContent className="p-8 text-center">
            <div className="bg-slate-50 rounded-xl p-6 mb-6">
              <p className="text-sm text-slate-500 mb-2">Número do Protocolo</p>
              <div className="flex items-center justify-center gap-3">
                <p className="text-2xl font-bold text-slate-900 font-mono">
                  {protocolo}
                </p>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={copyProtocolo}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <Copy className="w-5 h-5" />
                </Button>
              </div>
            </div>

            <p className="text-slate-600 text-sm mb-6">
              Guarde este número para acompanhar o status da sua solicitação.
              Você também receberá atualizações por email e WhatsApp.
            </p>

            <div className="space-y-3">
              {/* Botões exclusivos para atendente CEAF */}
              {isCeaf && (
                <>
                  <Button
                    className="w-full gap-2 bg-purple-600 hover:bg-purple-700"
                    onClick={() => setShowAvaliar(true)}
                    disabled={!solicitacao}
                  >
                    <ClipboardCheck className="w-4 h-4" />
                    Avaliar Solicitação
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full gap-2 border-blue-300 text-blue-700 hover:bg-blue-50"
                    onClick={() => solicitacao && imprimirReciboCeaf({ solicitacao, govSession, farmacia })}
                    disabled={!solicitacao}
                  >
                    <Printer className="w-4 h-4" />
                    Imprimir Recibo
                  </Button>
                </>
              )}

              <Link to={createPageUrl("Acompanhar")} className="block">
                <Button className="w-full gap-2 bg-blue-600 hover:bg-blue-700">
                  <Search className="w-4 h-4" />
                  Acompanhar Solicitação
                </Button>
              </Link>
              <Link to={createPageUrl("Home")} className="block">
                <Button variant="outline" className="w-full gap-2">
                  <Home className="w-4 h-4" />
                  Voltar ao Início
                </Button>
              </Link>
            </div>

            <div className="mt-8 pt-6 border-t">
              <h3 className="font-semibold text-slate-800 mb-4">Próximos Passos</h3>
              <div className="space-y-3 text-left">
                {[
                  "Sua solicitação será analisada pela equipe técnica",
                  "Você receberá notificações sobre o status da análise",
                  "Após aprovação, retire seu medicamento na farmácia selecionada",
                ].map((text, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-xs font-bold text-blue-600">{i + 1}</span>
                    </div>
                    <p className="text-sm text-slate-600">{text}</p>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Modal de Avaliação */}
      {showAvaliar && solicitacao && (
        <AvaliacaoModal
          solicitacao={solicitacao}
          govSession={govSession}
          onClose={() => setShowAvaliar(false)}
          onSuccess={() => setShowAvaliar(false)}
        />
      )}
    </div>
  );
}