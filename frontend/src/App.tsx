import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Header } from "./components/Header";
import { AnimatedBackground } from "./components/AnimatedBackground";
import { DashboardPage } from "./pages/DashboardPage";
import { PipelineVisualizerPage } from "./pages/PipelineVisualizerPage";
import { ChroniclePage } from "./pages/ChroniclePage";
import { AnalysisProvider } from "./context/AnalysisContext";
import { useLenis } from "./hooks/useLenis";

const AppInner: React.FC = () => {
  useLenis();

  return (
    <AnalysisProvider>
      <div className="relative flex min-h-screen flex-col bg-paper text-ink">
        <AnimatedBackground />
        <Header />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/pipeline" element={<PipelineVisualizerPage />} />
            <Route path="/chronicle" element={<ChroniclePage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <footer className="mt-auto border-t border-[#111110] bg-[#F3F0EA]">
          <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-2 px-4 py-4 font-mono text-[9px] uppercase tracking-[0.12em] text-muted sm:flex-row sm:px-6 lg:px-8">
            <span className="text-secondary">
              AI Phishing Risk &amp; Triage Platform <span className="px-1.5 text-[#D4CFC3]">·</span> FastAPI / PyTorch / ChromaDB / React
            </span>
            <span>
              NIST SP 800-61 REV. 3 <span className="px-1.5 text-[#D4CFC3]">·</span> MITRE ATT&amp;CK v20.0
            </span>
          </div>
        </footer>
      </div>
    </AnalysisProvider>
  );
};

export const App: React.FC = () => (
  <BrowserRouter>
    <AppInner />
  </BrowserRouter>
);

export default App;
