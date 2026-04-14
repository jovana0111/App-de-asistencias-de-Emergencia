import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { Clock, Users, List as ListIcon } from "lucide-react";
import { useColors } from "../hooks/useColors";

export default function Layout() {
  const colors = useColors();
  const navigate = useNavigate();
  const location = useLocation();

  const tabs = [
    { name: "Registro", path: "/registro", icon: Clock },
    { name: "Empleados", path: "/empleados", icon: Users },
    { name: "Lista", path: "/lista", icon: ListIcon },
  ];

  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      minHeight: "100dvh",
      backgroundColor: "#210706",
    }}>
      <div style={{
        display: "flex",
        flexDirection: "column",
        width: "100%",
        maxWidth: 500,
        height: "100dvh",
        backgroundColor: colors.background,
        boxShadow: "0 0 20px rgba(0,0,0,0.3)",
        overflow: "hidden",
      }}>
        {/* Content area — takes remaining space, clips scroll internally */}
        <div style={{
          flex: 1,
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          minHeight: 0,
        }}>
          <Outlet />
        </div>

        {/* Tab bar — fixed at bottom */}
        <div style={{
          display: "flex",
          flexDirection: "row",
          height: 64,
          backgroundColor: colors.card,
          borderTop: `1px solid ${colors.border}`,
          paddingBottom: 8,
          flexShrink: 0,
        }}>
          {tabs.map((tab) => {
            const isActive = location.pathname === tab.path;
            const color = isActive ? colors.primary : colors.mutedForeground;
            return (
              <button
                key={tab.path}
                onClick={() => navigate(tab.path)}
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  paddingTop: 6,
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  gap: 3,
                }}
              >
                <tab.icon size={20} color={color} />
                <span style={{
                  fontSize: 10,
                  fontWeight: 600,
                  color,
                  fontFamily: "inherit",
                }}>
                  {tab.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

