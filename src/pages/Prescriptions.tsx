import { useState, useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  FileText, 
  Search, 
  Filter, 
  Download, 
  Eye, 
  Pill,
  User,
  Stethoscope,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Calendar as CalendarIcon,
  Clock,
  X,
  Trash2,
  Edit
} from "lucide-react";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

import { Label } from "@/components/ui/label";
import { useNavigate } from "react-router-dom";
import { Calendar } from "@/components/ui/calendar";
import { format, parseISO } from "date-fns";
import { es } from "date-fns/locale";
import { useEffect } from "react";
import { useRecetas } from "@/hooks/queries/useRecetas";
import { useDeleteReceta } from "@/hooks/mutations/useRecetaMutations";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { NewPrescriptionModal } from "@/components/modals/NewPrescriptionModal";
import { EditPrescriptionModal } from "@/components/modals/EditPrescriptionModal";

function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

export default function Prescriptions() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterPatient, setFilterPatient] = useState("");
  const [filterDoctor, setFilterDoctor] = useState("");
  const [dateFrom, setDateFrom] = useState<Date | undefined>();
  const [dateTo, setDateTo] = useState<Date | undefined>();
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(24);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [selectedReceta, setSelectedReceta] = useState<Receta | null>(null);
  const [isRecetaDetailModalOpen, setIsRecetaDetailModalOpen] = useState(false);
  const [isNewPrescriptionModalOpen, setIsNewPrescriptionModalOpen] = useState(false);
  const [recetaToEdit, setRecetaToEdit] = useState<Receta | null>(null);
  const [isEditPrescriptionModalOpen, setIsEditPrescriptionModalOpen] = useState(false);
  const [recetaToDelete, setRecetaToDelete] = useState<Receta | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const debouncedSearch = useDebounce(searchTerm, 300);
  const debouncedFilterPatient = useDebounce(filterPatient, 300);
  const debouncedFilterDoctor = useDebounce(filterDoctor, 300);

  // Fetch recetas from backend
  const { data: recetas, isLoading, error } = useRecetas();
  
  const deleteRecetaMutation = useDeleteReceta();

  const handleDownload = (id: number) => {
    console.log("Descargar PDF:", id);
    // TODO: Implementar descarga de PDF
  };

  const handleRecetaClick = (receta: Receta) => {
    setSelectedReceta(receta);
    setIsRecetaDetailModalOpen(true);
  };

  const handleEditReceta = (receta: Receta) => {
    setRecetaToEdit(receta);
    setIsEditPrescriptionModalOpen(true);
  };

  const handleDeleteReceta = (receta: Receta) => {
    setRecetaToDelete(receta);
    setIsDeleteModalOpen(true);
  };

  const confirmDeleteReceta = async () => {
    if (!recetaToDelete) return;
    try {
      await deleteRecetaMutation.mutateAsync(recetaToDelete.id_receta);
      setIsDeleteModalOpen(false);
      setRecetaToDelete(null);
    } catch (error) {
      console.error('Error al eliminar receta:', error);
      // El error ya se muestra con toast en el hook
    }
  };

  const handlePrintReceta = (receta: Receta) => {
    // Open the backend-generated PDF in a new window
    window.open(`http://localhost:5000/api/v1/recetas/${receta.id_receta}/pdf`, '_blank');
  };

  // Filtrar y paginar recetas del backend
  const filteredPrescriptions = useMemo(() => {
    if (!recetas) return [];
    
    return recetas.filter((receta) => {
      const matchesSearch =
        receta.paciente?.nombre?.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        receta.paciente?.apellido?.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        receta.medico?.apellido?.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        receta.detalle?.toLowerCase().includes(debouncedSearch.toLowerCase());

      const matchesPatient =
        !debouncedFilterPatient ||
        receta.paciente?.nombre?.toLowerCase().includes(debouncedFilterPatient.toLowerCase()) ||
        receta.paciente?.apellido?.toLowerCase().includes(debouncedFilterPatient.toLowerCase());

      const matchesDoctor =
        !debouncedFilterDoctor ||
        receta.medico?.nombre?.toLowerCase().includes(debouncedFilterDoctor.toLowerCase()) ||
        receta.medico?.apellido?.toLowerCase().includes(debouncedFilterDoctor.toLowerCase());

      // Use turno.fecha since receta doesn't have fecha field
      const turnoDate = receta.turno?.fecha ? parseISO(receta.turno.fecha) : null;
      const matchesDateFrom = !dateFrom || !turnoDate || turnoDate >= dateFrom;
      const matchesDateTo = !dateTo || !turnoDate || turnoDate <= dateTo;

      return matchesSearch && matchesPatient && matchesDoctor && matchesDateFrom && matchesDateTo;
    });
  }, [recetas, debouncedSearch, debouncedFilterPatient, debouncedFilterDoctor, dateFrom, dateTo]);

  const totalPages = Math.ceil(filteredPrescriptions.length / itemsPerPage);
  const paginatedPrescriptions = filteredPrescriptions.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Count active filters
  const activeFiltersCount = [filterPatient, filterDoctor, dateFrom, dateTo].filter(Boolean).length;

  const clearAllFilters = () => {
    setFilterPatient("");
    setFilterDoctor("");
    setDateFrom(undefined);
    setDateTo(undefined);
    setSearchTerm("");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-pink-50/20 dark:to-pink-950/10">
      <div className="container mx-auto p-6 space-y-6 max-w-7xl">
        {/* Header */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Recetas Médicas</h1>
              <p className="text-sm text-muted-foreground mt-1">
                Control y seguimiento de prescripciones
              </p>
            </div>
          </div>
        </div>

      {/* Error State */}
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>
            No se pudieron cargar las recetas. Por favor, intenta nuevamente.
          </AlertDescription>
        </Alert>
      )}

      {/* Search and Filters - Compact Design */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          <Input
            placeholder="Buscar por paciente, médico o medicamento..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 h-10"
            disabled={isLoading}
          />
          {searchTerm && (
            <Button
              variant="ghost"
              size="sm"
              className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 p-0"
              onClick={() => setSearchTerm("")}
            >
              <X className="w-4 h-4" />
            </Button>
          )}
        </div>
        
        <Popover open={isFilterOpen} onOpenChange={setIsFilterOpen}>
          <PopoverTrigger asChild>
            <Button 
              variant="outline" 
              className="gap-2 h-10 relative" 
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
                      setFilterPatient("");
                      setFilterDoctor("");
                      setDateFrom(undefined);
                      setDateTo(undefined);
                    }}
                    className="h-auto p-1 text-xs"
                  >
                    Limpiar
                  </Button>
                )}
              </div>

              <div className="space-y-3">
                <div className="space-y-2">
                  <Label className="text-xs font-medium">Paciente</Label>
                  <Input
                    placeholder="Nombre o apellido..."
                    value={filterPatient}
                    onChange={(e) => setFilterPatient(e.target.value)}
                    className="h-9"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-xs font-medium">Médico</Label>
                  <Input
                    placeholder="Nombre o apellido..."
                    value={filterDoctor}
                    onChange={(e) => setFilterDoctor(e.target.value)}
                    className="h-9"
                  />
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
                          <CalendarIcon className="mr-2 h-3 w-3" />
                          {dateFrom ? format(dateFrom, "dd/MM/yy", { locale: es }) : "Desde"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={dateFrom}
                          onSelect={setDateFrom}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button 
                          variant="outline" 
                          className="h-9 justify-start text-left font-normal text-xs"
                        >
                          <CalendarIcon className="mr-2 h-3 w-3" />
                          {dateTo ? format(dateTo, "dd/MM/yy", { locale: es }) : "Hasta"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={dateTo}
                          onSelect={setDateTo}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                </div>
              </div>
            </div>
          </PopoverContent>
        </Popover>

        {(searchTerm || activeFiltersCount > 0) && (
          <Button 
            variant="ghost" 
            size="sm"
            onClick={clearAllFilters}
            className="h-10"
          >
            <X className="w-4 h-4 mr-1" />
            Limpiar todo
          </Button>
        )}
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <Loader2 className="w-12 h-12 mx-auto mb-4 animate-spin text-pink-600 dark:text-pink-400" />
            <p className="text-sm text-muted-foreground">Cargando recetas...</p>
          </div>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && paginatedPrescriptions.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="py-16">
            <div className="text-center text-muted-foreground">
              <div className="mx-auto w-16 h-16 mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                <FileText className="w-8 h-8 text-pink-600 dark:text-pink-400" />
              </div>
              <p className="text-lg font-medium mb-2">No se encontraron recetas</p>
              <p className="text-sm max-w-md mx-auto">
                {recetas?.length === 0 
                  ? "No hay recetas registradas en el sistema" 
                  : "Intenta ajustar los filtros de búsqueda para ver más resultados"}
              </p>
              {(searchTerm || activeFiltersCount > 0) && (
                <Button 
                  variant="outline" 
                  className="mt-4"
                  onClick={clearAllFilters}
                >
                  Limpiar filtros
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}
      
      {/* Tabla de Recetas */}
      {!isLoading && paginatedPrescriptions.length > 0 && (
        <>
          {/* Desktop Table */}
          <Card className="hidden md:block overflow-hidden">
            <CardContent className="p-0">
              {/* Header */}
              <div className="grid grid-cols-12 gap-4 px-6 py-3 bg-muted/30 border-b font-medium text-sm">
                <div className="col-span-2">Fecha y Hora</div>
                <div className="col-span-3">Paciente</div>
                <div className="col-span-3">Médico</div>
                <div className="col-span-2">Turno</div>
                <div className="col-span-2 text-center">Acciones</div>
              </div>

              {/* Body */}
              {paginatedPrescriptions.map((receta) => (
                <div 
                  key={receta.id_receta}
                  className="grid grid-cols-12 gap-4 px-6 py-3 border-b last:border-b-0 hover:bg-muted/50 transition-colors items-center cursor-pointer"
                  onClick={() => handleRecetaClick(receta)}
                >
                    {/* Fecha y Hora */}
                    <div className="col-span-2">
                      <div className="flex items-center gap-2">
                        <CalendarIcon className="w-4 h-4 text-muted-foreground" />
                        <div>
                          <p className="text-sm font-medium">
                            {receta.turno?.fecha 
                              ? format(parseISO(receta.turno.fecha), "dd/MM/yyyy", { locale: es })
                              : "Sin fecha"}
                          </p>
                          <p className="text-xs text-muted-foreground">{receta.turno?.hora || "Sin hora"}</p>
                        </div>
                      </div>
                    </div>

                    {/* Paciente */}
                    <div className="col-span-3">
                      {receta.paciente ? (
                        <>
                          <p className="font-semibold text-sm">
                            {receta.paciente.apellido}, {receta.paciente.nombre}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            DNI: {receta.paciente.nro_documento}
                          </p>
                        </>
                      ) : (
                        <p className="text-xs text-muted-foreground">Paciente no disponible</p>
                      )}
                    </div>

                    {/* Médico */}
                    <div className="col-span-3">
                      <p className="text-sm font-medium">
                        {receta.medico 
                          ? `Dr. ${receta.medico.apellido}, ${receta.medico.nombre}`
                          : "Médico no disponible"}
                      </p>
                    </div>

                    {/* Turno */}
                    <div className="col-span-2">
                      <p className="text-sm text-muted-foreground">
                        Turno #{receta.id_turno}
                      </p>
                    </div>

                    {/* Acciones */}
                    <div className="col-span-2 flex items-center justify-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRecetaClick(receta);
                        }}
                        className="h-8"
                      >
                        <Eye className="w-4 h-4" />
                        </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEditReceta(receta);
                        }}
                        className="h-8"
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteReceta(receta);
                        }}
                        className="h-8 text-destructive hover:bg-destructive hover:text-destructive-foreground"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
              ))}
            </CardContent>
          </Card>

          {/* Mobile Cards */}
          <div className="md:hidden space-y-3">
            {paginatedPrescriptions.map((receta) => (
              <Card key={receta.id_receta} className="overflow-hidden">
                <CardContent className="p-4">
                  {/* Fecha y Hora */}
                  <div className="flex items-center gap-3 mb-3 pb-3 border-b">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Pill className="w-5 h-5 text-pink-600 dark:text-pink-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 text-xs mb-1">
                        <CalendarIcon className="w-3 h-3 text-muted-foreground" />
                        <span className="font-medium">
                          {receta.turno?.fecha 
                            ? format(parseISO(receta.turno.fecha), "dd/MM/yyyy", { locale: es })
                            : "Sin fecha"}
                        </span>
                      </div>
                      {receta.turno && (
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <Clock className="w-3 h-3" />
                          <span>{receta.turno.hora}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Paciente */}
                  <div className="space-y-2 mb-3">
                    <div className="flex items-start gap-2">
                      <User className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                      <div className="min-w-0 flex-1">
                        {receta.paciente ? (
                          <>
                            <p className="font-semibold text-sm">
                              {receta.paciente.apellido}, {receta.paciente.nombre}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              DNI: {receta.paciente.nro_documento}
                            </p>
                          </>
                        ) : (
                          <p className="text-xs text-muted-foreground">Paciente no disponible</p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Stethoscope className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                      <span className="text-xs text-muted-foreground">
                        {receta.medico 
                          ? `Dr. ${receta.medico.apellido}, ${receta.medico.nombre}`
                          : "Médico no disponible"}
                      </span>
                    </div>
                  </div>

                  {/* Detalle */}
                  <div className="mb-3">
                    <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                      {receta.detalle || "Sin detalle de prescripción"}
                    </p>
                  </div>

                  {/* Acciones */}
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => handleRecetaClick(receta)}
                    >
                      <Eye className="w-4 h-4 mr-1.5" />
                      Ver Completa
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEditReceta(receta)}
                    >
                      <Edit className="w-4 h-4 mr-1.5" />
                      Editar
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => handlePrintReceta(receta)}
                      title="Descargar receta"
                    >
                      <Download className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 px-3 text-destructive hover:bg-destructive hover:text-destructive-foreground"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteReceta(receta);
                      }}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Pagination - Sticky and Enhanced */}
          {filteredPrescriptions.length > 0 && (
            <div className="flex items-center justify-center sm:justify-between gap-4 pt-4 sticky bottom-0 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 pb-4 border-t mt-4">
              <p className="text-sm text-muted-foreground hidden sm:block">
                Página {currentPage} de {totalPages} • {filteredPrescriptions.length} recetas
              </p>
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

      {/* New Prescription Modal */}
      <NewPrescriptionModal 
        open={isNewPrescriptionModalOpen} 
        onOpenChange={setIsNewPrescriptionModalOpen}
        onSuccess={() => {
          // The query will automatically invalidate due to the mutation
        }}
      />

      {/* Edit Prescription Modal */}
      <EditPrescriptionModal
        open={isEditPrescriptionModalOpen}
        onOpenChange={setIsEditPrescriptionModalOpen}
        receta={recetaToEdit}
        onSuccess={() => {
          // The query will automatically invalidate due to the mutation
        }}
      />

      {/* Receta Detail Modal */}
      <Dialog open={isRecetaDetailModalOpen} onOpenChange={setIsRecetaDetailModalOpen}>
        <DialogContent className="sm:max-w-[700px] max-h-[85vh]">
          <DialogHeader showBackButton={true} onBack={() => setIsRecetaDetailModalOpen(false)}>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Receta Médica
            </DialogTitle>
            <DialogDescription>Detalle completo de la prescripción médica</DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[65vh] pr-4">
            {selectedReceta && (
              <div className="space-y-6">
                {/* Encabezado de Receta */}
                <div className="border-2 border-pink-200 rounded-lg p-4 bg-pink-50 dark:border-pink-800 dark:bg-pink-950/30">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="text-lg font-semibold">RECETA MÉDICA</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-muted-foreground">ID:</span>
                        <span className="text-xs font-medium">{selectedReceta.id_receta}</span>
                      </div>
                    </div>
                    {selectedReceta.turno?.fecha && (
                      <div className="text-right">
                        <p className="text-xs text-muted-foreground">Fecha de Emisión</p>
                        <p className="text-sm font-medium">
                          {format(parseISO(selectedReceta.turno.fecha), "d 'de' MMMM 'de' yyyy", { locale: es })}
                        </p>
                        {selectedReceta.turno.hora && (
                          <p className="text-xs text-muted-foreground mt-1">
                            Hora: {selectedReceta.turno.hora}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Datos del Médico */}
                {selectedReceta.medico && (
                  <>
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-sm font-semibold">
                        <Stethoscope className="w-4 h-4" />
                        <span>Médico Prescriptor</span>
                      </div>
                      <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                        <div>
                          <p className="text-xs text-muted-foreground">Nombre</p>
                          <p className="font-medium">
                            Dr. {selectedReceta.medico.apellido}, {selectedReceta.medico.nombre}
                          </p>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-xs text-muted-foreground">Matrícula</p>
                            <p className="text-sm">{selectedReceta.medico.matricula}</p>
                          </div>
                          {selectedReceta.medico.especialidades && selectedReceta.medico.especialidades.length > 0 && (
                            <div>
                              <p className="text-xs text-muted-foreground">Especialidades</p>
                              <div className="flex flex-wrap gap-1">
                                {(Array.isArray(selectedReceta.medico.especialidades) 
                                  ? selectedReceta.medico.especialidades 
                                  : selectedReceta.medico.especialidades.split(', ')
                                ).map((esp, idx) => (
                                  <Badge key={idx} variant="secondary" className="text-xs">
                                    {esp.trim()}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <Separator />
                  </>
                )}

                {/* Datos del Paciente */}
                {selectedReceta.paciente && (
                  <>
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-sm font-semibold">
                        <User className="w-4 h-4" />
                        <span>Paciente</span>
                      </div>
                      <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                        <div>
                          <p className="text-xs text-muted-foreground">Nombre</p>
                          <p className="font-medium">
                            {selectedReceta.paciente.apellido}, {selectedReceta.paciente.nombre}
                          </p>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-xs text-muted-foreground">Documento</p>
                            <p className="text-sm">
                              {selectedReceta.paciente.tipo_documento || 'DNI'} {selectedReceta.paciente.nro_documento}
                            </p>
                          </div>
                          {selectedReceta.paciente.email && (
                            <div>
                              <p className="text-xs text-muted-foreground">Email</p>
                              <p className="text-sm truncate">{selectedReceta.paciente.email}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <Separator />
                  </>
                )}

                {/* Prescripción */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    <Pill className="w-4 h-4" />
                    <span>Detalle de Prescripción</span>
                  </div>
                  <div className="bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-950 rounded-xl p-6 border-2 border-gray-200 dark:border-gray-800">
                    <div className="text-sm leading-relaxed whitespace-pre-wrap">
                      {selectedReceta.detalle || (
                        <div className="text-center text-muted-foreground italic py-8">
                          <FileText className="w-12 h-12 mx-auto mb-3 opacity-20" />
                          <p>Sin detalle de prescripción</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Firma Digital */}
                {selectedReceta.medico && (
                  <div className="border-t-2 pt-4 mt-6">
                    <div className="flex justify-end">
                      <div className="text-center space-y-1">
                        <div className="border-t-2 border-foreground w-48 mx-auto" />
                        <p className="text-xs font-medium">
                          Dr. {selectedReceta.medico.apellido}, {selectedReceta.medico.nombre}
                        </p>
                        <p className="text-xs text-muted-foreground">{selectedReceta.medico.matricula}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </ScrollArea>

          {/* Acciones */}
          <div className="flex flex-row gap-3 pt-4 border-t justify-end">
            <Button variant="outline" onClick={() => setIsRecetaDetailModalOpen(false)} className="px-6">
              Cerrar
            </Button>
            <Button
              onClick={() => {
                if (selectedReceta) {
                  handlePrintReceta(selectedReceta);
                }
              }}
              className="px-6 gap-2"
            >
              <Download className="w-4 h-4" />
              Imprimir
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <Dialog open={isDeleteModalOpen} onOpenChange={setIsDeleteModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Confirmar eliminación</DialogTitle>
            <DialogDescription>
              ¿Estás seguro de que deseas eliminar la receta médica{' '}
              <span className="font-semibold">
                #{recetaToDelete?.id_receta}
              </span>
              {recetaToDelete?.paciente && (
                <> para {recetaToDelete.paciente.apellido}, {recetaToDelete.paciente.nombre}</>
              )}
              ? Esta acción no se puede deshacer.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-3 mt-4">
            <Button
              variant="outline"
              onClick={() => setIsDeleteModalOpen(false)}
              disabled={deleteRecetaMutation.isPending}
            >
              Cancelar
            </Button>
            <Button
              className="bg-destructive hover:bg-destructive/90 text-destructive-foreground"
              onClick={confirmDeleteReceta}
              disabled={deleteRecetaMutation.isPending}
            >
              {deleteRecetaMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Eliminando...
                </>
              ) : (
                'Eliminar Receta'
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      </div>
    </div>
  );
}
