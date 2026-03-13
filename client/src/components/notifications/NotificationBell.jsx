import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Bell, CheckCheck, ExternalLink, Info, CheckCircle, AlertTriangle, XCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

const tipoConfig = {
  info: { icon: Info, dot: "bg-blue-500", bg: "bg-blue-50" },
  success: { icon: CheckCircle, dot: "bg-green-500", bg: "bg-green-50" },
  warning: { icon: AlertTriangle, dot: "bg-amber-500", bg: "bg-amber-50" },
  error: { icon: XCircle, dot: "bg-red-500", bg: "bg-red-50" },
};

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();

  const { data: notificacoes = [] } = useQuery({
    queryKey: ["notificacoes"],
    queryFn: () => base44.entities.Notificacao.list("-created_date", 50),
    refetchInterval: 30000,
  });

  const naoLidas = notificacoes.filter(n => !n.lida);

  const marcarLidaMutation = useMutation({
    mutationFn: (id) => base44.entities.Notificacao.update(id, { lida: true }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notificacoes"] }),
  });

  const marcarTodasMutation = useMutation({
    mutationFn: async () => {
      await Promise.all(naoLidas.map(n => base44.entities.Notificacao.update(n.id, { lida: true })));
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notificacoes"] }),
  });

  const recentes = notificacoes.slice(0, 8);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="w-5 h-5" />
          {naoLidas.length > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold leading-none">
              {naoLidas.length > 9 ? "9+" : naoLidas.length}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0" align="end">
        <div className="flex items-center justify-between px-4 py-3 border-b bg-slate-50">
          <h3 className="font-semibold text-slate-900 text-sm">Notificações</h3>
          {naoLidas.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="text-xs text-blue-600 hover:text-blue-700 h-auto p-1 gap-1"
              onClick={() => marcarTodasMutation.mutate()}
            >
              <CheckCheck className="w-3 h-3" />
              Marcar lidas
            </Button>
          )}
        </div>

        <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
          {recentes.length === 0 ? (
            <div className="p-8 text-center">
              <Bell className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-sm text-slate-400">Nenhuma notificação</p>
            </div>
          ) : (
            recentes.map((notif) => {
              const config = tipoConfig[notif.tipo] || tipoConfig.info;
              return (
                <div
                  key={notif.id}
                  className={`px-4 py-3 cursor-pointer hover:bg-slate-50 transition-colors ${!notif.lida ? "bg-blue-50/40" : ""}`}
                  onClick={() => !notif.lida && marcarLidaMutation.mutate(notif.id)}
                >
                  <div className="flex items-start gap-2.5">
                    <span className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${!notif.lida ? config.dot : "bg-slate-200"}`} />
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-medium leading-tight ${!notif.lida ? "text-slate-900" : "text-slate-500"}`}>
                        {notif.titulo}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5 line-clamp-2">{notif.mensagem}</p>
                      <p className="text-xs text-slate-300 mt-1">
                        {format(new Date(notif.created_date), "dd/MM HH:mm", { locale: ptBR })}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="p-2 border-t bg-slate-50">
          <Link to={createPageUrl("Notificacoes")} onClick={() => setOpen(false)}>
            <Button variant="ghost" className="w-full text-sm text-blue-600 hover:text-blue-700 gap-2">
              <ExternalLink className="w-3.5 h-3.5" />
              Ver todas as notificações
            </Button>
          </Link>
        </div>
      </PopoverContent>
    </Popover>
  );
}