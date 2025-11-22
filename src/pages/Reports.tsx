import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Download, 
  Calendar as CalendarIcon,
  PieChart,
  Users,
  Stethoscope,
  Activity,
  Filter,
  ChevronLeft,
  ChevronRight,
  Loader2
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { useAsistenciaStats, useTurnosPorMedico, usePacientesAtendidos, useTurnosPorEspecialidad } from "@/hooks/queries/useReports";
import { useMedicos } from "@/hooks/queries/useMedicos";
import { useEspecialidades } from "@/hooks/queries/useEspecialidades";
import { reportsApi } from "@/api/endpoints/reports";
import { useToast } from "@/hooks/use-toast";

type ReportType = 
  | "estados_turnos" 
  | "turnos_por_medico" 
  | "pacientes_atendidos" 
  | "turnos_por_especialidad";

export default function Reports() {
  const { toast } = useToast();
  const [activeReport, setActiveReport] = useState<ReportType>("estados_turnos");
  
  // Filtros comunes
  const today = new Date();
  const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
  const [dateFrom, setDateFrom] = useState<Date>(thirtyDaysAgo);
  const [dateTo, setDateTo] = useState<Date>(today);
  
  // Filtros específicos
  const [selectedDoctor, setSelectedDoctor] = useState<string>("all");
  const [selectedSpecialty, setSelectedSpecialty] = useState<string>("all");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");

  // Paginación
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Obtener datos desde el backend
  const { data: medicosData } = useMedicos({ per_page: 100 });
  const { data: especialidadesData } = useEspecialidades({ per_page: 100 });
  
  const doctors = useMemo(() => 
    (medicosData?.items || []).map(m => ({ id: String(m.id_medico), name: `Dr. ${m.apellido}, ${m.nombre}` })),
    [medicosData]
  );

  const specialties = useMemo(() =>
    (especialidadesData?.items || []).map(e => ({ id: String(e.id_especialidad), name: e.nombre })),
    [especialidadesData]
  );

  const statuses = [
    { id: "completado", name: "Completado" },
    { id: "confirmado", name: "Confirmado" },
    { id: "cancelado", name: "Cancelado" },
    { id: "ausente", name: "Ausente" },
    { id: "pendiente", name: "Pendiente" },
  ];

  // Obtener datos de reportes
  const reportFilters = useMemo(() => ({
    fecha_desde: dateFrom ? format(dateFrom, 'yyyy-MM-dd') : '',
    fecha_hasta: dateTo ? format(dateTo, 'yyyy-MM-dd') : '',
    id_medico: selectedDoctor !== 'all' ? parseInt(selectedDoctor) : undefined,
  }), [dateFrom, dateTo, selectedDoctor]);

  const { data: asistenciaData, isLoading: loadingAsistencia } = useAsistenciaStats(reportFilters);
  const { data: turnosPorMedicoData, isLoading: loadingTurnosMedico } = useTurnosPorMedico(reportFilters);
  const { data: pacientesData, isLoading: loadingPacientes } = usePacientesAtendidos(reportFilters);
  const { data: turnosPorEspecialidadData, isLoading: loadingTurnosEsp } = useTurnosPorEspecialidad(reportFilters);

  const reports = [
    {
      id: "estados_turnos" as ReportType,
      title: "Estados de Turnos",
      description: "Distribución de turnos por estado",
      icon: PieChart,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    },
    {
      id: "turnos_por_medico" as ReportType,
      title: "Turnos por Médico",
      description: "Listado de turnos agrupados por médico",
      icon: Stethoscope,
      color: "text-green-600",
      bgColor: "bg-green-100",
    },
    {
      id: "pacientes_atendidos" as ReportType,
      title: "Pacientes Atendidos",
      description: "Listado de pacientes con turnos completados",
      icon: Users,
      color: "text-purple-600",
      bgColor: "bg-purple-100",
    },
    {
      id: "turnos_por_especialidad" as ReportType,
      title: "Turnos por Especialidad",
      description: "Turnos agrupados por especialidad médica",
      icon: Activity,
      color: "text-orange-600",
      bgColor: "bg-orange-100",
    },
  ];

  const handleExport = async (format: "pdf" | "csv") => {
    try {
      let endpoint = '';
      if (activeReport === 'estados_turnos') endpoint = 'asistencia_stats';
      else if (activeReport === 'turnos_por_medico') endpoint = 'turnos_por_medico';
      else if (activeReport === 'pacientes_atendidos') endpoint = 'pacientes_atendidos';
      else if (activeReport === 'turnos_por_especialidad') endpoint = 'turnos_por_especialidad';
      
      const blob = format === 'csv' 
        ? await reportsApi.downloadCSV(endpoint, reportFilters)
        : await reportsApi.downloadPDF(endpoint, reportFilters);
      
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `reporte-${activeReport}-${format === 'csv' ? 'csv' : 'pdf'}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast({
        title: "Reporte descargado",
        description: `El reporte se ha descargado correctamente en formato ${format.toUpperCase()}`,
      });
    } catch (error) {
      toast({
        title: "Error al descargar",
        description: "No se pudo descargar el reporte. Intente nuevamente.",
        variant: "destructive",
      });
    }
  };

  const currentReport = reports.find((r) => r.id === activeReport);

  // Procesar datos de asistencia para el gráfico
  const mockStatusData = useMemo(() => {
    if (!asistenciaData) return [];
    const total = asistenciaData.total || 0;
    if (total === 0) return [];
    
    const estados = Object.entries(asistenciaData)
      .filter(([key]) => key !== 'total' && key !== 'chart_png')
      .map(([estado, cantidad]) => ({
        estado,
        cantidad: Number(cantidad),
        porcentaje: Math.round((Number(cantidad) / total) * 100),
        color: getEstadoColor(estado),
      }));
    
    return estados;
  }, [asistenciaData]);

  function getEstadoColor(estado: string): string {
    const lowerEstado = estado.toLowerCase();
    if (lowerEstado.includes('completado') || lowerEstado.includes('asistio')) return 'bg-emerald-500';
    if (lowerEstado.includes('confirmado') || lowerEstado.includes('pendiente')) return 'bg-pink-500';
    if (lowerEstado.includes('cancelado')) return 'bg-red-500';
    if (lowerEstado.includes('ausente') || lowerEstado.includes('no_asistio')) return 'bg-gray-500';
    return 'bg-amber-500';
  }

  // Agrupar turnos por médico
  const turnosPorMedicoAgrupados = useMemo(() => {
    if (!turnosPorMedicoData) return [];
    const grupos = turnosPorMedicoData.reduce((acc, turno) => {
      if (!acc[turno.id_medico]) {
        acc[turno.id_medico] = {
          medico: turno.medico,
          total: 0,
        };
      }
      acc[turno.id_medico].total += turno.turnos_count;
      return acc;
    }, {} as Record<number, { medico: string; total: number }>);
    
    return Object.values(grupos);
  }, [turnosPorMedicoData]);

  const activeFiltersCount = [
    dateFrom !== undefined,
    dateTo !== undefined,
    selectedDoctor !== 'all',
    selectedSpecialty !== 'all',
    selectedStatus !== 'all'
  ].filter(Boolean).length;

  const clearAllFilters = () => {
    setDateFrom(undefined);
    setDateTo(undefined);
    setSelectedDoctor('all');
    setSelectedSpecialty('all');
    setSelectedStatus('all');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-pink-50/20 dark:to-pink-950/10">
      <div className="container mx-auto p-6 space-y-6 max-w-7xl">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-foreground">Reportes</h1>
          <p className="text-sm text-muted-foreground mt-1">Análisis y estadísticas del sistema</p>
        </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        {/* Left Sidebar - Filters */}
        <Card className="shadow-card">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg flex items-center gap-2">
                <Filter className="w-5 h-5" />
                Filtros
                {activeFiltersCount > 0 && (
                  <Badge variant="default" className="ml-2 h-5 min-w-5 px-2 text-xs">
                    {activeFiltersCount}
                  </Badge>
                )}
              </CardTitle>
              {activeFiltersCount > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearAllFilters}
                  className="h-8 px-2 text-xs"
                >
                  Limpiar
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Date Range */}
            <div className="space-y-2">
              <Label>Fecha desde</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-left font-normal"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dateFrom ? format(dateFrom, "dd/MM/yy", { locale: es }) : "Seleccionar"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar mode="single" selected={dateFrom} onSelect={setDateFrom} />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label>Fecha hasta</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-left font-normal"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dateTo ? format(dateTo, "dd/MM/yy", { locale: es }) : "Seleccionar"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar mode="single" selected={dateTo} onSelect={setDateTo} />
                </PopoverContent>
              </Popover>
            </div>

            {/* Conditional Filters */}
            {(activeReport === "turnos_por_medico" || activeReport === "pacientes_atendidos") && (
              <div className="space-y-2">
                <Label>Médico</Label>
                <Select value={selectedDoctor} onValueChange={setSelectedDoctor}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos</SelectItem>
                    {doctors.map((doctor) => (
                      <SelectItem key={doctor.id} value={doctor.id}>
                        {doctor.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {activeReport === "turnos_por_especialidad" && (
              <div className="space-y-2">
                <Label>Especialidad</Label>
                <Select value={selectedSpecialty} onValueChange={setSelectedSpecialty}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todas</SelectItem>
                    {specialties.map((specialty) => (
                      <SelectItem key={specialty.id} value={specialty.id}>
                        {specialty.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {(activeReport === "turnos_por_medico" || activeReport === "turnos_por_especialidad") && (
              <div className="space-y-2">
                <Label>Estado</Label>
                <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos</SelectItem>
                    {statuses.map((status) => (
                      <SelectItem key={status.id} value={status.id}>
                        {status.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <Button 
              variant="outline" 
              className="w-full" 
              onClick={() => {
                setDateFrom(undefined);
                setDateTo(undefined);
                setSelectedDoctor("all");
                setSelectedSpecialty("all");
                setSelectedStatus("all");
              }}
            >
              Limpiar Filtros
            </Button>

            {/* Export Buttons */}
            <div className="pt-4 border-t space-y-2">
              <Button onClick={() => handleExport("pdf")} className="w-full gap-2">
                <Download className="w-4 h-4" />
                Exportar PDF
              </Button>
              <Button variant="outline" onClick={() => handleExport("csv")} className="w-full gap-2">
                <Download className="w-4 h-4" />
                Exportar CSV
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Right Content - Report Selection and Data */}
        <div className="lg:col-span-3 space-y-4">
          {/* Report Type Selector */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {reports.map((report) => {
              const Icon = report.icon;
              const isActive = activeReport === report.id;
              return (
                <button
                  key={report.id}
                  onClick={() => setActiveReport(report.id)}
                  className={`p-4 rounded-lg border-2 transition-all text-left ${
                    isActive
                      ? "border-pink-500 bg-pink-50 shadow-md dark:border-pink-600 dark:bg-pink-950"
                      : "border-border bg-card hover:border-pink-300 hover:shadow dark:hover:border-pink-700"
                  }`}
                >
                  <div className="flex flex-col items-center text-center gap-2">
                    <div className={`w-12 h-12 rounded-lg ${report.bgColor} flex items-center justify-center`}>
                      <Icon className={`w-6 h-6 ${report.color}`} />
                    </div>
                    <div>
                      <p className={`text-sm font-semibold ${isActive ? "text-foreground" : "text-muted-foreground"}`}>
                        {report.title}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Report Data */}
          {currentReport && (
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle className="text-lg">{currentReport.title}</CardTitle>
              </CardHeader>
              <CardContent>
                {/* Report Data - Estados de Turnos (Pie Chart) */}
                {activeReport === "estados_turnos" && (
                  <div className="space-y-6">
                    {loadingAsistencia ? (
                      <div className="flex items-center justify-center py-12">
                        <Loader2 className="w-8 h-8 animate-spin text-pink-600 dark:text-pink-400" />
                      </div>
                    ) : mockStatusData.length === 0 ? (
                      <div className="text-center py-12 text-muted-foreground">
                        No hay datos para mostrar en el rango de fechas seleccionado
                      </div>
                    ) : (
                    <div className="space-y-6">
                    {/* Main Content: Chart + Legend + Summary */}
                    <div className="flex flex-col lg:flex-row gap-6 items-start">
                      {/* Pie Chart */}
                      <div className="flex-1 flex items-center justify-center">
                        <div className="relative" style={{ width: '500px', height: '500px', maxWidth: '100%' }}>
                          <svg viewBox="-60 -60 220 220" className="w-full h-full">
                            {(() => {
                              let currentAngle = 0;
                              return mockStatusData.map((item, index) => {
                                const angle = (item.porcentaje / 100) * 360;
                                const startAngle = currentAngle;
                                currentAngle += angle;
                                
                                const startRad = (startAngle * Math.PI) / 180;
                                const endRad = (currentAngle * Math.PI) / 180;
                                
                                const radius = 45;
                                const x1 = 50 + radius * Math.cos(startRad);
                                const y1 = 50 + radius * Math.sin(startRad);
                                const x2 = 50 + radius * Math.cos(endRad);
                                const y2 = 50 + radius * Math.sin(endRad);
                                
                                const largeArc = angle > 180 ? 1 : 0;
                                
                                const pathData = [
                                  `M 50 50`,
                                  `L ${x1} ${y1}`,
                                  `A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2}`,
                                  `Z`
                                ].join(' ');
                                
                                const colorMap: Record<string, string> = {
                                  'bg-emerald-500': '#10b981',
                                  'bg-pink-500': '#ec4899',
                                  'bg-amber-500': '#f59e0b',
                                  'bg-red-500': '#ef4444',
                                  'bg-gray-500': '#6b7280',
                                };
                                
                                // Calculate label positions
                                const midAngle = (startAngle + currentAngle) / 2;
                                const midRad = (midAngle * Math.PI) / 180;
                                
                                // Percentage inside slice
                                const percentLabelX = 50 + 25 * Math.cos(midRad);
                                const percentLabelY = 50 + 25 * Math.sin(midRad);
                                
                                // State name outside slice
                                const stateLabelX = 50 + 65 * Math.cos(midRad);
                                const stateLabelY = 50 + 65 * Math.sin(midRad);
                                
                                return (
                                  <g key={index}>
                                    <path
                                      d={pathData}
                                      fill={colorMap[item.color] || '#6b7280'}
                                      className="transition-all hover:opacity-90"
                                    />
                                    {/* Percentage label inside slice */}
                                    <text
                                      x={percentLabelX}
                                      y={percentLabelY}
                                      style={{
                                        fontSize: '8px',
                                        fill: 'white',
                                        fontWeight: 'bold',
                                        textAnchor: 'middle',
                                        dominantBaseline: 'middle',
                                      }}
                                    >
                                      {item.porcentaje}%
                                    </text>
                                    {/* State name outside slice */}
                                    <text
                                      x={stateLabelX}
                                      y={stateLabelY}
                                      style={{
                                        fontSize: '7px',
                                        fill: '#374151',
                                        fontWeight: '600',
                                        textAnchor: 'middle',
                                        dominantBaseline: 'middle',
                                      }}
                                    >
                                      {item.estado}
                                    </text>
                                  </g>
                                );
                              });
                            })()}
                          </svg>
                        </div>
                      </div>

                      {/* Right Side: Legend + Summary */}
                      <div className="w-full lg:w-72 flex-shrink-0 space-y-4">
                        {/* Legend */}
                        <div className="space-y-3">
                          {mockStatusData.map((item) => (
                            <div key={item.estado} className="flex items-center gap-3 p-3 rounded-lg border">
                              <div className={`w-4 h-4 rounded ${item.color} flex-shrink-0`} />
                              <div className="flex-1">
                                <p className="text-sm font-semibold">{item.estado}</p>
                                <p className="text-xs text-muted-foreground">{item.cantidad} turnos • {item.porcentaje}%</p>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Total Summary */}
                        <div className="space-y-3 pt-4 border-t">
                          <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                            <span className="text-sm text-muted-foreground">Total Turnos</span>
                            <span className="text-xl font-bold">{asistenciaData?.total || 0}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  )}
                </div>
              )}

                {/* Report Data - Turnos por Médico */}
                {activeReport === "turnos_por_medico" && (
                  <div className="space-y-4">
                    {loadingTurnosMedico ? (
                      <div className="flex items-center justify-center py-12">
                        <Loader2 className="w-8 h-8 animate-spin text-pink-600 dark:text-pink-400" />
                      </div>
                    ) : turnosPorMedicoAgrupados.length === 0 ? (
                      <div className="text-center py-12 text-muted-foreground">
                        No hay datos para mostrar en el rango de fechas seleccionado
                      </div>
                    ) : (
                    <div className="space-y-4">
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b bg-muted">
                            <th className="px-4 py-3 text-left text-sm font-medium">Médico</th>
                            <th className="px-4 py-3 text-right text-sm font-medium">Total Turnos</th>
                          </tr>
                        </thead>
                        <tbody>
                          {turnosPorMedicoAgrupados.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((row, idx) => (
                            <tr key={idx} className="border-b hover:bg-muted/50">
                              <td className="px-4 py-3 text-sm font-medium">{row.medico}</td>
                              <td className="px-4 py-3 text-sm text-right font-semibold">{row.total}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {/* Pagination */}
                    {turnosPorMedicoAgrupados.length > itemsPerPage && (
                      <div className="flex items-center justify-between pt-4 border-t">
                        <p className="text-sm text-muted-foreground">
                          Página {currentPage} de {Math.ceil(turnosPorMedicoAgrupados.length / itemsPerPage)} ({turnosPorMedicoAgrupados.length} resultados)
                        </p>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                            disabled={currentPage === 1}
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentPage(p => Math.min(Math.ceil(turnosPorMedicoAgrupados.length / itemsPerPage), p + 1))}
                            disabled={currentPage === Math.ceil(turnosPorMedicoAgrupados.length / itemsPerPage)}
                          >
                            <ChevronRight className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                  )}
                </div>
              )}

                {/* Report Data - Pacientes Atendidos */}
                {activeReport === "pacientes_atendidos" && (
                  <div className="space-y-4">
                    {loadingPacientes ? (
                      <div className="flex items-center justify-center py-12">
                        <Loader2 className="w-8 h-8 animate-spin text-pink-600 dark:text-pink-400" />
                      </div>
                    ) : !pacientesData || pacientesData.length === 0 ? (
                      <div className="text-center py-12 text-muted-foreground">
                        No hay datos para mostrar en el rango de fechas seleccionado
                      </div>
                    ) : (
                    <div className="space-y-4">
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b bg-muted">
                            <th className="px-4 py-3 text-left text-sm font-medium">Paciente</th>
                            <th className="px-4 py-3 text-left text-sm font-medium">DNI</th>
                          </tr>
                        </thead>
                        <tbody>
                          {pacientesData.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((row, idx) => (
                            <tr key={idx} className="border-b hover:bg-muted/50">
                              <td className="px-4 py-3 text-sm font-medium">{row.paciente}</td>
                              <td className="px-4 py-3 text-sm text-muted-foreground">{row.nro_documento}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {/* Pagination */}
                    {pacientesData.length > itemsPerPage && (
                      <div className="flex items-center justify-between pt-4 border-t">
                        <p className="text-sm text-muted-foreground">
                          Página {currentPage} de {Math.ceil(pacientesData.length / itemsPerPage)} ({pacientesData.length} resultados)
                        </p>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                            disabled={currentPage === 1}
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentPage(p => Math.min(Math.ceil(pacientesData.length / itemsPerPage), p + 1))}
                            disabled={currentPage === Math.ceil(pacientesData.length / itemsPerPage)}
                          >
                            <ChevronRight className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                  )}
                </div>
              )}

                {/* Report Data - Turnos por Especialidad */}
                {activeReport === "turnos_por_especialidad" && (
                  <div className="space-y-4">
                    {loadingTurnosEsp ? (
                      <div className="flex items-center justify-center py-12">
                        <Loader2 className="w-8 h-8 animate-spin text-pink-600 dark:text-pink-400" />
                      </div>
                    ) : !turnosPorEspecialidadData || turnosPorEspecialidadData.length === 0 ? (
                      <div className="text-center py-12 text-muted-foreground">
                        No hay datos para mostrar en el rango de fechas seleccionado
                      </div>
                    ) : (
                    <div className="space-y-4">
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b bg-muted">
                            <th className="px-4 py-3 text-left text-sm font-medium">Especialidad</th>
                            <th className="px-4 py-3 text-right text-sm font-medium">Total Turnos</th>
                          </tr>
                        </thead>
                        <tbody>
                          {turnosPorEspecialidadData.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((row, idx) => {
                            return (
                              <tr key={idx} className="border-b hover:bg-muted/50">
                                <td className="px-4 py-3 text-sm font-medium">{row.especialidad}</td>
                                <td className="px-4 py-3 text-sm text-right font-semibold">{row.turnos_count}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                    {/* Pagination */}
                    {turnosPorEspecialidadData.length > itemsPerPage && (
                      <div className="flex items-center justify-between pt-4 border-t">
                        <p className="text-sm text-muted-foreground">
                          Página {currentPage} de {Math.ceil(turnosPorEspecialidadData.length / itemsPerPage)} ({turnosPorEspecialidadData.length} resultados)
                        </p>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                            disabled={currentPage === 1}
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentPage(p => Math.min(Math.ceil(turnosPorEspecialidadData.length / itemsPerPage), p + 1))}
                            disabled={currentPage === Math.ceil(turnosPorEspecialidadData.length / itemsPerPage)}
                          >
                            <ChevronRight className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                  )}
                </div>
              )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
      </div>
    </div>
  );
}
