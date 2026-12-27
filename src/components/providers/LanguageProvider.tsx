"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Language = "en" | "ro" | "da";
const LanguageContext = createContext<{ language: Language; setLanguage: (value: Language) => void }>({
  language: "en",
  setLanguage: () => undefined,
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>("en");
  useEffect(() => {
    const saved = window.localStorage.getItem("portfolio-language");
    if (saved === "ro" || saved === "da" || saved === "en") {
      setLanguage(saved);
      document.documentElement.lang = saved;
    }
  }, []);
  const chooseLanguage = (value: Language) => {
    setLanguage(value);
    window.localStorage.setItem("portfolio-language", value);
    document.documentElement.lang = value;
  };
  return <LanguageContext.Provider value={{ language, setLanguage: chooseLanguage }}>{children}</LanguageContext.Provider>;
}

export function useLanguage() { return useContext(LanguageContext); }

const translations: Record<Exclude<Language, "en">, Record<string, string>> = {
  ro: {
    "SOFTWARE ENGINEERING · NETWORKING · DISTRIBUTED INFRASTRUCTURE": "INGINERIE SOFTWARE · REȚELE · INFRASTRUCTURĂ DISTRIBUITĂ",
    "Year 3 Computer Science undergraduate at Titu Maiorescu University focused on software engineering, machine learning, bioinformatics and full-stack development.": "Student în anul III la Informatică la Universitatea Titu Maiorescu, cu interes pentru inginerie software, învățare automată, bioinformatică și dezvoltare full-stack.",
    "Systems & Infrastructure": "Sisteme și infrastructură", "PROFILE // BACKGROUND": "PROFIL // STUDII", "SELECTED SYSTEMS": "SISTEME SELECTATE", "Selected Engineering Projects": "Proiecte de inginerie selectate", "SKILLS CONSTELLATION": "CONSTELAȚIA COMPETENȚELOR", "Technical Skills Constellation": "Constelația competențelor tehnice", "CERTIFICATIONS": "CERTIFICĂRI", "GET IN TOUCH": "CONTACT", "Open to internships & research.": "Disponibil pentru stagii și cercetare.",
    "Inspect Work": "Vezi proiectele", "Next: ": "Urmează: ", "Open to internships and research": "Disponibil pentru stagii și cercetare", "INSTITUTION": "INSTITUȚIE", "DEGREE STATUS": "STATUTUL STUDIILOR", "PRIMARY FOCUS": "DOMENII PRINCIPALE", "NEXT & AVAILABILITY": "URMĂTORUL PAS ȘI DISPONIBILITATE", "Software Engineering": "Inginerie software", "Networking": "Rețele", "Distributed Infrastructure": "Infrastructură distribuită", "Machine Learning": "Învățare automată", "Bioinformatics": "Bioinformatică", "Full-stack Development": "Dezvoltare full-stack", "Move pointer to perturb topology": "Mișcă cursorul pentru a modifica structura", "Hover or tap to flip": "Treci cu cursorul sau atinge pentru a întoarce", "VERIFIED ENTRY": "CREDENȚIAL VERIFICAT", "Technologies used": "Tehnologii utilizate", "Repository link pending": "Linkul depozitului urmează", "ILLUSTRATION ONLY · NOT REAL RESULTS": "DOAR ILUSTRAȚIE · NU SUNT REZULTATE REALE", "PROJECT": "PROIECT", "Asynchronous training and inference across mixed hardware.": "Antrenare și inferență asincronă pe hardware mixt.", "Pretrained from scratch on 25B tokens with mixed precision on one M4 Max Mac Studio.": "Preantrenat de la zero pe 25 de miliarde de tokenuri, cu precizie mixtă, pe un Mac Studio M4 Max.", "Formally verified infrastructure-as-code.": "Infrastructură ca cod verificată formal.", "Isolated, fault-tolerant, durable agent execution.": "Execuție izolată, rezistentă la erori și durabilă pentru agenți.",
    "Languages": "LIMBAJE", "ML": "ÎNVĂȚARE AUTOMATĂ", "Data": "DATE", "Frontend and Design": "INTERFAȚĂ ȘI DESIGN", "Backend": "BACKEND", "Infra and MLOps": "INFRA ȘI MLOPS", "All": "TOATE", "RESET": "RESETARE", "DRAG ANY NODE · ARROW KEYS MOVE FOCUSED NODE GROUPED BY CATEGORY": "TRAGE ORICE NOD · FOLOSEȘTE SĂGEȚILE PENTRU A-L MUTA · GRUPATE PE CATEGORII", "COPY": "COPIAZĂ", "Copied": "Copiat", "Back to top ↑": "Înapoi sus ↑", "SKIP TO CONTENT": "SARI LA CONȚINUT", "Menu": "Meniu", "Close": "Închide", "About Kevin Vasilescu": "Despre Kevin Vasilescu", "Contact Kevin Vasilescu": "Contactează-l pe Kevin Vasilescu", "Certifications": "Certificări", "LinkedIn": "LinkedIn", "GitHub": "GitHub", "Email": "E-mail", "External": "EXTERN", "Direct mail": "E-MAIL DIRECT",
    "Frontend and design": "INTERFAȚĂ ȘI DESIGN", "Drag any node · Arrow keys move focused node": "Trage orice nod · Mută-l cu săgețile", "Grouped by category": "Grupate pe categorii", "Primary navigation": "Navigare principală", "Choose language": "Alege limba", "Close navigation menu": "Închide meniul", "Open navigation menu": "Deschide meniul", "Year 3 B.Sc. Computer Science": "Anul III, licență în Informatică",
  },
  da: {
    "SOFTWARE ENGINEERING · NETWORKING · DISTRIBUTED INFRASTRUCTURE": "SOFTWAREUDVIKLING · NETVÆRK · DISTRIBUERET INFRASTRUKTUR",
    "Year 3 Computer Science undergraduate at Titu Maiorescu University focused on software engineering, machine learning, bioinformatics and full-stack development.": "3. års datalogistuderende ved Titu Maiorescu Universitet med fokus på softwareudvikling, maskinlæring, bioinformatik og full-stack-udvikling.",
    "Systems & Infrastructure": "Systemer og infrastruktur", "PROFILE // BACKGROUND": "PROFIL // BAGGRUND", "SELECTED SYSTEMS": "UDVALGTE SYSTEMER", "Selected Engineering Projects": "Udvalgte ingeniørprojekter", "SKILLS CONSTELLATION": "KOMPETENCEKONSTELLATION", "Technical Skills Constellation": "Teknisk kompetencekonstellation", "CERTIFICATIONS": "CERTIFICERINGER", "GET IN TOUCH": "KONTAKT", "Open to internships & research.": "Åben for praktikophold og forskning.",
    "Inspect Work": "Se projekter", "Next: ": "Næste: ", "Open to internships and research": "Åben for praktikophold og forskning", "INSTITUTION": "INSTITUTION", "DEGREE STATUS": "UDDANNELSESSTATUS", "PRIMARY FOCUS": "PRIMÆRT FOKUS", "NEXT & AVAILABILITY": "NÆSTE SKRIDT OG TILGÆNGELIGHED", "Software Engineering": "Softwareudvikling", "Networking": "Netværk", "Distributed Infrastructure": "Distribueret infrastruktur", "Machine Learning": "Maskinlæring", "Bioinformatics": "Bioinformatik", "Full-stack Development": "Full-stack-udvikling", "Move pointer to perturb topology": "Flyt markøren for at påvirke strukturen", "Hover or tap to flip": "Hold markøren over eller tryk for at vende", "VERIFIED ENTRY": "VERIFICERET POST", "Technologies used": "Anvendte teknologier", "Repository link pending": "Link til kodearkiv følger", "ILLUSTRATION ONLY · NOT REAL RESULTS": "KUN ILLUSTRATION · IKKE RIGTIGE RESULTATER", "PROJECT": "PROJEKT", "Asynchronous training and inference across mixed hardware.": "Asynkron træning og inferens på blandet hardware.", "Pretrained from scratch on 25B tokens with mixed precision on one M4 Max Mac Studio.": "Fortrænet fra bunden på 25 mia. tokens med blandet præcision på én M4 Max Mac Studio.", "Formally verified infrastructure-as-code.": "Formelt verificeret infrastruktur som kode.", "Isolated, fault-tolerant, durable agent execution.": "Isoleret, fejltolerant og holdbar agentafvikling.",
    "Languages": "SPROG", "ML": "MASKINLÆRING", "Data": "DATA", "Frontend and Design": "FRONTEND OG DESIGN", "Backend": "BACKEND", "Infra and MLOps": "INFRA OG MLOPS", "All": "ALLE", "RESET": "NULSTIL", "DRAG ANY NODE · ARROW KEYS MOVE FOCUSED NODE GROUPED BY CATEGORY": "TRÆK EN NODE · FLYT DEN MED PILTASTERNE · GRUPPERET EFTER KATEGORI", "COPY": "KOPIÉR", "Copied": "Kopieret", "Back to top ↑": "Til toppen ↑", "SKIP TO CONTENT": "GÅ TIL INDHOLD", "Menu": "Menu", "Close": "Luk", "About Kevin Vasilescu": "Om Kevin Vasilescu", "Contact Kevin Vasilescu": "Kontakt Kevin Vasilescu", "Certifications": "Certificeringer", "LinkedIn": "LinkedIn", "GitHub": "GitHub", "Email": "E-mail", "External": "EKSTERN", "Direct mail": "DIREKTE E-MAIL",
    "Frontend and design": "FRONTEND OG DESIGN", "Drag any node · Arrow keys move focused node": "Træk en node · Flyt den med piletasterne", "Grouped by category": "Grupperet efter kategori", "Primary navigation": "Primær navigation", "Choose language": "Vælg sprog", "Close navigation menu": "Luk navigationsmenu", "Open navigation menu": "Åbn navigationsmenu", "Year 3 B.Sc. Computer Science": "3. års bachelor i datalogi",
  },
};

const extraTranslations: Record<Exclude<Language, "en">, Record<string, string>> = {
  ro: {
    "About": "Despre", "Projects": "Proiecte", "Skills": "Competențe", "Certs": "Certificate", "Contact": "Contact",
    "Skills Constellation": "Constelația competențelor",
    "Certifications": "Certificări",
    "Get In Touch": "Ia legătura",
    "Async RL Framework": "Cadru Async RL", "1B Dense LLM": "LLM dens de 1 miliard", "Agent Sandboxing & Scale-to-Zero": "Izolarea agenților și scalare la zero",
    "Python Developer Associate": "Dezvoltator Python asociat", "AI Engineer for Developers Associate": "Inginer AI pentru dezvoltatori asociat", "Data Scientist Associate": "Data Scientist asociat", "Adobe Graphic Designer": "Designer grafic Adobe",
    "CAPABILITIES // TOOLING MATRIX": "COMPETENȚE // INSTRUMENTE", "CREDENTIALS // VERIFIED": "CERTIFICATE // VERIFICATE", "CONNECT // CHANNELS": "CONTACT // CANALE", "SYSTEMS // ARCHITECTURE & ML": "SISTEME // ARHITECTURĂ ȘI ML",
    "ASSOCIATE CREDENTIAL · 2026": "CERTIFICAT DE ASOCIAT · 2026", "DESIGN CREDENTIAL · 2025": "CERTIFICAT DE DESIGN · 2025", "PORTFOLIO NODE": "PORTOFOLIU",
    "EXTERNAL ↗": "EXTERN ↗",
    "DIRECT MAIL": "DIRECT",
    "ALL": "TOATE",
    "Issuer: DataCamp": "Emitent: DataCamp", "Issuer: Adobe": "Emitent: Adobe", "Year: 2026": "An: 2026", "Year: 2025": "An: 2025",
    "Scope: Python software engineering, modular packages, testing, and data structures.": "Domeniu: inginerie software Python, pachete modulare, testare și structuri de date.",
    "Scope: LLM application workflows, model integration, prompting, and evaluation pipelines.": "Domeniu: aplicații LLM, integrarea modelelor, prompting și evaluare.",
    "Scope: Statistical analysis, SQL querying, exploratory modeling, and supervised ML.": "Domeniu: analiză statistică, SQL, modelare exploratorie și ML supervizat.",
    "Scope: Visual systems, layout typography, vector production, and composition.": "Domeniu: sisteme vizuale, tipografie și machetare, grafică vectorială și compoziție.",
    "Conceptual decoupled rollout agents, trajectory queue, and mixed-hardware workers.": "Ilustrare conceptuală a agenților de generare, cozii de traiectorii și lucrătorilor pe hardware mixt.", "Conceptual training loss curve illustration — not actual run telemetry.": "Ilustrare conceptuală a curbei pierderii — nu reprezintă telemetrie reală.", "Conceptual deductive proof tree from precondition axioms to verified root state.": "Arbore deductiv conceptual de la axiome la starea verificată.", "Conceptual burst isolation, state checkpointing, and scale-down to zero idle containers.": "Ilustrare conceptuală a izolării, salvării stării și reducerii containerelor inactive la zero.",
    "Primary navigation": "Navigare principală", "Choose language": "Alege limba", "Close navigation menu": "Închide meniul", "Open navigation menu": "Deschide meniul", "Frontend and design": "INTERFAȚĂ ȘI DESIGN", "Drag any node · Arrow keys move focused node": "Trage orice nod · Mută-l cu săgețile", "Grouped by category": "Grupate pe categorii",
  },
  da: {
    "About": "Om", "Projects": "Projekter", "Skills": "Kompetencer", "Certs": "Certifikater", "Contact": "Kontakt",
    "Skills Constellation": "Kompetencekonstellation",
    "Certifications": "Certificeringer",
    "Get In Touch": "Kontakt",
    "Async RL Framework": "Async RL-rammeværk", "1B Dense LLM": "1B tæt LLM", "Agent Sandboxing & Scale-to-Zero": "Agentisolering og skalering til nul",
    "Python Developer Associate": "Associeret Python-udvikler", "AI Engineer for Developers Associate": "Associeret AI-ingeniør for udviklere", "Data Scientist Associate": "Associeret data scientist", "Adobe Graphic Designer": "Adobe grafisk designer",
    "CAPABILITIES // TOOLING MATRIX": "KOMPETENCER // VÆRKTØJER", "CREDENTIALS // VERIFIED": "CERTIFICERINGER // VERIFICERET", "CONNECT // CHANNELS": "KONTAKT // KANALER", "SYSTEMS // ARCHITECTURE & ML": "SYSTEMER // ARKITEKTUR OG ML",
    "ASSOCIATE CREDENTIAL · 2026": "ASSOCIERET CERTIFICERING · 2026", "DESIGN CREDENTIAL · 2025": "DESIGNCERTIFICERING · 2025", "PORTFOLIO NODE": "PORTFØLJE",
    "EXTERNAL ↗": "EKSTERN ↗",
    "DIRECT MAIL": "DIREKTE",
    "ALL": "ALLE",
    "Issuer: DataCamp": "Udsteder: DataCamp", "Issuer: Adobe": "Udsteder: Adobe", "Year: 2026": "År: 2026", "Year: 2025": "År: 2025",
    "Scope: Python software engineering, modular packages, testing, and data structures.": "Område: Python-softwareudvikling, moduler, test og datastrukturer.",
    "Scope: LLM application workflows, model integration, prompting, and evaluation pipelines.": "Område: LLM-applikationer, modelintegration, prompting og evaluering.",
    "Scope: Statistical analysis, SQL querying, exploratory modeling, and supervised ML.": "Område: statistisk analyse, SQL, eksplorativ modellering og superviseret ML.",
    "Scope: Visual systems, layout typography, vector production, and composition.": "Område: visuelle systemer, typografi, vektorgrafik og komposition.",
    "Conceptual decoupled rollout agents, trajectory queue, and mixed-hardware workers.": "Konceptuel illustration af rollout-agenter, trajectory-kø og arbejdere på blandet hardware.", "Conceptual training loss curve illustration — not actual run telemetry.": "Konceptuel illustration af træningens loss-kurve, ikke faktiske målinger.", "Conceptual deductive proof tree from precondition axioms to verified root state.": "Konceptuelt deduktionsbevis fra forudsætninger til verificeret rodtilstand.", "Conceptual burst isolation, state checkpointing, and scale-down to zero idle containers.": "Konceptuel illustration af isolering, checkpoints og nedskalering til nul inaktive containere.",
    "Primary navigation": "Primær navigation", "Choose language": "Vælg sprog", "Close navigation menu": "Luk navigationsmenu", "Open navigation menu": "Åbn navigationsmenu", "Frontend and design": "FRONTEND OG DESIGN", "Drag any node · Arrow keys move focused node": "Træk en node · Flyt den med piletasterne", "Grouped by category": "Grupperet efter kategori",
  },
};

export function tr(value: string, language: Language) {
  return language === "en"
    ? value
    : extraTranslations[language][value] ?? translations[language][value] ?? value;
}
