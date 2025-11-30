import React, { useState } from "react";
import { Header } from "./components/layout/Header";
import { Sidebar } from "./components/layout/Sidebar";
import { SegmentationPage } from "./components/segmentation/SegmentationPage";
import EmailCMSPage from "./components/email/EmailCMSPage";

const App = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activePage, setActivePage] = useState("segmentation"); // segmentation, email

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <Sidebar isOpen={sidebarOpen} activePage={activePage} setActivePage={setActivePage} />

      {/* Page wrapper */}
      <div className="flex-1 flex flex-col">
        <Header sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

        <main
          className={`pt-16 transition-all duration-300 ${
            sidebarOpen ? "ml-64" : "ml-0"
          }`}
        >
          <div className="p-6">
            {activePage === "segmentation" && <SegmentationPage />}
            {activePage === "email" && <EmailCMSPage />}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;