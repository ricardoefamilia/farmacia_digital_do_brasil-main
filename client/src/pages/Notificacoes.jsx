import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Bell, CheckCheck, Trash2, Info, CheckCircle,
  AlertTriangle, XCircle, Loader2, Check
} from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { toast } from "sonner";

const tipoConfig = {
  info: { icon: Info, color: "text-blue-600", bg: "bg-blue-100", label: "Informação" },
  success: { icon: CheckCircle, color: "text-green-600", bg: "bg-green-100", label: "Sucesso" },
  warning: { icon: AlertTriangle, color: "text-amber-600", bg: "bg-amber-100", label: "Aviso" },
  error: { icon: XCircle, color: "text-red-600", bg: "bg-red-100", label: "Crítico" },
};

const categoriaLabel = {
  solicitacao: "Solicitação",
  lote: "Lote",
  administracao: "Administração",
  sistema: "Sistema",
};

export default function Notificacoes() {
  const [filtroLida, setFiltroLida] = useState("todas");
  const [filtroTipo, setFiltroTipo] = useState("todos");
  const queryClient = useQueryClient();

  const { data: notificacoes = [], isLoading } = useQuery({
    queryKey: ["notificacoes"],
    queryFn: () => base44.entities.Notificacao.list("-created_date", 200),
  });

  const marcarLidaMutation = useMutation({
    mutationFn: (id) => base44.entities.Notificacao.update(id, { lida: true }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notificacoes"] }),
  });

  const marcarTodasMutation = useMutation({
    mutationFn: async () => {
      const naoLidas = notificacoes.filter(n => !n.lida);
      await Promise.all(naoLidas.map(n => base44.entities.Notificacao.update(n.id, { lida: true })));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notificacoes"] });
      toast.success("Todas notificações marcadas como lidas");
    },
  });

  const excluirMutation = useMutation({
    mutationFn: (id) => base44.entities.Notificacao.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notificacoes"] }),
  });

  const naoLidasCount = notificacoes.filter(n => !n.lida).length;

  const filtradas = notificacoes.filter(n => {
    const matchLida =
      filtroLida === "todas" ||
      (filtroLida === "nao_lidas" && !n.lida) ||
      (filtroLida === "lidas" && n.lida);
    const matchTipo = filtroTipo === "todos" || n.tipo === filtroTipo;
    return matchLida && matchTipo;
  });

  return (
    <div className="min-h-screen bg-slate-50">
      <section className="bg-gradient-to-r from-slate-700 to-slate-800 text-white py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center">
              <Bell className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold">Notificações</h1>
              <p className="text-slate-300 mt-1">
                {naoLidasCount > 0 ? `${naoLidasCount} não lida${naoLidasCount > 1 ? "s" : ""}` : "Tudo em dia"}
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {Object.entries(tipoConfig).map(([key, cfg]) => {
            const Icon = cfg.icon;
            const count = notificacoes.filter(n => n.tipo === key).length;
            return (
              <Card key={key} className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setFiltroTipo(filtroTipo === key ? "todos" : key)}>
                <CardContent className="p-4 flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-lg ${cfg.bg} flex items-center justify-center flex-shrink-0`}>
                    <Icon className={`w-4 h-4 ${cfg.color}`} />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">{cfg.label}</p>
                    <p className="text-xl font-bold text-slate-900">{count}</p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Filters + Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex gap-2">
            <Select value={filtroLida} onValueChange={setFiltroLida}>
              <SelectTrigger className="w-36 bg-white h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todas">Todas</SelectItem>
                <SelectItem value="nao_lidas">Não lidas</SelectItem>
                <SelectItem value="lidas">Lidas</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filtroTipo} onValueChange={setFiltroTipo}>
              <SelectTrigger className="w-36 bg-white h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos os tipos</SelectItem>
                <SelectItem value="info">Informação</SelectItem>
                <SelectItem value="success">Sucesso</SelectItem>
                <SelectItem value="warning">Aviso</SelectItem>
                <SelectItem value="error">Crítico</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {naoLidasCount > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => marcarTodasMutation.mutate()}
              disabled={marcarTodasMutation.isPending}
              className="gap-2"
            >
              {marcarTodasMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <CheckCheck className="w-4 h-4" />
              )}
              Marcar todas como lidas
            </Button>
          )}
        </div>

        {/* List */}
        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-slate-400" />
          </div>
        ) : filtradas.length === 0 ? (
          <Card>
            <CardContent className="p-14 text-center">
              <Bell className="w-14 h-14 text-slate-200 mx-auto mb-4" />
              <p className="text-slate-400 font-medium">Nenhuma notificação encontrada</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {filtradas.map((notif) => {
              const config = tipoConfig[notif.tipo] || tipoConfig.info;
              const Icon = config.icon;
              return (
                <Card
                  key={notif.id}
                  className={`transition-all ${!notif.lida ? "border-l-4 border-l-blue-500" : ""}`}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className={`w-9 h-9 rounded-xl ${config.bg} flex items-center justify-center flex-shrink-0 mt-0.5`}>
                        <Icon className={`w-4 h-4 ${config.color}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <p className={`text-sm font-semibold ${!notif.lida ? "text-slate-900" : "text-slate-500"}`}>
                              {notif.titulo}
                              {!notif.lida && (
                                <span className="ml-2 inline-block w-1.5 h-1.5 bg-blue-500 rounded-full align-middle" />
                              )}
                            </p>
                            <p className="text-sm text-slate-500 mt-0.5 leading-snug">{notif.mensagem}</p>
                            <div className="flex items-center gap-2 mt-1.5">
                              <span className="text-xs text-slate-400">
                                {format(new Date(notif.created_date), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                              </span>
                              {notif.categoria && (
                                <Badge variant="outline" className="text-xs py-0">
                                  {categoriaLabel[notif.categoria] || notif.categoria}
                                </Badge>
                              )}
                            </div>
                          </div>
                          <div className="flex gap-1 flex-shrink-0">
                            {!notif.lida && (
                              <Button
                                variant="ghost"
                                size="icon"
                                className="w-7 h-7 text-slate-400 hover:text-green-600"
                                onClick={() => marcarLidaMutation.mutate(notif.id)}
                                title="Marcar como lida"
                              >
                                <Check className="w-3.5 h-3.5" />
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              size="icon"
                              className="w-7 h-7 text-slate-300 hover:text-red-500"
                              onClick={() => excluirMutation.mutate(notif.id)}
                              title="Excluir"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}