import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "./utils";
import { 
  Pill, 
  FileText, 
  MapPin, 
  HelpCircle,
  Menu,
  Bell,
  LogOut,
  Building2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import NotificationBell from "@/components/notifications/NotificationBell";
import { getGovBrSession, clearGovBrSession, getGovBrProfile } from "@/components/auth/GovBrLogin";

export default function Layout({ children, currentPageName }) {
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [govSession, setGovSession] = React.useState(null);

  const [govProfile, setGovProfile] = React.useState(null);

  React.useEffect(() => {
    const session = getGovBrSession();
    const profile = getGovBrProfile();
    setGovSession(session);
    setGovProfile(profile);
  }, [currentPageName]);

  const handleLogout = () => {
    clearGovBrSession();
    sessionStorage.removeItem("govbr_profile");
    sessionStorage.removeItem("govbr_paciente");
    setGovSession(null);
    window.location.href = createPageUrl("Home");
  };

  const navItems = [
    { name: "Medicamentos", page: "Medicamentos", icon: Pill },
    { name: "Farmácias", page: "Farmacias", icon: MapPin },
    { name: "Ajuda", page: "Ajuda", icon: HelpCircle },
  ];

  const adminItems = [
    { name: "Notificações", page: "Notificacoes", icon: Bell },
    { name: "Gestão Farmácias", page: "GestaoFarmacias", icon: Building2 },
  ];

  const NavLink = ({ item, mobile = false }) => (
    <Link
      to={createPageUrl(item.page)}
      onClick={() => mobile && setMobileOpen(false)}
      className={`flex items-center gap-2 px-4 py-2.5 rounded-lg transition-all duration-200 ${
        currentPageName === item.page
          ? "text-blue-600 bg-blue-50 font-medium"
          : "text-slate-600 hover:text-blue-600 hover:bg-slate-50"
      }`}
    >
      <item.icon className="w-4 h-4" />
      <span>{item.name}</span>
    </Link>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50/30">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 md:h-20">
            {/* Logo */}
            <Link to={createPageUrl("Home")} className="flex items-center gap-3">
              <div className="w-10 h-10 md:w-12 md:h-12 bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
                <Pill className="w-5 h-5 md:w-6 md:h-6 text-white" />
              </div>
              <div className="hidden sm:block">
                <h1 className="text-lg md:text-xl font-bold text-slate-900">
                  Farmácia Digital
                </h1>
                <p className="text-xs text-slate-500">Sistema de Gestão de Medicamentos</p>
              </div>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center gap-1">
              {navItems.map((item) => (
                <NavLink key={item.page} item={item} />
              ))}
              <div className="w-px h-6 bg-slate-200 mx-2" />
              {adminItems.map((item) => (
                <NavLink key={item.page} item={item} />
              ))}

            </nav>

            {/* User session + Notification Bell + Mobile Menu */}
            <div className="flex items-center gap-2">
              {govSession && (
                <div className="hidden md:flex items-center gap-2 bg-blue-50 border border-blue-100 rounded-xl px-3 py-1.5">
                  <div className="w-7 h-7 bg-[#1351B4] rounded-lg flex items-center justify-center">
                    <span className="text-white font-bold text-[10px]">gov</span>
                  </div>
                  <div className="leading-tight">
                    <p className="text-xs font-semibold text-slate-800">
                      CPF: {govSession.cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4")}
                    </p>
                    <p className="text-[10px] text-blue-600">
                      {govProfile === "ceaf" ? "Atendente CEAF" : "Usuário SUS"}
                    </p>
                  </div>
                  <button
                    onClick={handleLogout}
                    title="Sair"
                    className="ml-1 p-1 rounded-md text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              )}
              <NotificationBell />
              <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                <SheetTrigger asChild className="lg:hidden">
                  <Button variant="ghost" size="icon">
                    <Menu className="w-5 h-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-72">
                  <div className="flex flex-col gap-2 mt-8">
                    {govSession && (
                      <div className="mx-2 mb-2 p-3 bg-blue-50 border border-blue-100 rounded-xl">
                        <div className="flex items-center gap-2 mb-1">
                          <div className="w-6 h-6 bg-[#1351B4] rounded flex items-center justify-center">
                            <span className="text-white font-bold text-[9px]">gov</span>
                          </div>
                          <span className="text-xs font-semibold text-[#1351B4]">Logado via gov.br</span>
                        </div>
                        <p className="text-xs text-slate-700 font-medium">
                          CPF: {govSession.cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4")}
                        </p>
                        <button
                          onClick={() => { handleLogout(); setMobileOpen(false); }}
                          className="mt-2 flex items-center gap-1.5 text-xs text-red-500 hover:text-red-700"
                        >
                          <LogOut className="w-3.5 h-3.5" /> Sair da conta
                        </button>
                      </div>
                    )}
                    {navItems.map((item) => (
                      <NavLink key={item.page} item={item} mobile />
                    ))}
                    <div className="border-t border-slate-100 my-4" />
                    <div className="px-4 py-2 text-xs font-semibold text-slate-400 uppercase">Área Administrativa</div>
                    {adminItems.map((item) => (
                      <NavLink key={item.page} item={item} mobile />
                    ))}
                    <NavLink item={{ name: "Administração", page: "Administracao", icon: MapPin }} mobile />
                    <div className="border-t border-slate-100 my-4" />
                    <Link
                      to={createPageUrl("NovaSolicitacao")}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors"
                    >
                      <FileText className="w-4 h-4" />
                      Nova Solicitação
                    </Link>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-white mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="md:col-span-2">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
                  <Pill className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl font-bold">Farmácia Digital</span>
              </div>
              <p className="text-slate-400 text-sm max-w-md">
                Sistema digital para solicitação e acompanhamento de medicamentos 
                fornecidos gratuitamente pelo programa de assistência farmacêutica.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Links Rápidos</h4>
              <ul className="space-y-2">
                {navItems.slice(0, 4).map((item) => (
                  <li key={item.page}>
                    <Link
                      to={createPageUrl(item.page)}
                      className="text-slate-400 hover:text-white transition-colors text-sm"
                    >
                      {item.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Solicitações</h4>
              <ul className="space-y-2">
                <li>
                  <Link
                    to={createPageUrl("NovaSolicitacao")}
                    className="text-slate-400 hover:text-white transition-colors text-sm"
                  >
                    Nova Solicitação
                  </Link>
                </li>
                <li>
                  <Link
                    to={createPageUrl("Renovacao")}
                    className="text-slate-400 hover:text-white transition-colors text-sm"
                  >
                    Renovação
                  </Link>
                </li>
                <li>
                  <Link
                    to={createPageUrl("Adequacao")}
                    className="text-slate-400 hover:text-white transition-colors text-sm"
                  >
                    Adequação
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-slate-800 mt-8 pt-8 text-center text-slate-500 text-sm">
            <p>© {new Date().getFullYear()} Farmácia Digital. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}