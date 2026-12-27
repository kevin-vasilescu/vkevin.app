import dynamic from "next/dynamic";
import { Navbar } from "@/components/ui/Navbar";
import { CustomCursor } from "@/components/ui/CustomCursor";
import { HeroSection } from "@/components/hero/HeroSection";
import { AboutSection } from "@/components/sections/AboutSection";
import { LanguageProvider } from "@/components/providers/LanguageProvider";

const ProjectsSection = dynamic(() =>
  import("@/components/sections/ProjectsSection").then(
    (m) => m.ProjectsSection,
  ),
);
const SkillsConstellation = dynamic(() =>
  import("@/components/sections/SkillsConstellation").then(
    (m) => m.SkillsConstellation,
  ),
);
const CertificationsSection = dynamic(() =>
  import("@/components/sections/CertificationsSection").then(
    (m) => m.CertificationsSection,
  ),
);
export default function HomePage() {
  return (
    <LanguageProvider>
      <CustomCursor />
      <Navbar />
      <main id="main-content">
        <HeroSection />
        <AboutSection />
        <ProjectsSection />
        <SkillsConstellation />
        <CertificationsSection />
      </main>
    </LanguageProvider>
  );
}
