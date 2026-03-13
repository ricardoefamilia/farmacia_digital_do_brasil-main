import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Search,
  MapPin,
  Phone,
  Clock,
  CheckCircle,
  XCircle,
  Loader2,
  Building2,
  Mail,
  Calendar,
  Hash,
  Users,
} from "lucide-react";

export default function Farmacias() {
  const [search, setSearch] = useState("");

  const { data: farmacias = [], isLoading } = useQuery({
    queryKey: ["farmacias-publico"],
    queryFn: () => base44.entities.Farmacia.filter({ ativa: true }, "municipio"),
  });

  const filtered = farmacias.filter((f) => {
    const q = search.toLowerCase();
    return (
      f.nome?.toLowerCase().includes(q) ||
      f.municipio?.toLowerCase().includes(q) ||
      f.municipios_atendidos?.some((m) => m.toLowerCase().includes(q))
    );
  });

  return (
    <div className="min-h-screen">
      <section className="bg-gradient-to-r from-blue-600 to-blue-700 text-white py-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-2xl md:text-3xl font-bold">Farmácias CEAF</h1>
          <p className="text-blue-100 mt-2 max-w-xl">
            Consulte os estabelecimentos dispensadores e os municípios que cada um atende.
            Nem todos os municípios possuem farmácia própria — verifique o local de atendimento antes de se deslocar.
          </p>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="relative mb-8">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <Input
            placeholder="Buscar por nome da farmácia, município sede ou município atendido..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 h-12 shadow-sm"
          />
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-24">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-24">
            <Building2 className="w-14 h-14 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-slate-700">Nenhuma farmácia encontrada</h3>
            <p className="text-slate-500 text-sm mt-1">Tente outro município ou nome</p>
          </div>
        ) : (
          <div className="space-y-6">
            {filtered.map((farm) => (
              <Card key={farm.id} className="shadow-md border-0 hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex flex-col md:flex-row md:items-start gap-6">
                    <div className="flex items-start gap-4 flex-1">
                      <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20 flex-shrink-0">
                        <Building2 className="w-7 h-7 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <h3 className="text-lg font-bold text-slate-900">{farm.nome}</h3>
                          {farm.ativa !== false ? (
                            <Badge className="bg-green-100 text-green-700 border-green-200 text-xs">
                              <CheckCircle className="w-3 h-3 mr-1" /> Ativa
                            </Badge>
                          ) : (
                            <Badge className="bg-red-100 text-red-700 border-red-200 text-xs">
                              <XCircle className="w-3 h-3 mr-1" /> Inativa
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm font-medium text-blue-600">
                          {farm.municipio}{farm.uf ? `/${farm.uf}` : ""}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-[2]">
                      {farm.cnes && <InfoRow icon={Hash} label="CNES" value={farm.cnes} />}
                      {farm.endereco && <InfoRow icon={MapPin} label="Endereço" value={farm.endereco} />}
                      {farm.telefone && <InfoRow icon={Phone} label="Telefone" value={farm.telefone} />}
                      {farm.email && <InfoRow icon={Mail} label="E-mail" value={farm.email} />}
                      {farm.dias_atendimento && <InfoRow icon={Calendar} label="Dias" value={farm.dias_atendimento} />}
                      {farm.horario_atendimento && <InfoRow icon={Clock} label="Horário" value={farm.horario_atendimento} />}
                    </div>
                  </div>

                  {farm.municipios_atendidos?.length > 0 && (
                    <div className="mt-5 pt-4 border-t border-slate-100">
                      <div className="flex items-center gap-2 mb-2">
                        <Users className="w-4 h-4 text-slate-400" />
                        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                          Municípios Atendidos
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {farm.municipios_atendidos.map((m) => (
                          <Badge key={m} variant="secondary" className="text-xs bg-blue-50 text-blue-700 border-blue-100">
                            {m}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {farm.observacoes && (
                    <p className="mt-3 text-xs text-slate-500 italic">{farm.observacoes}</p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-2">
      <Icon className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
      <div>
        <p className="text-xs text-slate-400">{label}</p>
        <p className="text-sm text-slate-700">{value}</p>
      </div>
    </div>
  );
}