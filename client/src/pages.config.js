/**
 * pages.config.js - Page routing configuration
 * 
 * This file is AUTO-GENERATED. Do not add imports or modify PAGES manually.
 * Pages are auto-registered when you create files in the ./pages/ folder.
 * 
 * THE ONLY EDITABLE VALUE: mainPage
 * This controls which page is the landing page (shown when users visit the app).
 * 
 * Example file structure:
 * 
 *   import HomePage from './pages/HomePage';
 *   import Dashboard from './pages/Dashboard';
 *   import Settings from './pages/Settings';
 *   
 *   export const PAGES = {
 *       "HomePage": HomePage,
 *       "Dashboard": Dashboard,
 *       "Settings": Settings,
 *   }
 *   
 *   export const pagesConfig = {
 *       mainPage: "HomePage",
 *       Pages: PAGES,
 *   };
 * 
 * Example with Layout (wraps all pages):
 *
 *   import Home from './pages/Home';
 *   import Settings from './pages/Settings';
 *   import __Layout from './Layout.jsx';
 *
 *   export const PAGES = {
 *       "Home": Home,
 *       "Settings": Settings,
 *   }
 *
 *   export const pagesConfig = {
 *       mainPage: "Home",
 *       Pages: PAGES,
 *       Layout: __Layout,
 *   };
 *
 * To change the main page from HomePage to Dashboard, use find_replace:
 *   Old: mainPage: "HomePage",
 *   New: mainPage: "Dashboard",
 *
 * The mainPage value must match a key in the PAGES object exactly.
 */
import Acompanhar from './pages/Acompanhar';
import Adequacao from './pages/Adequacao';
import Administracao from './pages/Administracao';
import Ajuda from './pages/Ajuda';
import ApiDocs from './pages/ApiDocs';
import Avaliacao from './pages/Avaliacao';
import Confirmacao from './pages/Confirmacao';
import ControleLotes from './pages/ControleLotes';
import Farmacias from './pages/Farmacias';
import GestaoFarmacias from './pages/GestaoFarmacias';
import Home from './pages/Home';
import Manipulacao from './pages/Manipulacao';
import Medicamentos from './pages/Medicamentos';
import Notificacoes from './pages/Notificacoes';
import NovaSolicitacao from './pages/NovaSolicitacao';
import ProgramacaoAdministracao from './pages/ProgramacaoAdministracao';
import ProgramacaoManipulacao from './pages/ProgramacaoManipulacao';
import Renovacao from './pages/Renovacao';
import __Layout from './Layout.jsx';


export const PAGES = {
    "Acompanhar": Acompanhar,
    "Adequacao": Adequacao,
    "Administracao": Administracao,
    "Ajuda": Ajuda,
    "ApiDocs": ApiDocs,
    "Avaliacao": Avaliacao,
    "Confirmacao": Confirmacao,
    "ControleLotes": ControleLotes,
    "Farmacias": Farmacias,
    "GestaoFarmacias": GestaoFarmacias,
    "Home": Home,
    "Manipulacao": Manipulacao,
    "Medicamentos": Medicamentos,
    "Notificacoes": Notificacoes,
    "NovaSolicitacao": NovaSolicitacao,
    "ProgramacaoAdministracao": ProgramacaoAdministracao,
    "ProgramacaoManipulacao": ProgramacaoManipulacao,
    "Renovacao": Renovacao,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: __Layout,
};