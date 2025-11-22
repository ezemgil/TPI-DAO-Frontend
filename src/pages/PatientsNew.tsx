import { useState, useMemo, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Plus, Search, Filter, FileText, ChevronUp, ChevronDown, ChevronsUpDown, ChevronLeft, ChevronRight, Eye, Loader2, User, MapPin, Calendar as CalendarIcon, Phone, Mail, Home, IdCard, Pencil, Trash2 } from "lucide-react";
import { NewPatientModal } from "@/components/modals/NewPatientModal";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useHistoriasClinicas } from "@/hooks/queries/useHistoriasClinicas";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import NewMedicalRecordModal from "@/components/modals/NewMedicalRecordModal";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Label } from "@/components/ui/label";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useDebounce } from "@/hooks/use-debounce";
import { usePacientes } from "@/hooks/queries/usePacientes";
import { useDeletePaciente } from "@/hooks/mutations/usePacienteMutations";
import { useProvincias } from "@/hooks/queries/useProvincias";
import { useLocalidades } from "@/hooks/queries/useLocalidades";
import { useUpdateHistoriaClinica, useDeleteHistoriaClinica } from "@/hooks/mutations/useHistoriaClinicaMutations";
import { Paciente } from "@/api/types";
import { obtenerEdadFormateada } from "@/lib/utils/dateUtils";

type SortField = "apellido" | "email";
type SortDirection = "asc" | "desc" | null;

