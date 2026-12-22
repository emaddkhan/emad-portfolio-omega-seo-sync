import { MotionConfig } from "motion/react";
import { useCallback, useState } from "react";
import { CaseStudyModal } from "./components/CaseStudyModal";
import { ContactSection } from "./components/ContactSection";
import { FaqAndFooter } from "./components/FaqAndFooter";
import { Header } from "./components/Header";
import { HeroSection } from "./components/HeroSection";
import { LoadingScreen } from "./components/LoadingScreen";
import { PackagesSection } from "./components/PackagesSection";
import { ProcessAndTestimonialsSection } from "./components/ProcessAndTestimonialsSection";
import { SelectedWorkSection } from "./components/SelectedWorkSection";
import { ServicesAndStackSection } from "./components/ServicesAndStackSection";
import { StudioAssistantWidget } from "./components/StudioAssistantWidget";
import {
  PROJECTS,
  type PackageItem,
  type ProjectItem,
  type ProjectTypeValue,
} from "./data/portfolio";

export default function App() {
  const [showLoader, setShowLoader] = useState(true);
  const [selectedProjectType, setSelectedProjectType] =
    useState<ProjectTypeValue>("website");
  const [selectedBudget, setSelectedBudget] = useState<string>("under-500");
  const [selectedTimeline, setSelectedTimeline] = useState<string>("this-month");
  const [prefillNote, setPrefillNote] = useState<string>("");
  const [prefillName, setPrefillName] = useState<string>("");
  const [prefillEmail, setPrefillEmail] = useState<string>("");
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);

  const handleLoaderComplete = useCallback(() => {
    setShowLoader(false);
  }, []);

  function scrollToContact() {
    const el = document.getElementById("contact");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  }

  function handleSelectProjectType(projectType: ProjectTypeValue, note?: string) {
    setSelectedProjectType(projectType);
    if (note) {
      setPrefillNote(note);
    }
    scrollToContact();
  }

  function handleSelectPackage(pkg: PackageItem) {
    setSelectedProjectType(pkg.projectType);
    setSelectedBudget(pkg.suggestedBudget);
    scrollToContact();
  }

  function handleOpenProjectById(projectId: string) {
    const found = PROJECTS.find((p) => p.id === projectId);
    if (found) {
      setActiveProject(found);
    }
  }

  function handlePrefillFromChat(payload: {
    projectType?: ProjectTypeValue;
    budget?: string;
    timeline?: string;
    note?: string;
    name?: string;
    email?: string;
  }) {
    if (payload.projectType) setSelectedProjectType(payload.projectType);
    if (payload.budget) setSelectedBudget(payload.budget);
    if (payload.timeline) setSelectedTimeline(payload.timeline);
    if (payload.note) setPrefillNote(payload.note);
    if (payload.name) setPrefillName(payload.name);
    if (payload.email) setPrefillEmail(payload.email);
    scrollToContact();
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col">
        <LoadingScreen isVisible={showLoader} onComplete={handleLoaderComplete} />

        <Header onStartProject={scrollToContact} />

        <main id="top" className="flex-1">
          <HeroSection
            introReady={!showLoader}
            onStartProject={scrollToContact}
            onSelectCapability={(projectType) =>
              handleSelectProjectType(projectType)
            }
          />

          <SelectedWorkSection
            onSelectProjectType={(projectType) =>
              handleSelectProjectType(projectType)
            }
            onInspectProject={(project) => setActiveProject(project)}
          />

          <ServicesAndStackSection
            onSelectProjectType={(projectType) =>
              handleSelectProjectType(projectType)
            }
          />

          <ProcessAndTestimonialsSection />

          <PackagesSection onSelectPackage={handleSelectPackage} />

          <ContactSection
            selectedProjectType={selectedProjectType}
            selectedBudget={selectedBudget}
            selectedTimeline={selectedTimeline}
            prefillNote={prefillNote}
            prefillName={prefillName}
            prefillEmail={prefillEmail}
          />

          <FaqAndFooter />
        </main>

        <CaseStudyModal
          project={activeProject}
          onClose={() => setActiveProject(null)}
          onRequestSimilar={(projectType, note) => {
            setActiveProject(null);
            handleSelectProjectType(projectType, note);
          }}
        />

        <StudioAssistantWidget
          onOpenProject={handleOpenProjectById}
          onPrefillContact={handlePrefillFromChat}
        />
      </div>
    </MotionConfig>
  );
}
