import { ReactNode, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { 
  LayoutDashboard, 
  Calendar, 
  Users, 
  Stethoscope, 
  FileText, 
  BarChart3,
  Menu,
  X,
  Heart,
  ChevronLeft,
  ChevronRight,
  Hospital
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

interface LayoutProps {
  children: ReactNode;
}

const navigation = [
  { name: "Vista General", href: "/", icon: LayoutDashboard },
  { name: "Turnos", href: "/turnos", icon: Calendar },
  { name: "Pacientes", href: "/pacientes", icon: Users },
  { name: "Médicos", href: "/medicos", icon: Stethoscope },
  { name: "Especialidades", href: "/especialidades", icon: Hospital },
  { name: "Recetas", href: "/recetas", icon: FileText },
  { name: "Reportes", href: "/reportes", icon: BarChart3 },
];

export function Layout({ children }: LayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const NavContent = () => (
    <>
      <button
        onClick={() => {
          navigate("/");
          setOpen(false);
        }}
        className="flex h-20 items-center gap-3 px-6 border-b border-border hover:bg-muted/50 transition-colors w-full"
      >
        <img src="/punto-salud.png" alt="Hola! Salud" className="w-14 h-14" />
        <h1 className="text-2xl font-bold text-foreground">Hola! Salud</h1>
      </button>
      <nav className="space-y-1 p-4">
        {navigation.map((item) => {
          const isActive = location.pathname === item.href;
          return (
            <button
              key={item.name}
              onClick={() => {
                navigate(item.href);
                setOpen(false);
              }}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <item.icon className="w-5 h-5" />
              {item.name}
            </button>
          );
        })}
      </nav>
    </>
  );

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar Desktop */}
      <aside className={cn(
        "hidden lg:flex border-r border-border bg-card flex-col transition-all duration-300",
        collapsed ? "w-20" : "w-64"
      )}>
        <button
          onClick={() => {
            navigate("/");
            setOpen(false);
          }}
          className={cn(
            "flex h-20 items-center border-b border-border hover:bg-muted/50 transition-colors",
            collapsed ? "justify-center px-2" : "gap-3 px-6"
          )}
        >
          <img src="/punto-salud.png" alt="Hola! Salud" className={cn(collapsed ? "w-16 h-16" : "w-16 h-16", "flex-shrink-0")} />
          {!collapsed && <h1 className="text-2xl font-bold text-foreground">Hola! Salud</h1>}
        </button>
        <nav className="flex-1 space-y-1 p-4">
          {navigation.map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <button
                key={item.name}
                onClick={() => {
                  navigate(item.href);
                  setOpen(false);
                }}
                className={cn(
                  "flex items-center rounded-lg text-sm font-medium transition-colors",
                  collapsed ? "justify-center w-12 h-12 mx-auto" : "w-full gap-3 px-4 py-3",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
                title={collapsed ? item.name : undefined}
              >
                <item.icon className="w-5 h-5 flex-shrink-0" />
                {!collapsed && item.name}
              </button>
            );
          })}
        </nav>
        <div className="p-4 border-t border-border">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setCollapsed(!collapsed)}
            className={cn("w-full", collapsed ? "px-2" : "gap-2")}
          >
            {collapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <>
                <ChevronLeft className="w-4 h-4" />
                Colapsar
              </>
            )}
          </Button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile Header */}
        <header className="lg:hidden flex items-center justify-between h-16 px-4 border-b border-border bg-card">
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2 hover:opacity-80 transition-opacity"
          >
            <img src="/punto-salud.png" alt="Hola! Salud" className="w-12 h-12" />
            <h1 className="text-xl font-bold text-foreground">Hola! Salud</h1>
          </button>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="w-6 h-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 p-0">
              <NavContent />
            </SheetContent>
          </Sheet>
        </header>

        {/* Main content area */}
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
