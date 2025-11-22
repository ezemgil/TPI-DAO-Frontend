import { useState, useMemo, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Plus, Search, Filter, Mail, Phone, Eye, Loader2, X, ChevronLeft, ChevronRight, Stethoscope, MapPin, Trash2, Pencil } from "lucide-react";
import { NewDoctorModal } from "@/components/modals/NewDoctorModal";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { IdCard, Calendar, Clock, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { useMedicoHorarios } from "@/hooks/queries/useMedicos";
import CalendarSchedule from "@/components/CalendarSchedule";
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
import { useMedicos } from "@/hooks/queries/useMedicos";
import { useEspecialidades } from "@/hooks/queries/useEspecialidades";
import { Medico } from "@/api/types";
import { useDeleteMedico } from "@/hooks/mutations/useMedicoMutations";

export default function Doctors() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearchTerm = useDebounce(searchTerm, 300);
  const [filterSpecialty, setFilterSpecialty] = useState<string>("all");
  const [filterLocalidad, setFilterLocalidad] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(24);
  const [isNewDoctorModalOpen, setIsNewDoctorModalOpen] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState<Medico | null>(null);
  const [isDoctorDetailModalOpen, setIsDoctorDetailModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [doctorToDelete, setDoctorToDelete] = useState<Medico | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [doctorToEdit, setDoctorToEdit] = useState<Medico | null>(null);

  // Fetch data from API
  const { data: paginatedData, isLoading, error } = useMedicos({
    page: currentPage,
    per_page: itemsPerPage,
  });
  
  const deleteMedicoMutation = useDeleteMedico();
  
  const { data: especialidadesData } = useEspecialidades();

  const doctors: Medico[] = paginatedData?.items || [];
  const especialidades = especialidadesData?.items || [];

  // Query para horarios del médico seleccionado
  const { data: horariosData, isLoading: loadingHorarios } = useMedicoHorarios(selectedDoctor?.id_medico || 0);
  const horarios = horariosData || [];

  useEffect(() => {
    if (searchParams.get('nuevo') === 'true') {
      setIsNewDoctorModalOpen(true);
      searchParams.delete('nuevo');
      setSearchParams(searchParams);
    }
    
    // Si hay un médico seleccionado desde otra vista
    const medicoId = searchParams.get('medico');
    if (medicoId && doctors.length > 0) {
      const medico = doctors.find(m => m.id_medico === parseInt(medicoId));
      if (medico) {
        setSelectedDoctor(medico);
        setIsDoctorDetailModalOpen(true);
        
        // Limpiar el parámetro de la URL
        searchParams.delete('medico');
        setSearchParams(searchParams);
      }
    }
  }, [searchParams, setSearchParams, doctors]);

  const filteredDoctors = useMemo(() => {
    return doctors.filter(
      (doctor) => {
        const matchesSearch = doctor.nombre.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
          doctor.apellido.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
          doctor.matricula.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
          (doctor.especialidades || '').toLowerCase().includes(debouncedSearchTerm.toLowerCase());
        
        const matchesSpecialty = filterSpecialty === "all" || 
          (doctor.especialidades || '').toLowerCase().includes(filterSpecialty.toLowerCase());
        
        const matchesLocalidad = filterLocalidad === "all" ||
          (doctor.localidad || '').toLowerCase().includes(filterLocalidad.toLowerCase());
        
        return matchesSearch && matchesSpecialty && matchesLocalidad;
      }
    );
  }, [doctors, debouncedSearchTerm, filterSpecialty, filterLocalidad]);

  const totalPages = paginatedData?.pages || 1;
  const activeFiltersCount = [filterSpecialty !== "all", filterLocalidad !== "all"].filter(Boolean).length;

  const clearAllFilters = () => {
    setSearchTerm("");
    setFilterSpecialty("all");
    setFilterLocalidad("all");
  };

  const handleDoctorClick = (doctor: Medico) => {
    setSelectedDoctor(doctor);
    setIsDoctorDetailModalOpen(true);
  };

  const handleDeleteDoctor = (doctor: Medico) => {
    setDoctorToDelete(doctor);
    setIsDeleteModalOpen(true);
  };

  const confirmDeleteDoctor = async () => {
    if (!doctorToDelete) return;
    try {
      await deleteMedicoMutation.mutateAsync(doctorToDelete.id_medico);
      setIsDeleteModalOpen(false);
      setDoctorToDelete(null);
    } catch (error) {
      console.error('Error al eliminar médico:', error);
      // El error ya se muestra con toast en el hook
    }
  };

  const handleEditDoctor = (doctor: Medico) => {
    setDoctorToEdit(doctor);
    setIsEditMode(true);
    setIsNewDoctorModalOpen(true);
  };

  const handleCloseNewDoctorModal = (open: boolean) => {
    setIsNewDoctorModalOpen(open);
    if (!open) {
      setIsEditMode(false);
      setDoctorToEdit(null);
    }
  };

  // Get unique localidades
  const localidades = useMemo(() => {
    const uniqueLocalidades = new Set(doctors.map(d => d.localidad).filter(Boolean));
    return Array.from(uniqueLocalidades).sort();
  }, [doctors]);

  const getSpecialtyColor = (specialty: string) => {
    const colors: Record<string, string> = {
      "Cardiología": "bg-pink-100 dark:bg-pink-950 text-pink-700 dark:text-pink-300",
      "Traumatología": "bg-pink-200 dark:bg-pink-900 text-pink-800 dark:text-pink-200",
      "Clínica Médica": "bg-pink-50 dark:bg-pink-950/50 text-pink-600 dark:text-pink-400",
    };
    return colors[specialty] || "bg-pink-100 dark:bg-pink-950 text-pink-700 dark:text-pink-300";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-pink-50/20 dark:to-pink-950/10">
      <div className="container mx-auto p-6 space-y-6 max-w-7xl">
        {/* Header */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Médicos</h1>
              <p className="text-sm text-muted-foreground mt-1">
                Gestión de profesionales y especialidades
              </p>
            </div>
            <Button size="sm" className="gap-2" onClick={() => setIsNewDoctorModalOpen(true)}>
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Nuevo Médico</span>
            </Button>
          </div>
        </div>

      {/* Búsqueda y Filtros - Compact Design */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          <Input
            placeholder="Buscar por nombre, matrícula o especialidad..."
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
                      setFilterSpecialty("all");
                      setFilterLocalidad("all");
                    }}
                    className="h-auto p-1 text-xs"
                  >
                    Limpiar
                  </Button>
                )}
              </div>

              <div className="space-y-3">
                <div className="space-y-2">
                  <Label className="text-xs font-medium">Especialidad</Label>
                  <Select value={filterSpecialty} onValueChange={setFilterSpecialty}>
                    <SelectTrigger className="h-9">
                      <SelectValue placeholder="Todas las especialidades" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todas</SelectItem>
                      {especialidades.map((especialidad) => (
                        <SelectItem key={especialidad.id_especialidad} value={especialidad.nombre}>
                          {especialidad.nombre}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-xs font-medium">Localidad</Label>
                  <Select value={filterLocalidad} onValueChange={setFilterLocalidad}>
                    <SelectTrigger className="h-9">
                      <SelectValue placeholder="Todas las localidades" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todas</SelectItem>
                      {localidades.map((localidad) => (
                        <SelectItem key={localidad} value={localidad}>
                          {localidad}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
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

      {/* Tabla de Médicos */}
      {isLoading && (
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <Loader2 className="w-12 h-12 mx-auto mb-4 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">Cargando médicos...</p>
          </div>
        </div>
      )}

      {error && (
        <Card className="border-dashed border-destructive/50">
          <CardContent className="py-12">
            <div className="text-center">
              <p className="text-sm text-destructive font-medium">Error al cargar médicos</p>
              <p className="text-xs text-muted-foreground mt-1">{error.message}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {!isLoading && !error && (
        <>
          {/* Desktop Table */}
          <Card className="hidden md:block overflow-hidden">
            <CardContent className="p-0">
              {/* Header */}
              <div className="grid grid-cols-12 gap-4 px-6 py-3 bg-muted/30 border-b font-medium text-sm">
                <div className="col-span-1">Foto</div>
                <div className="col-span-3">Médico</div>
                <div className="col-span-6">Especialidades</div>
                <div className="col-span-2 text-center">Acciones</div>
              </div>

              {/* Body */}
              {filteredDoctors.map((doctor) => {
                const especialidades = (doctor.especialidades || '').split(',').map(e => e.trim()).filter(Boolean);
                return (
                  <div 
                    key={doctor.id_medico}
                    className="grid grid-cols-12 gap-4 px-6 py-3 border-b last:border-b-0 hover:bg-muted/50 transition-colors items-center cursor-pointer"
                    onClick={() => handleDoctorClick(doctor)}
                  >
                      {/* Avatar */}
                      <div className="col-span-1">
                        <Avatar className="w-10 h-10">
                          <AvatarImage src={doctor.img_url || undefined} alt={`${doctor.nombre} ${doctor.apellido}`} />
                          <AvatarFallback className="bg-muted text-foreground font-semibold text-sm">
                            {doctor.nombre[0]}{doctor.apellido[0]}
                          </AvatarFallback>
                        </Avatar>
                      </div>

                      {/* Nombre */}
                      <div className="col-span-3">
                        <p className="font-semibold text-sm">
                          {doctor.apellido}, {doctor.nombre}
                        </p>
                        {doctor.localidad && (
                          <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3 h-3" />
                            {doctor.localidad}
                            {doctor.provincia && `, ${doctor.provincia}`}
                          </p>
                        )}
                      </div>

                      {/* Especialidades */}
                      <div className="col-span-6">
                        <div className="flex flex-wrap gap-1.5">
                          {especialidades.map((esp, idx) => (
                            <Badge key={idx} variant="secondary" className="text-xs">
                              {esp}
                            </Badge>
                          ))}
                          {especialidades.length === 0 && (
                            <span className="text-sm text-muted-foreground">Sin especialidades</span>
                          )}
                        </div>
                      </div>

                      {/* Acciones */}
                      <div className="col-span-2 flex items-center justify-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDoctorClick(doctor);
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
                            handleEditDoctor(doctor);
                          }}
                          className="h-8 w-8 p-0"
                          title="Editar médico"
                        >
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteDoctor(doctor);
                          }}
                          className="h-8 w-8 p-0"
                          style={{ color: '#FF005E' }}
                          title="Eliminar médico"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                    </div>
                  </div>
                );
              })}

              {filteredDoctors.length === 0 && (
                <div className="text-center py-16 text-muted-foreground">
                    <div className="mx-auto w-16 h-16 mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                      <Stethoscope className="w-8 h-8 text-primary" />
                    </div>
                    <p className="text-lg font-medium mb-2">No se encontraron médicos</p>
                    <p className="text-sm max-w-md mx-auto">
                      {doctors?.length === 0 
                        ? "No hay médicos registrados en el sistema" 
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
              )}
            </CardContent>
          </Card>

          {/* Mobile Cards */}
          <div className="md:hidden space-y-3">
            {filteredDoctors.map((doctor) => {
              const especialidades = (doctor.especialidades || '').split(',').map(e => e.trim()).filter(Boolean);
              return (
                <Card key={doctor.id_medico} className="overflow-hidden">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3 mb-3">
                      <Avatar className="w-12 h-12 flex-shrink-0">
                        <AvatarImage src={doctor.img_url || undefined} alt={`${doctor.nombre} ${doctor.apellido}`} />
                        <AvatarFallback className="bg-muted text-foreground font-semibold text-sm">
                          {doctor.nombre[0]}{doctor.apellido[0]}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm">
                          Dr. {doctor.apellido}, {doctor.nombre}
                        </p>
                        {doctor.localidad && (
                          <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3 h-3" />
                            {doctor.localidad}
                            {doctor.provincia && `, ${doctor.provincia}`}
                          </p>
                        )}
                      </div>
                    </div>

                    {especialidades.length > 0 && (
                      <div className="mb-3">
                        <div className="flex flex-wrap gap-1.5">
                          {especialidades.map((esp, idx) => (
                            <Badge key={idx} variant="secondary" className="text-xs">
                              {esp}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1 h-8"
                        onClick={() => handleDoctorClick(doctor)}
                      >
                        <Eye className="w-4 h-4 mr-1.5" />
                        Ver Info Completa
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={(e) => { e.stopPropagation(); handleEditDoctor(doctor); }}
                        title="Editar médico"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteDoctor(doctor);
                        }}
                        title="Eliminar médico"
                        style={{ color: '#FF005E' }}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}

            {filteredDoctors.length === 0 && (
              <Card className="border-dashed">
                <CardContent className="py-16">
                  <div className="text-center text-muted-foreground">
                    <div className="mx-auto w-16 h-16 mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                      <Stethoscope className="w-8 h-8 text-primary" />
                    </div>
                    <p className="text-lg font-medium mb-2">No se encontraron médicos</p>
                    <p className="text-sm max-w-md mx-auto">
                      {doctors?.length === 0 
                        ? "No hay médicos registrados en el sistema" 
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
          </div>

          {/* Pagination - Siempre visible sin scroll */}
          {filteredDoctors.length > 0 && (
            <div className="flex items-center justify-center sm:justify-between gap-4 pt-4 sticky bottom-0 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 pb-4 border-t mt-4">
              <p className="text-sm text-muted-foreground hidden sm:block">
                Página {currentPage} de {totalPages} • {filteredDoctors.length} médicos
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

      {/* New Doctor Modal */}
      <NewDoctorModal 
        open={isNewDoctorModalOpen} 
        onOpenChange={handleCloseNewDoctorModal}
        editMode={isEditMode}
        doctorData={doctorToEdit || undefined}
      />

      {/* Doctor Detail Modal */}
      <Dialog open={isDoctorDetailModalOpen} onOpenChange={setIsDoctorDetailModalOpen}>
        <DialogContent className="sm:max-w-[700px] max-h-[85vh]">
          <DialogHeader showBackButton={true} onBack={() => setIsDoctorDetailModalOpen(false)}>
            <DialogTitle className="flex items-center gap-2">
              <Stethoscope className="w-5 h-5" />
              Información del Médico
            </DialogTitle>
            <DialogDescription>Datos profesionales y horarios de atención</DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[65vh] pr-4">
            {selectedDoctor && (
              <div className="space-y-6">
                {/* Foto y Datos Básicos */}
                <div className="flex items-start gap-4">
                  <Avatar className="w-20 h-20">
                    <AvatarImage src={selectedDoctor.img_url || undefined} alt={`${selectedDoctor.nombre} ${selectedDoctor.apellido}`} />
                    <AvatarFallback className="bg-primary/10 text-lg">
                      <User className="w-10 h-10 text-muted-foreground" />
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 space-y-2">
                    <div>
                      <h3 className="text-xl font-semibold">
                        Dr. {selectedDoctor.apellido}, {selectedDoctor.nombre}
                      </h3>
                      <p className="text-sm text-muted-foreground flex items-center gap-1.5 mt-1">
                        <IdCard className="w-3.5 h-3.5" />
                        Mat. {selectedDoctor.matricula}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {(selectedDoctor.especialidades || '').split(',').map(e => e.trim()).filter(Boolean).map((esp, index) => (
                        <Badge key={index} variant="secondary">
                          {esp}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Contacto */}
                <div className="space-y-4">
                  <h3 className="text-sm font-semibold text-foreground">Contacto</h3>
                  <div className="space-y-3">
                    {selectedDoctor.telefono && (
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/10 rounded-lg">
                          <Phone className="w-4 h-4 text-primary" />
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Teléfono</p>
                          <p className="text-sm font-medium">{selectedDoctor.telefono}</p>
                        </div>
                      </div>
                    )}
                    {selectedDoctor.email && (
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/10 rounded-lg">
                          <Mail className="w-4 h-4 text-primary" />
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Email</p>
                          <p className="text-sm font-medium">{selectedDoctor.email}</p>
                        </div>
                      </div>
                    )}
                    {(selectedDoctor.localidad || selectedDoctor.provincia) && (
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/10 rounded-lg">
                          <MapPin className="w-4 h-4 text-primary" />
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Ubicación</p>
                          <p className="text-sm font-medium">
                            {selectedDoctor.localidad}
                            {selectedDoctor.provincia && `, ${selectedDoctor.provincia}`}
                          </p>
                        </div>
                      </div>
                    )}
                    {selectedDoctor.nro_documento && (
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/10 rounded-lg">
                          <IdCard className="w-4 h-4 text-primary" />
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Documento</p>
                          <p className="text-sm font-medium">{selectedDoctor.nro_documento}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <Separator />

                {/* Horarios de Atención */}
                <div className="space-y-4">
                  <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    Horarios de Atención
                  </h3>
                  {loadingHorarios ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="w-6 h-6 animate-spin text-primary" />
                    </div>
                  ) : horarios.length > 0 ? (
                    <CalendarSchedule 
                      horarios={horarios.map(h => ({
                        dia_semana: h.dia_semana,
                        hora_inicio: h.hora_desde,
                        hora_fin: h.hora_hasta
                      }))}
                    />
                  ) : (
                    <div className="text-center py-8">
                      <Clock className="w-12 h-12 mx-auto text-muted-foreground/50 mb-3" />
                      <p className="text-sm text-muted-foreground">No hay horarios registrados</p>
                    </div>
                  )}
                </div>

                {/* Botón cerrar */}
                <div className="pt-4 border-t">
                  <Button 
                    onClick={() => setIsDoctorDetailModalOpen(false)}
                    className="w-full"
                  >
                    Cerrar
                  </Button>
                </div>
              </div>
            )}
          </ScrollArea>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <Dialog open={isDeleteModalOpen} onOpenChange={setIsDeleteModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Confirmar eliminación</DialogTitle>
            <DialogDescription>
              ¿Estás seguro de que deseas eliminar al médico{' '}
              <span className="font-semibold">
                Dr. {doctorToDelete?.apellido}, {doctorToDelete?.nombre}
              </span>
              ? Esta acción no se puede deshacer.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-3 mt-4">
            <Button
              variant="outline"
              onClick={() => setIsDeleteModalOpen(false)}
              disabled={deleteMedicoMutation.isPending}
            >
              Cancelar
            </Button>
            <Button
              onClick={confirmDeleteDoctor}
              disabled={deleteMedicoMutation.isPending}
              style={{ background: '#FF005E', color: 'white' }}
            >
              {deleteMedicoMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Eliminando...
                </>
              ) : (
                'Eliminar Médico'
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      </div>
    </div>
  );
}
