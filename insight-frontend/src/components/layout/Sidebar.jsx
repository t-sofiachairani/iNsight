import React from "react";
import {
  LayoutDashboard,
  PieChart,
  AlertTriangle,
  Mail,
  Bot,
} from "lucide-react";

export const Sidebar = ({ isOpen, activePage, setActivePage }) => {
  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "segmentation", label: "Segmentation", icon: PieChart },
    { id: "churn", label: "Churn Warning", icon: AlertTriangle },
    { id: "email", label: "Email CMS", icon: Mail },
  ];

  return (
    <aside
      className={`
        fixed top-0 left-0 h-full w-64 bg-slate-950 text-white z-30
        border-r border-slate-800
        transform transition-transform duration-300
        ${isOpen ? "translate-x-0" : "-translate-x-64"}
      `}
    >
      {/* Logo only */}
      <div className="h-16 flex items-center justify-center border-b border-slate-800">
        <img
          src="../../public/logo-insight.png"
          alt="Insight Logo"
          className="h-9 object-contain"
        />
      </div>

      {/* Menu */}
      <nav className="mt-6 px-3 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const active = activePage === item.id;

          return (
            <button
              key={item.id}
              onClick={() => setActivePage(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                active
                  ? "bg-blue-600 text-white shadow-md shadow-blue-900/30"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
              {item.alert && (
                <span className="ml-auto w-2 h-2 bg-red-500 rounded-full animate-pulse" />
              )}
            </button>
          );
        })}
      </nav>
    </aside>
  );
};
