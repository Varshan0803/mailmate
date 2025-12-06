import { LayoutGrid, Users, Mail, BarChart3 } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";

export function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { icon: LayoutGrid, label: "Dashboard", path: "/dashboard" },
    { icon: Users, label: "Audience", path: "/audience" },
    { icon: Mail, label: "Campaigns", path: "/campaigns" },
    { icon: BarChart3, label: "Analytics", path: "/analytics" },
  ];

  const handleLogout = () => {
    navigate('/login');
  };

  return (
    <aside className="w-[200px] bg-white flex flex-col border-r border-gray-200">
      <div className="p-6">
        <img src="/logo.jpg" alt="MailMate" className="h-12" />
      </div>

      <nav className="flex-1 px-3 py-2 space-y-1">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <NavItem
              key={item.label}
              icon={<item.icon size={18} />}
              label={item.label}
              active={isActive}
              onClick={() => navigate(item.path)}
            />
          );
        })}
      </nav>

      <div className="p-6 border-t border-gray-200">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 bg-gray-300 rounded-full"></div>
          <div className="flex-1">
            <div className="text-sm">Admin User</div>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="text-sm text-gray-600 hover:text-gray-900"
        >
          Logout
        </button>
      </div>
    </aside>
  );
}

function NavItem({
  icon,
  label,
  active = false,
  onClick
}: {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-3 w-full px-3 py-2 rounded text-sm transition-colors ${active
        ? "bg-gray-900 text-white"
        : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
        }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}