export default function Patients() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearchTerm = useDebounce(searchTerm, 300);
  const [filterDocType, setFilterDocType] = useState<string>("all");
  const [filterProvinciaId, setFilterProvinciaId] = useState<number>(0);
  const [filterLocalidadId, setFilterLocalidadId] = useState<number>(0);
  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(24);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isNewPatientModalOpen, setIsNewPatientModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [patientToEdit, setPatientToEdit] = useState<Paciente | null>(null);
  const [selectedPatient, setSelectedPatient] = useState<Paciente | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isHistoriaModalOpen, setIsHistoriaModalOpen] = useState(false);
  const [isNewRecordModalOpen, setIsNewRecordModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [patientToDelete, setPatientToDelete] = useState<Paciente | null>(null);

  // Estados para editar historia clínica
  const [isEditRecordModalOpen, setIsEditRecordModalOpen] = useState(false);
  const [recordToEdit, setRecordToEdit] = useState<any>(null);
  const [isDeleteRecordModalOpen, setIsDeleteRecordModalOpen] = useState(false);
  const [recordToDelete, setRecordToDelete] = useState<any>(null);

  // Mutations
  const deletePacienteMutation = useDeletePaciente();
  const updateHistoriaClinicaMutation = useUpdateHistoriaClinica();
  const deleteHistoriaClinicaMutation = useDeleteHistoriaClinica();

  // Fetch pacientes from API with search filter
  // Backend will use OR logic when nombre and apellido have the same value
  const { data: paginatedData, isLoading, error } = usePacientes({
    page: currentPage,
    per_page: itemsPerPage,
    ...(debouncedSearchTerm && { 
      nombre: debouncedSearchTerm,
      apellido: debouncedSearchTerm 
    }),
    ...(filterDocType !== "all" && { id_tipo_documento: filterDocType }),
    ...(filterProvinciaId && { id_provincia: filterProvinciaId }),
    ...(filterLocalidadId && { id_localidad: filterLocalidadId }),
  });

  const patients: Paciente[] = paginatedData?.items || [];

  // Cargar provincias y localidades para filtros
  const { data: provinciasData } = useProvincias();
  const provincias = useMemo(() => {
    return (provinciasData || []).sort((a, b) => a.nombre.localeCompare(b.nombre));
  }, [provinciasData]);
  
  const { data: localidadesData } = useLocalidades(filterProvinciaId || undefined);
  const localidades = useMemo(() => {
    return (localidadesData || []).sort((a, b) => a.nombre.localeCompare(b.nombre));
  }, [localidadesData]);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [filterDocType, filterProvinciaId, filterLocalidadId, debouncedSearchTerm]);

  useEffect(() => {
    if (searchParams.get('nuevo') === 'true') {
      setIsNewPatientModalOpen(true);
      searchParams.delete('nuevo');
      setSearchParams(searchParams);
    }
    
    // Si hay un paciente seleccionado desde otra vista
    const pacienteId = searchParams.get('paciente');
    if (pacienteId && patients.length > 0) {
      const paciente = patients.find(p => p.id_paciente === parseInt(pacienteId));
      if (paciente) {
        setSelectedPatient(paciente);
        setIsDetailModalOpen(true);
        
        // Limpiar el parámetro de la URL
        searchParams.delete('paciente');
        setSearchParams(searchParams);
      }
    }
  }, [searchParams, setSearchParams, patients]);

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

  // Apply client-side sorting only (filtering now done by backend)
  const displayedPatients = useMemo(() => {
    let sorted = [...patients];

    if (sortField && sortDirection) {
      sorted.sort((a, b) => {
        let aValue: string;
        let bValue: string;

        switch (sortField) {
          case "apellido":
            aValue = `${a.apellido} ${a.nombre}`;
            bValue = `${b.apellido} ${b.nombre}`;
            break;
          case "email":
            aValue = a.email;
            bValue = b.email;
            break;
          default:
            return 0;
        }

        if (aValue < bValue) return sortDirection === "asc" ? -1 : 1;
        if (aValue > bValue) return sortDirection === "asc" ? 1 : -1;
        return 0;
      });
    }

    return sorted;
  }, [patients, sortField, sortDirection]);

  const totalPages = paginatedData?.pages || 1;
  const paginatedPatients = displayedPatients;

  const activeFiltersCount = [
    filterDocType !== "all",
    filterProvinciaId !== 0,
    filterLocalidadId !== 0
  ].filter(Boolean).length;

  // Obtener localidades filtradas por provincia
  const selectedProvincia = provincias.find(p => p.id_provincia === filterProvinciaId);
  const selectedLocalidad = localidades.find(l => l.id_localidad === filterLocalidadId);

  // Query para historias clínicas del paciente seleccionado
  const { data: historiasData, isLoading: loadingHistorias } = useHistoriasClinicas({
    id_paciente: selectedPatient?.id_paciente || 0,
    page: 1,
    per_page: 50,
  });

  const historias = historiasData?.items || [];

  const handlePatientClick = (patient: Paciente) => {
    setSelectedPatient(patient);
    setIsDetailModalOpen(true);
  };

  const handleHistoriaClick = (patient: Paciente) => {
    setSelectedPatient(patient);
    setIsHistoriaModalOpen(true);
  };

  const handleEditPatient = (patient: Paciente) => {
    setPatientToEdit(patient);
    setIsEditMode(true);
    setIsNewPatientModalOpen(true);
  };

  const handleDeletePatient = async (patient: Paciente) => {
    setPatientToDelete(patient);
    setIsDeleteModalOpen(true);
  };

  const confirmDeletePatient = async () => {
    if (!patientToDelete) return;
    
    try {
      await deletePacienteMutation.mutateAsync(patientToDelete.id_paciente);
      setIsDeleteModalOpen(false);
      setPatientToDelete(null);
    } catch (error) {
      console.error('Error al eliminar paciente:', error);
      // El error ya se muestra con toast en el hook
    }
  };

  const handleEditHistoriaClinica = (record: any) => {
    setRecordToEdit(record);
    setIsEditRecordModalOpen(true);
  };

  const handleDeleteHistoriaClinica = (record: any) => {
    setRecordToDelete(record);
    setIsDeleteRecordModalOpen(true);
  };

  const confirmDeleteHistoriaClinica = async () => {
    if (!recordToDelete || !selectedPatient) return;

    try {
      await deleteHistoriaClinicaMutation.mutateAsync({
        id: recordToDelete.id_historia_clinica,
        id_paciente: selectedPatient.id_paciente
      });
      setIsDeleteRecordModalOpen(false);
      setRecordToDelete(null);
    } catch (error) {
      console.error('Error al eliminar registro médico:', error);
    }
  };

  const handleCloseModal = () => {
    setIsNewPatientModalOpen(false);
    setIsEditMode(false);
    setPatientToEdit(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-pink-50/20 dark:to-pink-950/10">
      <div className="container mx-auto p-6 space-y-6 max-w-7xl">
        {/* Header */}
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Pacientes</h1>
              <p className="text-sm text-muted-foreground mt-1">
                Gestión y registro de pacientes del sistema
              </p>
            </div>
            <Button size="sm" className="gap-2" onClick={() => setIsNewPatientModalOpen(true)}>
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Nuevo Paciente</span>
            </Button>
          </div>
        </div>

      {/* Búsqueda y Filtros - Compact Design */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          <Input
            placeholder="Buscar por nombre o apellido..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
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
                      setFilterDocType("all");
                      setFilterProvinciaId(0);
                      setFilterLocalidadId(0);
                      setCurrentPage(1);
                    }}
                    className="h-auto p-1 text-xs"
                  >
                    Limpiar
                  </Button>
                )}
              </div>

              <div className="space-y-3">
                <div className="space-y-2">
                  <Label className="text-xs font-medium">Tipo de Documento</Label>
                  <Select value={filterDocType} onValueChange={(v) => { setFilterDocType(v); setCurrentPage(1); }}>
                    <SelectTrigger className="h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos</SelectItem>
                      <SelectItem value="DNI">DNI</SelectItem>
                      <SelectItem value="Pasaporte">Pasaporte</SelectItem>
                      <SelectItem value="Cédula">Cédula</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-xs font-medium">Provincia</Label>
                  <Select 
                    value={filterProvinciaId.toString()} 
                    onValueChange={(v) => { 
                      setFilterProvinciaId(parseInt(v));
                      setFilterLocalidadId(0);
                      setCurrentPage(1); 
                    }}
                  >
                    <SelectTrigger className="h-9">
                      <SelectValue placeholder="Todas" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="0">Todas las provincias</SelectItem>
                      {provincias.map((provincia) => (
                        <SelectItem key={provincia.id_provincia} value={provincia.id_provincia.toString()}>
                          {provincia.nombre}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-xs font-medium">Localidad</Label>
                  <Select 
                    value={filterLocalidadId.toString()} 
                    onValueChange={(v) => { 
                      setFilterLocalidadId(parseInt(v));
                      setCurrentPage(1); 
                    }}
                    disabled={!filterProvinciaId}
                  >
                    <SelectTrigger className="h-9">
                      <SelectValue placeholder={filterProvinciaId ? "Todas" : "Seleccione provincia primero"} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="0">Todas las localidades</SelectItem>
                      {localidades.map((localidad) => (
                        <SelectItem key={localidad.id_localidad} value={localidad.id_localidad.toString()}>
                          {localidad.nombre}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {filterProvinciaId > 0 && localidades.length === 0 && (
                    <p className="text-xs text-muted-foreground">No hay localidades disponibles</p>
                  )}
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
            <Loader2 className="w-12 h-12 mx-auto mb-4 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">Cargando pacientes...</p>
          </div>
        </div>
      )}

      {/* Error State */}
      {error && (
        <Card className="border-dashed border-destructive/50">
          <CardContent className="py-12">
            <div className="text-center">
              <p className="text-sm text-destructive font-medium">Error al cargar pacientes</p>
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
              <div className="grid grid-cols-12 gap-4 px-6 py-3 bg-muted/30 border-b font-medium text-sm">
                <button
                  onClick={() => handleSort("apellido")}
                  className="col-span-3 flex items-center hover:text-primary transition-colors text-left"
                >
                  Paciente
                  {getSortIcon("apellido")}
                </button>
                <div className="col-span-2 text-left">Documento</div>
                <div className="col-span-2 text-left">Localidad</div>
                <div className="col-span-2 text-left">Edad</div>
                <div className="col-span-2 text-center">Acciones</div>
              </div>

              {/* Table Rows */}
              {paginatedPatients.map((patient, index) => {
                const edadFormateada = obtenerEdadFormateada(patient.fecha_nacimiento);

                return (
                  <div
                    key={patient.id_paciente}
                    className="grid grid-cols-12 gap-4 px-6 py-3 border-b last:border-b-0 hover:bg-muted/50 transition-colors items-center group cursor-pointer"
                    onClick={() => handlePatientClick(patient)}
                  >
                    <div className="col-span-3">
                      <p className="font-semibold text-sm">
                        {patient.apellido}, {patient.nombre}
                      </p>
                    </div>
                    <div className="col-span-2">
                      <p className="font-medium text-sm">{patient.nro_documento}</p>
                      <p className="text-xs text-muted-foreground">{patient.tipo_documento || 'N/A'}</p>
                    </div>
                    <div className="col-span-3">
                      <p className="text-sm font-medium">{patient.localidad || 'N/A'}</p>
                      <p className="text-xs text-muted-foreground">
                        {patient.provincia || 'N/A'}
                      </p>
                    </div>
                    <div className="col-span-2">
                      <p className="text-sm font-semibold text-primary">{edadFormateada}</p>
                    </div>
                    <div className="col-span-2 flex justify-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePatientClick(patient);
                        }}
                        className="h-8 w-8 p-0"
                        title="Ver información"
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEditPatient(patient);
                        }}
                        className="h-8 w-8 p-0"
                        title="Editar paciente"
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeletePatient(patient);
                        }}
                        className="h-8 w-8 p-0"
                        style={{ color: '#FF005E' }}
                        title="Eliminar paciente"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                );
              })}

              {paginatedPatients.length === 0 && (
                <div className="text-center py-16 text-muted-foreground">
                  <div className="mx-auto w-16 h-16 mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                    <User className="w-8 h-8 text-primary" />
                  </div>
                  <p className="text-lg font-medium mb-2">No se encontraron pacientes</p>
                  <p className="text-sm max-w-md mx-auto">
                    {patients?.length === 0 
                      ? "No hay pacientes registrados en el sistema" 
                      : "Intenta ajustar los filtros de búsqueda para ver más resultados"}
                  </p>
                  {(searchTerm || activeFiltersCount > 0) && (
                    <Button 
                      variant="outline" 
                      className="mt-4"
                      onClick={() => {
                        setSearchTerm("");
                        setFilterDocType("all");
                        setFilterProvinciaId(0);
                        setFilterLocalidadId(0);
                        setCurrentPage(1);
                      }}
                    >
                      Limpiar filtros
                    </Button>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Mobile Cards */}
          <div className="lg:hidden space-y-3">
            {paginatedPatients.map((patient) => {
              const edadFormateada = obtenerEdadFormateada(patient.fecha_nacimiento);

              return (
                <Card 
                  key={patient.id_paciente} 
                  className="group hover:shadow-md transition-all duration-200 hover:border-primary/50 cursor-pointer"
                  onClick={() => handlePatientClick(patient)}
                >
                  <CardContent className="p-4 space-y-3">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="font-semibold text-sm">{patient.apellido}, {patient.nombre}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {patient.tipo_documento || 'N/A'}: {patient.nro_documento}
                          </p>
                        </div>
                        <span className="text-xs font-medium text-muted-foreground">
                          ID: {patient.id_paciente}
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div>
                          <p className="text-muted-foreground">Localidad</p>
                          <p className="font-medium">{patient.localidad || 'N/A'}</p>
                          <p className="text-muted-foreground text-[10px]">{patient.provincia || 'N/A'}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Edad</p>
                          <p className="font-semibold text-primary">{edadFormateada}</p>
                        </div>
                      </div>

                      {patient.fecha_nacimiento && (
                        <p className="text-xs text-muted-foreground">
                          Nacimiento: {new Date(patient.fecha_nacimiento).toLocaleDateString('es-AR')}
                        </p>
                      )}
                      
                    <div className="flex gap-2 pt-1">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1 h-8 text-xs gap-1.5"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleHistoriaClick(patient);
                        }}
                      >
                        <FileText className="w-3.5 h-3.5" />
                        Historia
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePatientClick(patient);
                        }}
                        title="Ver información"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEditPatient(patient);
                        }}
                        title="Editar paciente"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 w-8 p-0"
                        style={{ color: '#FF005E' }}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeletePatient(patient);
                        }}
                        title="Eliminar paciente"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}

            {paginatedPatients.length === 0 && (
              <Card className="border-dashed">
                <CardContent className="py-16">
                  <div className="text-center text-muted-foreground">
                    <p className="text-lg font-medium mb-2">No se encontraron pacientes</p>
                    <p className="text-sm">Intenta ajustar los filtros de búsqueda</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Pagination - Sticky and Enhanced */}
          {paginatedPatients.length > 0 && (
            <div className="flex items-center justify-center sm:justify-between gap-4 pt-4 sticky bottom-0 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 pb-4 border-t mt-4">
              <div className="hidden sm:flex items-center gap-4">
                <p className="text-sm text-muted-foreground">
                  Página {currentPage} de {totalPages} • {paginatedData?.total || 0} pacientes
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

      {/* New Patient Modal */}
      <NewPatientModal 
        open={isNewPatientModalOpen} 
        onOpenChange={handleCloseModal}
        editMode={isEditMode}
        patientData={patientToEdit || undefined}
      />      {/* Patient Detail Modal */}
      <Dialog open={isDetailModalOpen} onOpenChange={setIsDetailModalOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
          <DialogHeader showBackButton={true} onBack={() => setIsDetailModalOpen(false)}>
            <DialogTitle className="text-xl">Detalles del Paciente</DialogTitle>
            <DialogDescription>
              Información completa del paciente #{selectedPatient?.id_paciente}
            </DialogDescription>
          </DialogHeader>

          {selectedPatient && (
            <div className="space-y-6">
              {/* Información Personal */}
              <div className="grid grid-cols-2 gap-4 p-4 bg-muted/50 rounded-lg">
                <div className="col-span-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground mb-3">
                    <User className="w-4 h-4" />
                    Información Personal
                  </div>
                  <div className="space-y-2 pl-6">
                    <div>
                      <p className="font-semibold text-lg">
                        {selectedPatient.apellido}, {selectedPatient.nombre}
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <span className="text-muted-foreground">Edad: </span>
                        <span className="font-medium text-primary">
                          {obtenerEdadFormateada(selectedPatient.fecha_nacimiento)}
                        </span>
                      </div>
                      {selectedPatient.fecha_nacimiento && (
                        <div>
                          <span className="text-muted-foreground">Nacimiento: </span>
                          <span className="font-medium">
                            {new Date(selectedPatient.fecha_nacimiento).toLocaleDateString('es-AR')}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Documento */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
                  <IdCard className="w-4 h-4" />
                  Documento
                </div>
                <div className="pl-6 space-y-1">
                  <div className="text-sm">
                    <span className="text-muted-foreground">{selectedPatient.tipo_documento || 'DNI'}: </span>
                    <span className="font-semibold">{selectedPatient.nro_documento}</span>
                  </div>
                </div>
              </div>

              {/* Contacto */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
                  <Phone className="w-4 h-4" />
                  Contacto
                </div>
                <div className="pl-6 space-y-2">
                  {selectedPatient.telefono && (
                    <div className="flex items-center gap-2 text-sm">
                      <Phone className="w-3 h-3 text-muted-foreground" />
                      <span className="font-medium">{selectedPatient.telefono}</span>
                    </div>
                  )}
                  {selectedPatient.email && (
                    <div className="flex items-center gap-2 text-sm">
                      <Mail className="w-3 h-3 text-muted-foreground" />
                      <span className="font-medium">{selectedPatient.email}</span>
                    </div>
                  )}
                  {!selectedPatient.telefono && !selectedPatient.email && (
                    <p className="text-sm text-muted-foreground">No hay información de contacto disponible</p>
                  )}
                </div>
              </div>

              {/* Ubicación */}
              {(selectedPatient.localidad || selectedPatient.provincia) && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
                    <MapPin className="w-4 h-4" />
                    Ubicación
                  </div>
                  <div className="pl-6">
                    <p className="text-sm font-medium">
                      {selectedPatient.localidad}
                      {selectedPatient.provincia && `, ${selectedPatient.provincia}`}
                    </p>
                  </div>
                </div>
              )}

              {/* Dirección */}
              {selectedPatient.direccion && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
                    <Home className="w-4 h-4" />
                    Dirección
                  </div>
                  <div className="pl-6">
                    <p className="text-sm font-medium">{selectedPatient.direccion}</p>
                  </div>
                </div>
              )}

              {/* Botones de acción */}
              <div className="flex gap-2 pt-4 border-t">
                <Button 
                  variant="outline"
                  className="flex-1"
                  onClick={() => {
                    // Don't close detail modal, just open historia modal on top
                    setIsHistoriaModalOpen(true);
                  }}
                >
                  <FileText className="w-4 h-4 mr-2" />
                  Ver Historia Clínica
                </Button>
                <Button 
                  onClick={() => setIsDetailModalOpen(false)}
                  className="flex-1"
                >
                  Cerrar
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Medical History Modal */}
      <Dialog open={isHistoriaModalOpen} onOpenChange={setIsHistoriaModalOpen}>
        <DialogContent className="sm:max-w-[700px] max-h-[85vh] overflow-y-auto">
          <DialogHeader showBackButton={true} onBack={() => setIsHistoriaModalOpen(false)}>
            <DialogTitle className="text-xl">Historia Clínica</DialogTitle>
            <DialogDescription>
              {selectedPatient && (
                <span>
                  {selectedPatient.apellido}, {selectedPatient.nombre} - {selectedPatient.tipo_documento || 'DNI'}: {selectedPatient.nro_documento}
                </span>
              )}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {/* Botón para nueva entrada */}
            <div className="flex justify-between items-center pb-2 border-b">
              <p className="text-sm text-muted-foreground">
                {loadingHistorias ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="w-3 h-3 animate-spin" />
                    Cargando...
                  </span>
                ) : (
                  <span>
                    {historiasData?.total || 0} registro{historiasData?.total !== 1 ? 's' : ''} médico{historiasData?.total !== 1 ? 's' : ''}
                  </span>
                )}
              </p>
              <Button 
                size="sm"
                onClick={() => {
                  setIsNewRecordModalOpen(true);
                }}
              >
                <Plus className="w-4 h-4 mr-2" />
                Nueva Entrada
              </Button>
            </div>

            {/* Loading state */}
            {loadingHistorias && (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Card key={i}>
                    <CardContent className="p-4">
                      <Skeleton className="h-20 w-full" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {/* Empty state */}
            {!loadingHistorias && historias.length === 0 && (
              <div className="py-12 text-center space-y-3">
                <FileText className="w-12 h-12 mx-auto text-muted-foreground/50" />
                <h3 className="text-lg font-semibold">No hay registros médicos</h3>
                <p className="text-sm text-muted-foreground max-w-md mx-auto">
                  Este paciente aún no tiene historias clínicas registradas. Puede comenzar agregando una nueva entrada médica.
                </p>
              </div>
            )}

            {/* Historias List */}
            {!loadingHistorias && historias.length > 0 && (
              <div className="space-y-3 max-h-[50vh] overflow-y-auto pr-2">
                {historias.map((historia) => (
                  <Card key={historia.id_historia_clinica} className="overflow-hidden hover:shadow-md transition-shadow">
                    <CardContent className="p-0">
                      <div className="flex">
                        {/* Barra lateral con fecha */}
                        <div className="bg-primary/5 dark:bg-primary/10 px-4 py-4 flex flex-col items-center justify-center border-r border-border min-w-[100px]">
                          <div className="text-center">
                            <p className="text-2xl font-bold text-primary">
                              {format(new Date(historia.fecha + 'T00:00:00'), "dd", { locale: es })}
                            </p>
                            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                              {format(new Date(historia.fecha + 'T00:00:00'), "MMM yyyy", { locale: es })}
                            </p>
                          </div>
                          <div className="mt-2 px-2 py-0.5 bg-primary/10 rounded-full">
                            <span className="text-xs font-semibold text-primary">#{historia.id_historia_clinica}</span>
                          </div>
                        </div>

                        {/* Contenido principal */}
                        <div className="flex-1 p-4">
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex items-start gap-2">
                              <FileText className="w-4 h-4 text-primary mt-0.5" />
                              <h3 className="font-semibold text-sm text-foreground">Registro Médico</h3>
                            </div>
                            <div className="flex gap-1">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleEditHistoriaClinica(historia);
                                }}
                                className="h-7 w-7 p-0"
                                title="Editar registro"
                              >
                                <Pencil className="w-3 h-3" />
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteHistoriaClinica(historia);
                                }}
                                className="h-7 w-7 p-0 text-destructive hover:bg-destructive hover:text-destructive-foreground"
                                title="Eliminar registro"
                              >
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            </div>
                          </div>
                          <div className="text-sm text-foreground/90 leading-relaxed whitespace-pre-wrap bg-muted/30 dark:bg-muted/20 rounded-md p-3">
                            {historia.observaciones}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {/* Botón cerrar */}
            <div className="pt-4 border-t">
              <Button 
                onClick={() => setIsHistoriaModalOpen(false)}
                className="w-full"
              >
                Cerrar
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* New Medical Record Modal */}
      {selectedPatient && (
        <NewMedicalRecordModal
          open={isNewRecordModalOpen}
          onClose={() => setIsNewRecordModalOpen(false)}
          idPaciente={selectedPatient.id_paciente}
          nombrePaciente={`${selectedPatient.apellido}, ${selectedPatient.nombre}`}
        />
      )}

      {/* Edit Medical Record Modal */}
      {selectedPatient && recordToEdit && (
        <NewMedicalRecordModal
          open={isEditRecordModalOpen}
          onClose={() => {
            setIsEditRecordModalOpen(false);
            setRecordToEdit(null);
          }}
          idPaciente={selectedPatient.id_paciente}
          nombrePaciente={`${selectedPatient.apellido}, ${selectedPatient.nombre}`}
          editMode={true}
          recordData={recordToEdit}
        />
      )}

      {/* Delete Medical Record Confirmation Modal */}
      <Dialog open={isDeleteRecordModalOpen} onOpenChange={setIsDeleteRecordModalOpen}>
        <DialogContent
          className="sm:max-w-[425px]"
          showBackButton={false}
        >
          <DialogHeader>
            <DialogTitle className="text-xl text-destructive">Eliminar Registro Médico</DialogTitle>
            <DialogDescription>
              Esta acción no se puede deshacer. ¿Está seguro de que desea eliminar este registro médico?
            </DialogDescription>
          </DialogHeader>

          {recordToDelete && (
            <div className="py-4">
              <div className="rounded-lg border border-muted p-4 space-y-2">
                <p className="font-semibold text-base">
                  Registro #{recordToDelete.id_historia_clinica}
                </p>
                <p className="text-sm text-muted-foreground">
                  Fecha: {new Date(recordToDelete.fecha).toLocaleDateString('es-AR')}
                </p>
                <div className="text-sm text-muted-foreground">
                  <p className="font-medium mb-1">Observaciones:</p>
                  <p className="text-xs bg-muted/50 p-2 rounded max-h-20 overflow-y-auto">
                    {recordToDelete.observaciones}
                  </p>
                </div>
              </div>
            </div>
          )}

          <DialogFooter className="flex gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => {
                setIsDeleteRecordModalOpen(false);
                setRecordToDelete(null);
              }}
              disabled={deleteHistoriaClinicaMutation.isPending}
            >
              Cancelar
            </Button>
            <Button
              style={{ background: '#FF005E', color: 'white' }}
              onClick={confirmDeleteHistoriaClinica}
              disabled={deleteHistoriaClinicaMutation.isPending}
            >
              {deleteHistoriaClinicaMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Eliminando...
                </>
              ) : (
                'Eliminar Registro'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <Dialog open={isDeleteModalOpen} onOpenChange={setIsDeleteModalOpen}>
        <DialogContent 
          className="sm:max-w-[425px]"
          showBackButton={false}
        >
          <DialogHeader>
            <DialogTitle className="text-xl text-destructive">Eliminar Paciente</DialogTitle>
            <DialogDescription>
              Esta acción no se puede deshacer. ¿Está seguro de que desea eliminar al paciente?
            </DialogDescription>
          </DialogHeader>
          
          {patientToDelete && (
            <div className="py-4">
              <div className="rounded-lg border border-muted p-4 space-y-2">
                <p className="font-semibold text-base">
                  {patientToDelete.apellido}, {patientToDelete.nombre}
                </p>
                <p className="text-sm text-muted-foreground">
                  {patientToDelete.tipo_documento}: {patientToDelete.nro_documento}
                </p>
                <p className="text-sm text-muted-foreground">
                  ID: {patientToDelete.id_paciente}
                </p>
              </div>
            </div>
          )}

          <DialogFooter className="flex gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => {
                setIsDeleteModalOpen(false);
                setPatientToDelete(null);
              }}
              disabled={deletePacienteMutation.isPending}
            >
              Cancelar
            </Button>
            <Button
              style={{ background: '#FF005E', color: 'white' }}
              onClick={confirmDeletePatient}
              disabled={deletePacienteMutation.isPending}
            >
              {deletePacienteMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Eliminando...
                </>
              ) : (
                'Eliminar Paciente'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      </div>
    </div>
  );
}
