import React from "react";
import { Menu, Search, Maximize2, Minimize2, Bell } from "lucide-react";

export const Header = ({ sidebarOpen, setSidebarOpen }) => {
  const [isFullscreen, setIsFullscreen] = React.useState(false);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else if (document.exitFullscreen) {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  return (
    <header
      className={`fixed top-0 right-0 h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 sm:px-8 z-20 transition-all duration-300 ${
        sidebarOpen ? "left-64" : "left-0"
      }`}
    >
      {/* Left: burger + search */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 rounded-lg hover:bg-slate-100 text-slate-600"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="hidden md:flex items-center gap-3 bg-slate-100 px-4 py-2 rounded-xl w-[380px]">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search customer, segment, or metrics..."
            className="flex-1 bg-transparent outline-none text-sm text-slate-700"
          />
        </div>
      </div>

      {/* Right: fullscreen, notif, user */}
      <div className="flex items-center gap-4">
        <button
          onClick={toggleFullscreen}
          className="hidden sm:inline-flex p-2 rounded-lg hover:bg-slate-100 text-slate-600"
          title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
        >
          {isFullscreen ? (
            <Minimize2 className="w-5 h-5" />
          ) : (
            <Maximize2 className="w-5 h-5" />
          )}
        </button>

        <button className="relative p-2 rounded-lg hover:bg-slate-100 text-slate-600">
          <Bell className="w-5 h-5" />
          <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-red-500 rounded-full" />
        </button>

        <div className="flex items-center gap-3 pl-4 border-l border-slate-200">
          <div className="hidden md:block text-right leading-tight">
            <p className="text-sm font-semibold text-slate-800">Admin User</p>
            <p className="text-[11px] text-slate-500">Marketing Lead</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold text-sm">
            AU
          </div>
        </div>
      </div>
    </header>
  );
};
