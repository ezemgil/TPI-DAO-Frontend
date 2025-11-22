import { useState, useMemo, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { StatusBadge } from "@/components/StatusBadge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useDebounce } from "@/hooks/use-debounce";
import { useTurnos } from "@/hooks/queries/useTurnos";
import { useConfirmarTurno, useCancelarTurno, useMarkReprogramadoTurno, useAtenderTurno } from "@/hooks/mutations/useTurnoMutations";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { NewAppointmentModal } from "@/components/modals/NewAppointmentModal";
import { NewPrescriptionModal } from "@/components/modals/NewPrescriptionModal";
import { RescheduleModal } from "@/components/modals/RescheduleModal";
import { Plus, Search, Filter, ChevronUp, ChevronDown, ChevronsUpDown, ChevronLeft, ChevronRight, Eye, Edit, Loader2, Calendar as CalendarIcon, Clock, User, Stethoscope, FileText, X } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Turno, getEstadoColor } from "@/api/types";

type SortDirection = "asc" | "desc" | null;

type SortField = "fecha" | "hora" | "paciente" | "medico" | "estado";

export default function Appointments() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearchTerm = useDebounce(searchTerm, 300);
  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(24);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterSpecialty, setFilterSpecialty] = useState<string>("all");
  const [filterDateFrom, setFilterDateFrom] = useState<Date | undefined>(undefined);
  const [filterDateTo, setFilterDateTo] = useState<Date | undefined>(undefined);
  const [filterTimeFrom, setFilterTimeFrom] = useState<string>("00:00");
  const [filterTimeTo, setFilterTimeTo] = useState<string>("23:59");
  const [selectedAppointment, setSelectedAppointment] = useState<Turno | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isNewAppointmentModalOpen, setIsNewAppointmentModalOpen] = useState(false);
  const [preselectedPacienteId, setPreselectedPacienteId] = useState<number | undefined>(undefined);
  const [activeView, setActiveView] = useState<"upcoming" | "history">("upcoming");

  // Estados para edición
  const [isEditAppointmentModalOpen, setIsEditAppointmentModalOpen] = useState(false);
  const [selectedAppointmentForEdit, setSelectedAppointmentForEdit] = useState<Turno | null>(null);

  // Estados para cancelación
  const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false);
  const [appointmentToCancel, setAppointmentToCancel] = useState<Turno | null>(null);

  // Estados para recetas
  const [isNewPrescriptionModalOpen, setIsNewPrescriptionModalOpen] = useState(false);
  const [selectedAppointmentForPrescription, setSelectedAppointmentForPrescription] = useState<number | undefined>(undefined);
  const [appointmentDataForPrescription, setAppointmentDataForPrescription] = useState<Turno | null>(null);

  // Estados para reprogramar
  const [isRescheduleModalOpen, setIsRescheduleModalOpen] = useState(false);
  const [appointmentToReschedule, setAppointmentToReschedule] = useState<Turno | null>(null);

  // Queries (use server pagination to get totals/pages)
  const effectivePerPage = activeView === "upcoming" ? 1000 : itemsPerPage;
  const effectivePage = activeView === "upcoming" ? 1 : currentPage;
  const { data: turnosData, isLoading, error } = useTurnos({ 
    page: effectivePage, 
    per_page: effectivePerPage 
  });
  // const { data: estadosData } = useEstadosTurno(); // Comentado hasta crear endpoint en backend

  // Mutations
  const cancelarTurnoMutation = useCancelarTurno();
  const confirmarTurnoMutation = useConfirmarTurno();
  const reprogramarTurnoMutation = useMarkReprogramadoTurno();
  const atenderTurnoMutation = useAtenderTurno();

  const allAppointments: Turno[] = turnosData?.items || [];
  const totalFromApi = turnosData?.total || 0;

  useEffect(() => {
    const nuevo = searchParams.get('nuevo');
    const pacienteId = searchParams.get('paciente');
    const turnoId = searchParams.get('turno');
    
    if (nuevo === 'true') {
      setIsNewAppointmentModalOpen(true);
      
      // Si hay un paciente preseleccionado, guardarlo
      if (pacienteId) {
        setPreselectedPacienteId(parseInt(pacienteId));
      }
      
      // Limpiar los parámetros de la URL
      searchParams.delete('nuevo');
      searchParams.delete('paciente');
      setSearchParams(searchParams);
    }
    
    // Si hay un turno seleccionado desde el dashboard
    if (turnoId && allAppointments.length > 0) {
      const turno = allAppointments.find(t => t.id_turno === parseInt(turnoId));
      if (turno) {
        setSelectedAppointment(turno);
        setIsDialogOpen(true);
        
        // Limpiar el parámetro de la URL
        searchParams.delete('turno');
        setSearchParams(searchParams);
      }
    }
  }, [searchParams, setSearchParams, allAppointments]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      if (sortDirection === "asc") {
        setSortDirection("desc");
      } else if (sortDirection === "desc") {
        setSortDirection(null);
        setSortField(null);
      }
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const getSortIcon = (field: SortField) => {
    if (sortField !== field) return <ChevronsUpDown className="w-3.5 h-3.5 ml-1 opacity-40" />;
    if (sortDirection === "asc") return <ChevronUp className="w-3.5 h-3.5 ml-1" />;
    if (sortDirection === "desc") return <ChevronDown className="w-3.5 h-3.5 ml-1" />;
    return <ChevronsUpDown className="w-3.5 h-3.5 ml-1 opacity-40" />;
  };

  // Filtrar y ordenar
  const filteredAndSortedAppointments = useMemo(() => {
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0]; // Format: "YYYY-MM-DD"
    const nowTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`; // HH:MM
    
    const filtered = allAppointments.filter(
      (apt) => {
        // Parse appointment date more robustly
        const aptDateStr = apt.fecha; // Format: "YYYY-MM-DD"
        
        // For upcoming: appointments for today with time >= now, or future dates, AND status is not Cancelado/Ausente/Atendido
        // For history: appointment date is before today, or today's but already passed, or status is Cancelado/Ausente/Atendido
        const isCompleted = apt.estado?.nombre === "Cancelado" || apt.estado?.nombre === "Ausente" || apt.estado?.nombre === "Atendido";
        // Normalize appointment time to HH:MM
        const aptTime = (apt.hora || '').slice(0,5);
        // Upcoming only for today >= now or future dates
        const isUpcoming = (aptDateStr > todayStr || (aptDateStr === todayStr && aptTime >= nowTime)) && !isCompleted;
        const matchesView = activeView === "upcoming" ? isUpcoming : !isUpcoming;
        
        if (!matchesView) return false;
        
        // Búsqueda por texto (paciente, médico, documento)
        const matchesSearch = 
          (apt.paciente?.nombre?.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ?? false) ||
          (apt.paciente?.apellido?.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ?? false) ||
          (apt.medico?.nombre?.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ?? false) ||
          (apt.medico?.apellido?.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ?? false) ||
          (apt.paciente?.nro_documento?.includes(debouncedSearchTerm) ?? false);
        
        // Filtro por estado
        const matchesStatus = filterStatus === "all" || apt.estado.nombre === filterStatus;
        
        // Filtro por especialidad (especialidades viene como string separado por comas)
        const medicoEspecialidades = apt.medico.especialidades || '';
        const matchesSpecialty = filterSpecialty === "all" || 
          medicoEspecialidades.includes(filterSpecialty);
        
        // Filtro de fecha
        const matchesDateFrom = !filterDateFrom || aptDateStr >= filterDateFrom.toISOString().split('T')[0];
        const matchesDateTo = !filterDateTo || aptDateStr <= filterDateTo.toISOString().split('T')[0];
        
        // Filtro de hora
        const aptTimeForFilters = (apt.hora || '').slice(0,5);
        const matchesTimeFrom = filterTimeFrom === "00:00" || aptTimeForFilters >= filterTimeFrom;
        const matchesTimeTo = filterTimeTo === "23:59" || aptTimeForFilters <= filterTimeTo;

        return matchesSearch && matchesStatus && matchesSpecialty && 
               matchesDateFrom && matchesDateTo && matchesTimeFrom && matchesTimeTo;
      }
    );

    if (sortField && sortDirection) {
      filtered.sort((a, b) => {
        let aValue: string | number;
        let bValue: string | number;

        switch (sortField) {
          case "fecha":
            aValue = a.fecha;
            bValue = b.fecha;
            break;
          case "hora":
            aValue = a.hora;
            bValue = b.hora;
            break;
          case "paciente":
            aValue = `${a.paciente?.apellido || ''} ${a.paciente?.nombre || ''}`.trim();
            bValue = `${b.paciente?.apellido || ''} ${b.paciente?.nombre || ''}`.trim();
            break;
          case "medico":
            aValue = `${a.medico?.apellido || ''} ${a.medico?.nombre || ''}`.trim();
            bValue = `${b.medico?.apellido || ''} ${b.medico?.nombre || ''}`.trim();
            break;
          case "estado":
            aValue = a.estado.nombre;
            bValue = b.estado.nombre;
            break;
          default:
            return 0;
        }

        if (aValue < bValue) return sortDirection === "asc" ? -1 : 1;
        if (aValue > bValue) return sortDirection === "asc" ? 1 : -1;
        return 0;
      });
    }

    return filtered;
  }, [allAppointments, debouncedSearchTerm, sortField, sortDirection, filterStatus, filterSpecialty, filterDateFrom, filterDateTo, filterTimeFrom, filterTimeTo, activeView]);

  // Pagination: use API totals/pages but keep client filtering on current page items
  const totalPages = Math.max(1, Math.ceil((totalFromApi || 0) / itemsPerPage));
  const paginatedAppointments = filteredAndSortedAppointments.slice(
    0, // filteredAndSortedAppointments already contains only current page items from API
    itemsPerPage
  );

  const activeFiltersCount = [
    filterStatus !== "all",
    filterSpecialty !== "all",
    filterDateFrom !== undefined,
    filterDateTo !== undefined,
    filterTimeFrom !== "00:00",
    filterTimeTo !== "23:59"
  ].filter(Boolean).length;

  // Obtener especialidades únicas de los médicos
  const uniqueSpecialties = useMemo(() => {
    const specs = new Set<string>();
    allAppointments.forEach(apt => {
      if (apt.medico?.especialidades) {
        // especialidades es un string separado por comas
        const especialidadesArray = apt.medico.especialidades.split(', ');
        especialidadesArray.forEach(esp => specs.add(esp.trim()));
      }
    });
    return Array.from(specs);
  }, [allAppointments]);

  const getSpecialtyColor = (specialty: string) => {
    const colors: Record<string, string> = {
      "Cardiología": "bg-pink-100 dark:bg-pink-950 text-pink-700 dark:text-pink-300 border-pink-200 dark:border-pink-800",
      "Traumatología": "bg-pink-200 dark:bg-pink-900 text-pink-800 dark:text-pink-200 border-pink-300 dark:border-pink-700",
      "Clínica Médica": "bg-pink-50 dark:bg-pink-950/50 text-pink-600 dark:text-pink-400 border-pink-100 dark:border-pink-900",
      "Pediatría": "bg-pink-100 dark:bg-pink-950 text-pink-700 dark:text-pink-300 border-pink-200 dark:border-pink-800",
      "Dermatología": "bg-pink-200 dark:bg-pink-900 text-pink-800 dark:text-pink-200 border-pink-300 dark:border-pink-700",
    };
    return colors[specialty] || "bg-pink-100 dark:bg-pink-950 text-pink-700 dark:text-pink-300 border-pink-200 dark:border-pink-800";
  };

  const handleAppointmentClick = (appointment: Turno) => {
    setSelectedAppointment(appointment);
    setIsDialogOpen(true);
  };

  const canCancelAppointment = (appointment: Turno) => {
    const estado = appointment.estado?.nombre;
    return estado === "Pendiente" || estado === "Confirmado" || estado === "Reprogramado";
  };

  const canConfirmAppointment = (appointment: Turno) => {
    const estado = appointment.estado?.nombre;
    return estado === "Pendiente";
  };

  const canRescheduleAppointment = (appointment: Turno) => {
    const estado = appointment.estado?.nombre;
    return estado === "Pendiente" || estado === "Confirmado";
  };

  const canAttendAppointment = (appointment: Turno) => {
    const estado = appointment.estado?.nombre;
    return estado === "Confirmado" || estado === "Reprogramado";
  };

  const canEditAppointment = (appointment: Turno) => {
    const estado = appointment.estado?.nombre;
    // Do not allow editing if appointment is Cancelado or Ausente
    return estado !== "Cancelado" && estado !== "Ausente";
  };

  const handleCancelAppointment = (appointment: Turno) => {
    setAppointmentToCancel(appointment);
    setIsCancelDialogOpen(true);
  };

  const handleConfirmAppointment = async (appointment: Turno) => {
    try {
      await confirmarTurnoMutation.mutateAsync(appointment.id_turno);
    } catch (error) {
      console.error('Error al confirmar turno:', error);
      // El error ya se muestra con toast en el hook
    }
  };

  const handleRescheduleAppointment = async (appointment: Turno) => {
    setAppointmentToReschedule(appointment);
    setIsRescheduleModalOpen(true);
  };

  const handleAttendAppointment = async (appointment: Turno) => {
    try {
      await atenderTurnoMutation.mutateAsync(appointment.id_turno);
    } catch (error) {
      console.error('Error al marcar como atendido:', error);
      // El error ya se muestra con toast en el hook
    }
  };

  const handleCreatePrescription = (appointment: Turno) => {
    setSelectedAppointmentForPrescription(appointment.id_turno);
    setAppointmentDataForPrescription(appointment);
    setIsNewPrescriptionModalOpen(true);
  };

  const confirmCancelAppointment = async () => {
    if (!appointmentToCancel) return;
    try {
      await cancelarTurnoMutation.mutateAsync(appointmentToCancel.id_turno);
      setIsCancelDialogOpen(false);
      setAppointmentToCancel(null);
    } catch (error) {
      console.error('Error al cancelar turno:', error);
      // El error ya se muestra con toast en el hook
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-pink-50/20 dark:to-pink-950/10">
      <div className="container mx-auto p-6 space-y-6 max-w-7xl">
        {/* Header */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Turnos</h1>
              <p className="text-sm text-muted-foreground mt-1">
                Administración de citas y consultas médicas
              </p>
            </div>
            <Button size="sm" className="gap-2" onClick={() => setIsNewAppointmentModalOpen(true)}>
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Nuevo Turno</span>
            </Button>
          </div>

          {/* Tabs para cambiar vista */}
          <Tabs value={activeView} onValueChange={(v) => { setActiveView(v as "upcoming" | "history"); setCurrentPage(1); }} className="w-full">
            <TabsList className="grid w-full max-w-md grid-cols-2">
              <TabsTrigger value="upcoming" className="gap-2">
                <CalendarIcon className="w-4 h-4" />
                Próximos
              </TabsTrigger>
              <TabsTrigger value="history" className="gap-2">
                <FileText className="w-4 h-4" />
                Historial
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

      {/* Búsqueda y Filtros - Compact Design */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          <Input
            placeholder="Buscar por paciente, médico o documento..."
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
            className="pl-9 h-10"
            disabled={isLoading}
          />
        </div>

        <Popover open={isFilterOpen} onOpenChange={setIsFilterOpen}>
          <PopoverTrigger asChild>
            <Button 
              variant="outline" 
              className="gap-2 h-10" 
              disabled={isLoading}
            >
              <Filter className="w-4 h-4" />
              Filtros
              {activeFiltersCount > 0 && (
                <Badge variant="default" className="ml-1 h-5 min-w-5 px-1 text-xs">
                  {activeFiltersCount}
                </Badge>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-80" align="end">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-semibold text-sm">Filtros avanzados</h4>
                {activeFiltersCount > 0 && (
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => {
                      setFilterStatus("all");
                      setFilterSpecialty("all");
                      setFilterDateFrom(undefined);
                      setFilterDateTo(undefined);
                      setFilterTimeFrom("00:00");
                      setFilterTimeTo("23:59");
                      setCurrentPage(1);
                    }}
                    className="h-auto p-1 text-xs"
                  >
                    Limpiar
                  </Button>
                )}
              </div>              <div className="space-y-3">
                <div className="space-y-2">
                  <Label className="text-xs font-medium">Estado</Label>
                  <Select value={filterStatus} onValueChange={(v) => { setFilterStatus(v); setCurrentPage(1); }}>
                    <SelectTrigger className="h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos</SelectItem>
                      <SelectItem value="Pendiente">Pendiente</SelectItem>
                      <SelectItem value="Confirmado">Confirmado</SelectItem>
                      <SelectItem value="Cancelado">Cancelado</SelectItem>
                      <SelectItem value="Ausente">Ausente</SelectItem>
                      <SelectItem value="Reprogramado">Reprogramado</SelectItem>
                      <SelectItem value="Atendido">Atendido</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-xs font-medium">Especialidad</Label>
                  <Select value={filterSpecialty} onValueChange={(v) => { setFilterSpecialty(v); setCurrentPage(1); }}>
                    <SelectTrigger className="h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todas</SelectItem>
                      {uniqueSpecialties.map((specialty) => (
                        <SelectItem key={specialty} value={specialty}>
                          {specialty}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-xs font-medium">Rango de fechas</Label>
                  <div className="grid grid-cols-2 gap-2">
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className="h-9 justify-start text-left font-normal text-xs"
                        >
                          {filterDateFrom ? format(filterDateFrom, "dd/MM/yy", { locale: es }) : "Desde"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={filterDateFrom}
                          onSelect={(date) => {
                            setFilterDateFrom(date);
                            setCurrentPage(1);
                          }}
                          locale={es}
                          disabled={(date) => filterDateTo ? date > filterDateTo : false}
                        />
                      </PopoverContent>
                    </Popover>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className="h-9 justify-start text-left font-normal text-xs"
                        >
                          {filterDateTo ? format(filterDateTo, "dd/MM/yy", { locale: es }) : "Hasta"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={filterDateTo}
                          onSelect={(date) => {
                            setFilterDateTo(date);
                            setCurrentPage(1);
                          }}
                          locale={es}
                          disabled={(date) => filterDateFrom ? date < filterDateFrom : false}
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-xs font-medium">Rango horario</Label>
                  <div className="grid grid-cols-2 gap-2">
                    <Select 
                      value={filterTimeFrom} 
                      onValueChange={(v) => { 
                        setFilterTimeFrom(v); 
                        setCurrentPage(1); 
                      }}
                    >
                      <SelectTrigger className="h-9">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Array.from({ length: 24 }, (_, i) => {
                          const hour = i.toString().padStart(2, '0');
                          return (
                            <SelectItem key={hour} value={`${hour}:00`}>
                              {hour}:00
                            </SelectItem>
                          );
                        })}
                      </SelectContent>
                    </Select>
                    <Select 
                      value={filterTimeTo} 
                      onValueChange={(v) => { 
                        setFilterTimeTo(v); 
                        setCurrentPage(1); 
                      }}
                    >
                      <SelectTrigger className="h-9">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Array.from({ length: 24 }, (_, i) => {
                          const hour = i.toString().padStart(2, '0');
                          const disabled = filterDateFrom && filterDateTo && 
                            filterDateFrom.toDateString() === filterDateTo.toDateString() &&
                            `${hour}:00` < filterTimeFrom;
                          return (
                            <SelectItem 
                              key={hour} 
                              value={`${hour}:00`}
                              disabled={disabled}
                            >
                              {hour}:00
                            </SelectItem>
                          );
                        })}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </div>
          </PopoverContent>
        </Popover>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <Loader2 className="w-12 h-12 mx-auto mb-4 animate-spin text-pink-600 dark:text-pink-400" />
            <p className="text-sm text-muted-foreground">Cargando turnos...</p>
          </div>
        </div>
      )}

      {/* Error State */}
      {error && (
        <Card className="border-dashed border-destructive/50">
          <CardContent className="py-12">
            <div className="text-center">
              <p className="text-sm text-destructive font-medium">Error al cargar turnos</p>
              <p className="text-xs text-muted-foreground mt-1">{error.message}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Desktop Table */}
      {!isLoading && !error && (
        <>
          <Card className="hidden lg:block overflow-hidden">
            <CardContent className="p-0">
              {/* Table Header */}
              <div className="grid grid-cols-12 gap-4 px-6 py-3 bg-muted/50 border-b font-semibold text-xs text-muted-foreground">
                    <button
                      onClick={() => handleSort("fecha")}
                      className="col-span-2 flex items-center hover:text-foreground transition-colors text-left"
                    >
                      Fecha
                      {getSortIcon("fecha")}
                    </button>
                    <button
                      onClick={() => handleSort("hora")}
                      className="col-span-1 flex items-center hover:text-foreground transition-colors text-left"
                    >
                      Hora
                      {getSortIcon("hora")}
                    </button>
                    <button
                      onClick={() => handleSort("paciente")}
                      className="col-span-3 flex items-center hover:text-foreground transition-colors text-left"
                    >
                      Paciente
                      {getSortIcon("paciente")}
                    </button>
                    <button
                      onClick={() => handleSort("medico")}
                      className="col-span-2 flex items-center hover:text-foreground transition-colors text-left"
                    >
                      Médico
                      {getSortIcon("medico")}
                    </button>
                    <div className="col-span-1 text-center">Especialidad</div>
                    <button
                      onClick={() => handleSort("estado")}
                      className="col-span-2 flex items-center justify-center hover:text-foreground transition-colors"
                    >
                      Estado
                      {getSortIcon("estado")}
                    </button>
                    <div className="col-span-1 text-center">Acciones</div>
                  </div>

              {/* Table Rows */}
              {paginatedAppointments.map((appointment) => (
                <div
                  key={appointment.id_turno}
                  className="grid grid-cols-12 gap-4 px-6 py-3 border-b last:border-b-0 hover:bg-muted/50 transition-colors items-center group cursor-pointer"
                  onClick={() => handleAppointmentClick(appointment)}
                >
                      <div className="col-span-2 font-medium text-sm">
                        {new Date(appointment.fecha).toLocaleDateString("es-AR", { day: '2-digit', month: '2-digit', year: '2-digit' })}
                      </div>
                      <div className="col-span-1 text-sm">{appointment.hora}</div>
                      <div className="col-span-3">
                        <p className="font-medium text-sm">
                          {appointment.paciente ? `${appointment.paciente.apellido}, ${appointment.paciente.nombre}` : 'Paciente no disponible'}
                        </p>
                      </div>
                      <div className="col-span-2">
                        <p className="text-sm">Dr. {appointment.medico?.apellido || 'Médico no disponible'}</p>
                      </div>
                      <div className="col-span-1 flex justify-center">
                        {appointment.especialidad ? (
                          <Badge variant="secondary" className="text-xs">
                            {appointment.especialidad.nombre}
                          </Badge>
                        ) : (
                          <span className="text-xs text-muted-foreground">-</span>
                        )}
                      </div>
                      <div className="col-span-2 flex justify-center">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${appointment.estado ? getEstadoColor(appointment.estado.nombre) : 'bg-gray-100 text-gray-800'}`}>
                          {appointment.estado?.nombre || 'Sin estado'}
                        </span>
                      </div>
                  <div className="col-span-1 flex items-center justify-center gap-1">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAppointmentClick(appointment);
                      }}
                      className="h-8 px-2"
                    >
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedAppointmentForEdit(appointment);
                        setIsEditAppointmentModalOpen(true);
                      }}
                      className="h-8 px-2"
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    {canConfirmAppointment(appointment) && (
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleConfirmAppointment(appointment);
                        }}
                        className="h-8 px-2 text-green-600 hover:bg-green-50 hover:text-green-700"
                        disabled={confirmarTurnoMutation.isPending}
                      >
                        ✓
                      </Button>
                    )}
                    {canRescheduleAppointment(appointment) && (
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRescheduleAppointment(appointment);
                        }}
                        className="h-8 px-2 text-blue-600 hover:bg-blue-50 hover:text-blue-700"
                        disabled={reprogramarTurnoMutation.isPending}
                      >
                        ↻
                      </Button>
                    )}
                    {canCancelAppointment(appointment) && (
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCancelAppointment(appointment);
                        }}
                        className="h-8 px-2 text-destructive hover:bg-destructive hover:text-destructive-foreground"
                        disabled={cancelarTurnoMutation.isPending}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}

              {paginatedAppointments.length === 0 && (
                <div className="text-center py-16 text-muted-foreground">
                  <div className="mx-auto w-16 h-16 mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                    <CalendarIcon className="w-8 h-8 text-primary" />
                  </div>
                  <p className="text-lg font-medium mb-2">No se encontraron turnos</p>
                  <p className="text-sm max-w-md mx-auto">
                    {allAppointments?.length === 0 
                      ? "No hay turnos registrados en el sistema" 
                      : "Intenta ajustar los filtros de búsqueda para ver más resultados"}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Mobile Cards */}
          <div className="lg:hidden space-y-3">
            {paginatedAppointments.map((appointment) => (
              <Card 
                key={appointment.id_turno} 
                className="group hover:shadow-md transition-all duration-200 hover:border-pink-300 dark:hover:border-pink-700 cursor-pointer"
                onClick={() => handleAppointmentClick(appointment)}
              >
                <CardContent className="p-4 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <p className="font-medium text-sm truncate">
                            {appointment.paciente ? `${appointment.paciente.apellido}, ${appointment.paciente.nombre}` : 'Paciente no disponible'}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            DNI: {appointment.paciente?.nro_documento || 'N/A'}
                          </p>
                        </div>
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${appointment.estado ? getEstadoColor(appointment.estado.nombre) : 'bg-gray-100 text-gray-800'}`}>
                          {appointment.estado?.nombre || 'Sin estado'}
                        </span>
                      </div>
                      <div className="space-y-1 text-xs">
                        <div className="flex items-center gap-1.5">
                          <span className="text-muted-foreground min-w-[70px]">Fecha:</span>
                          <span className="font-medium">{new Date(appointment.fecha).toLocaleDateString("es-AR")} - {appointment.hora}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-muted-foreground min-w-[70px]">Médico:</span>
                          <span>Dr. {appointment.medico?.apellido || 'No disponible'}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-muted-foreground min-w-[70px]">Especialidad:</span>
                          <span>
                            {appointment.especialidad?.nombre || 'No especificada'}
                          </span>
                        </div>
                      </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 h-8 text-xs gap-1.5"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAppointmentClick(appointment);
                      }}
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </Button>
                    {canEditAppointment(appointment) ? (
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1 h-8 text-xs gap-1.5"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedAppointmentForEdit(appointment);
                          setIsEditAppointmentModalOpen(true);
                        }}
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </Button>
                    ) : (
                      <Button variant="outline" size="sm" className="flex-1 h-8 text-xs gap-1.5 opacity-60 cursor-not-allowed" disabled>
                        <Edit className="w-3.5 h-3.5" />
                      </Button>
                    )}
                    {canConfirmAppointment(appointment) && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1 h-8 text-xs gap-1.5 text-green-600 hover:bg-green-50 hover:text-green-700"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleConfirmAppointment(appointment);
                        }}
                        disabled={confirmarTurnoMutation.isPending}
                      >
                        ✓
                      </Button>
                    )}
                    {canRescheduleAppointment(appointment) && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1 h-8 text-xs gap-1.5 text-blue-600 hover:bg-blue-50 hover:text-blue-700"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRescheduleAppointment(appointment);
                        }}
                        disabled={reprogramarTurnoMutation.isPending}
                      >
                        ↻
                      </Button>
                    )}
                    {canCancelAppointment(appointment) && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1 h-8 text-xs gap-1.5 text-destructive hover:bg-destructive hover:text-destructive-foreground"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCancelAppointment(appointment);
                        }}
                        disabled={cancelarTurnoMutation.isPending}
                      >
                        <X className="w-3.5 h-3.5" />
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}

            {paginatedAppointments.length === 0 && (
              <Card className="border-dashed">
                <CardContent className="py-16">
                  <div className="text-center text-muted-foreground">
                    <p className="text-lg font-medium mb-2">No se encontraron turnos</p>
                    <p className="text-sm">Intenta ajustar los filtros de búsqueda</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Pagination - Sticky and Enhanced */}
          {filteredAndSortedAppointments.length > 0 && (
            <div className="flex items-center justify-center sm:justify-between gap-4 pt-4 sticky bottom-0 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 pb-4 border-t mt-4">
              <div className="hidden sm:flex items-center gap-4">
                <p className="text-sm text-muted-foreground">
                  Página {currentPage} de {totalPages} • {filteredAndSortedAppointments.length} turnos
                </p>
                <div className="flex items-center gap-2">
                  <Label className="text-xs whitespace-nowrap text-muted-foreground">Por página:</Label>
                  <Select 
                    value={itemsPerPage.toString()} 
                    onValueChange={(value) => {
                      setItemsPerPage(Number(value));
                      setCurrentPage(1);
                    }}
                  >
                    <SelectTrigger className="h-8 w-16 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="12">12</SelectItem>
                      <SelectItem value="24">24</SelectItem>
                      <SelectItem value="48">48</SelectItem>
                      <SelectItem value="96">96</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="h-9"
                >
                  <ChevronLeft className="w-4 h-4 sm:mr-1" />
                  <span className="hidden sm:inline">Anterior</span>
                </Button>
                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }
                    return (
                      <Button
                        key={pageNum}
                        variant={currentPage === pageNum ? "default" : "outline"}
                        size="sm"
                        onClick={() => setCurrentPage(pageNum)}
                        className="h-9 w-9 p-0"
                      >
                        {pageNum}
                      </Button>
                    );
                  })}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="h-9"
                >
                  <span className="hidden sm:inline">Siguiente</span>
                  <ChevronRight className="w-4 h-4 sm:ml-1" />
                </Button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Modal de Detalles del Turno */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
          <DialogHeader showBackButton={true} onBack={() => setIsDialogOpen(false)}>
            <DialogTitle className="text-xl">Detalles del Turno</DialogTitle>
            <DialogDescription>
              Información completa del turno médico #{selectedAppointment?.id_turno}
            </DialogDescription>
          </DialogHeader>

          {selectedAppointment && (
            <div className="space-y-6">
              {/* Fecha, Hora y Estado */}
              <div className="grid grid-cols-3 gap-4 p-4 bg-muted/50 rounded-lg">
                <div>
                  <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                    <CalendarIcon className="w-3 h-3" />
                    Fecha
                  </p>
                  <p className="text-sm font-semibold">
                    {new Date(selectedAppointment.fecha).toLocaleDateString("es-AR", { 
                      day: "2-digit", 
                      month: "long", 
                      year: "numeric" 
                    })}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    Hora
                  </p>
                  <p className="text-sm font-semibold">{selectedAppointment.hora}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Estado</p>
                  <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${selectedAppointment.estado ? getEstadoColor(selectedAppointment.estado.nombre) : 'bg-gray-100 text-gray-800'}`}>
                    {selectedAppointment.estado?.nombre || 'Sin estado'}
                  </span>
                </div>
              </div>

              {/* Paciente */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
                  <User className="w-4 h-4" />
                  Paciente
                </div>
                <div className="pl-6 space-y-1">
                  <p className="font-semibold text-base">
                    {selectedAppointment.paciente ? `${selectedAppointment.paciente.apellido}, ${selectedAppointment.paciente.nombre}` : 'Paciente no disponible'}
                  </p>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="text-muted-foreground">DNI: </span>
                      <span className="font-medium">{selectedAppointment.paciente?.nro_documento || 'N/A'}</span>
                    </div>
                    {selectedAppointment.paciente?.telefono && (
                      <div>
                        <span className="text-muted-foreground">Tel: </span>
                        <span className="font-medium">{selectedAppointment.paciente.telefono}</span>
                      </div>
                    )}
                  </div>
                  {selectedAppointment.paciente?.email && (
                    <p className="text-sm">
                      <span className="text-muted-foreground">Email: </span>
                      <span className="font-medium">{selectedAppointment.paciente.email}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Médico */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
                  <Stethoscope className="w-4 h-4" />
                  Médico
                </div>
                <div className="pl-6 space-y-1">
                  <p className="font-semibold text-base">
                    Dr. {selectedAppointment.medico ? `${selectedAppointment.medico.apellido}, ${selectedAppointment.medico.nombre}` : 'Médico no disponible'}
                  </p>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {selectedAppointment.medico?.especialidades?.split(', ').map((esp, idx) => (
                      <Badge key={idx} variant="secondary" className="text-xs">
                        {esp}
                      </Badge>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="text-muted-foreground">Matrícula: </span>
                      <span className="font-medium">{selectedAppointment.medico?.matricula || 'N/A'}</span>
                    </div>
                    {selectedAppointment.medico?.telefono && (
                      <div>
                        <span className="text-muted-foreground">Tel: </span>
                        <span className="font-medium">{selectedAppointment.medico.telefono}</span>
                      </div>
                    )}
                  </div>
                  {selectedAppointment.medico?.email && (
                    <p className="text-sm">
                      <span className="text-muted-foreground">Email: </span>
                      <span className="font-medium">{selectedAppointment.medico.email}</span>
                    </p>
                  )}
                  {selectedAppointment.medico?.localidad && (
                    <p className="text-sm">
                      <span className="text-muted-foreground">Ubicación: </span>
                      <span className="font-medium">
                        {selectedAppointment.medico.localidad}
                        {selectedAppointment.medico.provincia && `, ${selectedAppointment.medico.provincia}`}
                      </span>
                    </p>
                  )}
                </div>
              </div>

              {/* Observaciones si existen */}
              {selectedAppointment.observaciones && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
                    <FileText className="w-4 h-4" />
                    Observaciones
                  </div>
                  <div className="pl-6">
                    <p className="text-sm text-muted-foreground">{selectedAppointment.observaciones}</p>
                  </div>
                </div>
              )}

              {/* Botones de acción */}
              <div className="flex gap-2 pt-4 border-t">
                {selectedAppointment.paciente && (
                  <Button 
                    variant="outline"
                    className="flex-1"
                    onClick={() => {
                      navigate(`/pacientes?paciente=${selectedAppointment.paciente.id_paciente}`);
                      setIsDialogOpen(false);
                    }}
                  >
                    Ver Paciente
                  </Button>
                )}
                {selectedAppointment.medico && (
                  <Button 
                    variant="outline"
                    className="flex-1"
                    onClick={() => {
                      navigate(`/medicos?medico=${selectedAppointment.medico.id_medico}`);
                      setIsDialogOpen(false);
                    }}
                  >
                    Ver Médico
                  </Button>
                )}
                {canAttendAppointment(selectedAppointment) && (
                  <Button 
                    variant="outline"
                    className="flex-1 gap-2 text-blue-600 hover:bg-blue-50 hover:text-blue-700"
                    onClick={() => handleAttendAppointment(selectedAppointment)}
                    disabled={atenderTurnoMutation.isPending}
                  >
                    <Stethoscope className="w-4 h-4" />
                    Atender
                  </Button>
                )}
                <Button 
                  variant="outline"
                  className="flex-1 gap-2"
                  onClick={() => {
                    handleCreatePrescription(selectedAppointment);
                    setIsDialogOpen(false);
                  }}
                  disabled={selectedAppointment.estado?.nombre !== "Atendido"}
                >
                  <FileText className="w-4 h-4" />
                  Crear Receta
                </Button>
                <Button 
                  onClick={() => setIsDialogOpen(false)}
                  className="flex-1"
                >
                  Cerrar
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Cancel Appointment Confirmation Dialog */}
      <AlertDialog open={isCancelDialogOpen} onOpenChange={setIsCancelDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Cancelar turno?</AlertDialogTitle>
            <AlertDialogDescription>
              ¿Estás seguro de que deseas cancelar este turno? Esta acción no se puede deshacer.
            </AlertDialogDescription>
            {appointmentToCancel && (
              <div className="mt-3 p-3 bg-muted rounded-lg">
                <p className="text-sm">
                  <strong>Paciente:</strong> {appointmentToCancel.paciente ? `${appointmentToCancel.paciente.apellido}, ${appointmentToCancel.paciente.nombre}` : 'Paciente no disponible'}
                </p>
                <p className="text-sm">
                  <strong>Fecha:</strong> {new Date(appointmentToCancel.fecha).toLocaleDateString("es-AR")} - {appointmentToCancel.hora}
                </p>
                <p className="text-sm">
                  <strong>Médico:</strong> Dr. {appointmentToCancel.medico ? appointmentToCancel.medico.apellido : 'Médico no disponible'}
                </p>
              </div>
            )}
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={cancelarTurnoMutation.isPending}>
              No, mantener turno
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmCancelAppointment}
              disabled={cancelarTurnoMutation.isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {cancelarTurnoMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Cancelando...
                </>
              ) : (
                "Sí, cancelar turno"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* New Appointment Modal */}
      <NewAppointmentModal 
        open={isNewAppointmentModalOpen} 
        onOpenChange={(open) => {
          setIsNewAppointmentModalOpen(open);
          if (!open) {
            // Limpiar el paciente preseleccionado cuando se cierra el modal
            setPreselectedPacienteId(undefined);
          }
        }}
        preselectedPacienteId={preselectedPacienteId}
      />

      {/* Edit Appointment Modal */}
      <NewAppointmentModal 
        open={isEditAppointmentModalOpen} 
        onOpenChange={(open) => {
          setIsEditAppointmentModalOpen(open);
          if (!open) {
            setSelectedAppointmentForEdit(null);
          }
        }}
        editMode={true}
        appointmentData={selectedAppointmentForEdit}
      />

      {/* New Prescription Modal */}
      <NewPrescriptionModal 
        open={isNewPrescriptionModalOpen} 
        onOpenChange={(open) => {
          setIsNewPrescriptionModalOpen(open);
          if (!open) {
            setSelectedAppointmentForPrescription(undefined);
            setAppointmentDataForPrescription(null);
          }
        }}
        appointmentId={selectedAppointmentForPrescription}
        appointmentData={appointmentDataForPrescription || undefined}
        onSuccess={() => {
          setSelectedAppointmentForPrescription(undefined);
          setAppointmentDataForPrescription(null);
        }}
      />

      {/* Reschedule Modal */}
      <RescheduleModal
        open={isRescheduleModalOpen}
        onOpenChange={(open) => {
          setIsRescheduleModalOpen(open);
          if (!open) {
            setAppointmentToReschedule(null);
          }
        }}
        appointment={appointmentToReschedule}
      />
      </div>
    </div>
  );
}