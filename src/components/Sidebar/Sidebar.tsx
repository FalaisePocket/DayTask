import { useState } from "react";
import "./Sidebar.css";

interface SidebarProps {
  selected: string;
  onSelect: (page: string) => void;
}

export default function Sidebar({
  selected,
  onSelect,
}: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);

  const items = [
    { name: "Alarma", icon: "⏰" , "page":"alarm"},
    { name: "Tareas", icon: "📝", "page":"tasks" },
    { name: "Temporizador", icon: "⏱️", "page":"temp" },
    { name: "Calendario", icon: "📅", "page":"calendar" },
    
  ];

  return (
    <aside className={`sidebar ${collapsed ? "collapsed" : ""}`}>
      <button
        className="toggle-btn"
        onClick={() => setCollapsed(!collapsed)}
      >
        ☰
      </button>

      <nav>
        {items.map((item) => (
          <button
            key={item.name}
            className={`menu-item ${
              selected === item.name ? "active" : ""
            }`}
            onClick={() => onSelect(item.page)}
          >
            <span className="icon">{item.icon}</span>

            {!collapsed && <span>{item.name}</span>}
          </button>
        ))}
      </nav>
    </aside>
  );
}