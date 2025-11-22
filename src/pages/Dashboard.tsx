import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Calendar, 
  Users, 
  Clock,
  FileText,
  ChevronRight,
  Stethoscope,
  CalendarDays,
  BarChart3,
  ArrowRight,
  Activity,
  UserCheck,
  Hospital
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useTurnos } from "@/hooks/queries/useTurnos";
import { usePacientes } from "@/hooks/queries/usePacientes";
import { useMedicos } from "@/hooks/queries/useMedicos";
import { getEstadoColor } from "@/api/types";

export default function Dashboard() {
  const navigate = useNavigate();
  const [currentTime, setCurrentTime] = useState(new Date());

  // Actualizar hora cada minuto
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000); // Actualizar cada minuto

    return () => clearInterval(timer);
  }, []);

  // Queries para datos reales
  const today = new Date().toISOString().split('T')[0];
  const { data: turnosHoyData, isLoading: loadingTurnos } = useTurnos({ per_page: 100, fecha: today });
  const { data: pacientesData } = usePacientes({ per_page: 10 });
  const { data: medicosData } = useMedicos({ per_page: 100 });

  // Calcular estadísticas
  const turnosHoy = turnosHoyData?.items || [];
  const totalPacientes = pacientesData?.total || 0;
  const totalMedicos = medicosData?.total || 0;

  const turnosPendientes = turnosHoy.filter(t => t.estado?.nombre === 'Pendiente').length;
  const turnosConfirmados = turnosHoy.filter(t => t.estado?.nombre === 'Confirmado').length;
  const turnosAtendidos = turnosHoy.filter(t => t.estado?.nombre === 'Atendido').length;
  const turnosCancelados = turnosHoy.filter(t => t.estado?.nombre === 'Cancelado').length;
  
  // Tasa de asistencia (atendidos / total de turnos que ya pasaron)
  const ahora = currentTime.getHours() * 60 + currentTime.getMinutes();
  const turnosPasados = turnosHoy.filter(t => {
    const [hora, minuto] = t.hora.split(':').map(Number);
    return (hora * 60 + minuto) < ahora;
  });
  const tasaAsistencia = turnosPasados.length > 0 
    ? Math.round((turnosAtendidos / turnosPasados.length) * 100) 
    : 0;

  // Módulos principales con acciones rápidas
  const modules = [
    {
      title: "Turnos",
      description: "Gestionar citas y horarios",
      icon: Clock,
      path: "/turnos",
      stats: `${turnosHoy.length} hoy`,
      color: "from-pink-500/20 to-pink-600/20 hover:from-pink-500/30 hover:to-pink-600/30"
    },
    {
      title: "Pacientes",
      description: "Registro y fichas médicas",
      icon: Users,
      path: "/pacientes",
      stats: `${totalPacientes} activos`,
      color: "from-pink-500/20 to-pink-600/20 hover:from-pink-500/30 hover:to-pink-600/30"
    },
    {
      title: "Médicos",
      description: "Profesionales y especialidades",
      icon: Stethoscope,
      path: "/medicos",
      stats: `${totalMedicos} disponibles`,
      color: "from-pink-400/20 to-pink-500/20 hover:from-pink-400/30 hover:to-pink-500/30"
    },
    {
      title: "Especialidades",
      description: "Áreas médicas disponibles",
      icon: Hospital,
      path: "/especialidades",
      stats: "Gestionar",
      color: "from-pink-400/20 to-pink-500/20 hover:from-pink-400/30 hover:to-pink-500/30"
    },
    {
      title: "Recetas",
      description: "Prescripciones médicas",
      icon: FileText,
      path: "/recetas",
      stats: "Gestionar",
      color: "from-pink-500/20 to-pink-600/20 hover:from-pink-500/30 hover:to-pink-600/30"
    },
    {
      title: "Reportes",
      description: "Estadísticas y análisis",
      icon: BarChart3,
      path: "/reportes",
      stats: "Ver datos",
      color: "from-pink-400/20 to-pink-500/20 hover:from-pink-400/30 hover:to-pink-500/30"
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-pink-50/20 dark:to-pink-950/10">
      <div className="container mx-auto p-6 space-y-6 max-w-7xl">
        
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-pink-600 to-pink-500 dark:from-pink-400 dark:to-pink-300">
              Vista General
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              {new Date().toLocaleDateString('es-AR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-pink-600 dark:text-pink-400 font-mono">
              {currentTime.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', hour12: false }).split(':').map((part, index) => (
                <span key={index}>
                  {part}
                  {index === 0 && <span className="animate-pulse">:</span>}
                </span>
              ))}
            </div>
            <p className="text-sm text-muted-foreground">Hora actual</p>
          </div>
        </div>

        {/* Layout Principal: 2 columnas en escritorio */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Columna Izquierda: Resumen y Módulos (2 columnas) */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Estadísticas de Hoy */}
            <Card className="border-pink-200/50 dark:border-pink-800/50 bg-gradient-to-br from-white to-pink-50/30 dark:from-card dark:to-pink-950/10">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-pink-700 dark:text-pink-300">
                  <Activity className="h-5 w-5" />
                  Actividad de Hoy
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="space-y-1 p-4 rounded-lg bg-white/50 dark:bg-background/50">
                    <p className="text-xs text-muted-foreground">Total Turnos</p>
                    <p className="text-3xl font-bold text-pink-600 dark:text-pink-400">{turnosHoy.length}</p>
                  </div>
                  <div className="space-y-1 p-4 rounded-lg bg-white/50 dark:bg-background/50">
                    <p className="text-xs text-muted-foreground">Atendidos</p>
                    <p className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">{turnosAtendidos}</p>
                  </div>
                  <div className="space-y-1 p-4 rounded-lg bg-white/50 dark:bg-background/50">
                    <p className="text-xs text-muted-foreground">Pendientes</p>
                    <p className="text-3xl font-bold text-amber-600 dark:text-amber-400">{turnosPendientes}</p>
                  </div>
                  <div className="space-y-1 p-4 rounded-lg bg-white/50 dark:bg-background/50">
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <UserCheck className="h-3 w-3" />
                      Asistencia
                    </p>
                    <p className="text-3xl font-bold text-pink-600 dark:text-pink-400">{tasaAsistencia}%</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Módulos Principales */}
            <div>
              <h2 className="text-xl font-semibold mb-4 text-foreground">Acceso Rápido</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {modules.map((module) => (
                  <Card
                    key={module.path}
                    className={`group cursor-pointer transition-all duration-300 hover:shadow-lg hover:scale-[1.02] border-pink-200/50 dark:border-pink-800/50 bg-gradient-to-br ${module.color}`}
                    onClick={() => navigate(module.path)}
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="p-3 rounded-lg bg-white/80 dark:bg-background/80 text-pink-600 dark:text-pink-400">
                          <module.icon className="h-6 w-6" />
                        </div>
                        <ChevronRight className="h-5 w-5 text-pink-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <div>
                        <h3 className="font-semibold text-lg text-foreground">{module.title}</h3>
                        <p className="text-sm text-muted-foreground">{module.description}</p>
                      </div>
                      <p className="text-sm font-medium text-pink-600 dark:text-pink-400">
                        {module.stats}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

          </div>

          {/* Columna Derecha: Próximos Turnos (1 columna) */}
          <div className="lg:col-span-1">
            <Card className="border-pink-200/50 dark:border-pink-800/50 h-full">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <CalendarDays className="h-5 w-5 text-pink-600 dark:text-pink-400" />
                    Próximos Turnos
                  </CardTitle>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => navigate("/turnos")}
                    className="text-pink-600 hover:text-pink-700 dark:text-pink-400"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {loadingTurnos ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-600"></div>
                  </div>
                ) : turnosHoy.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Calendar className="h-12 w-12 mx-auto mb-3 opacity-20" />
                    <p className="text-sm">No hay turnos programados para hoy</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {turnosHoy.slice(0, 8).map((turno) => (
                      <div
                        key={turno.id_turno}
                        onClick={() => navigate(`/turnos?turno=${turno.id_turno}`)}
                        className="flex items-start gap-3 p-3 rounded-lg border border-border hover:bg-accent/50 cursor-pointer transition-colors group"
                      >
                        <div className="flex-shrink-0 text-center min-w-[3rem]">
                          <p className="text-sm font-bold text-pink-600 dark:text-pink-400">
                            {turno.hora.slice(0, 5)}
                          </p>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm truncate">{turno.paciente?.nombre} {turno.paciente?.apellido}</p>
                          <p className="text-xs text-muted-foreground truncate">
                            Dr/a. {turno.medico?.apellido}
                          </p>
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium mt-1 ${getEstadoColor(turno.estado?.nombre || 'Pendiente')}`}
                          >
                            {turno.estado?.nombre}
                          </span>
                        </div>
                        <ChevronRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

        </div>

      </div>
    </div>
  );
}
