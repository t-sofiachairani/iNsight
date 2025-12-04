import React, { useState } from "react";
import { Header } from "./components/layout/Header";
import { Sidebar } from "./components/layout/Sidebar";
import { SegmentationPage } from "./components/segmentation/SegmentationPage";
import EmailCMSPage from "./components/email/EmailCMSPage";
import EarlyWarningPage from "./components/early-warning/EarlyWarningPage";

const App = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activePage, setActivePage] = useState("segmentation"); 
  // Opsi activePage: 'dashboard', 'segmentation', 'churn', 'email'

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans">
      {/* Sidebar */}
      <Sidebar 
        isOpen={sidebarOpen} 
        activePage={activePage} 
        setActivePage={setActivePage} 
      />

      {/* Page wrapper */}
      <div className="flex-1 flex flex-col min-w-0">
        <Header sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

        <main
          className={`pt-16 transition-all duration-300 ${
            sidebarOpen ? "ml-64" : "ml-0"
          }`}
        >
          <div className="p-6 md:p-8 max-w-7xl mx-auto w-full">
            {activePage === "dashboard" && (
              <div className="text-center py-20 text-slate-400">
                Dashboard Overview (Coming Soon)
              </div>
            )}
            
            {activePage === "segmentation" && <SegmentationPage />}
            
            {/* Render Halaman Early Warning */}
            {activePage === "churn" && <EarlyWarningPage />}
            
            {activePage === "email" && <EmailCMSPage />}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
