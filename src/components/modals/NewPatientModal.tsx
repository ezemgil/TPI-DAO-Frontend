import { useState, useMemo, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Check, ChevronsUpDown, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router-dom";
import { useProvincias } from "@/hooks/queries/useProvincias";
import { useLocalidades, useLocalidad } from "@/hooks/queries/useLocalidades";
import { useTiposDocumento } from "@/hooks/queries/useTiposDocumento";
import { useCreatePaciente, useUpdatePaciente } from "@/hooks/mutations/usePacienteMutations";
import { CreatePacienteDTO, Paciente } from "@/api/types";
import { useQueryClient } from "@tanstack/react-query";
import { localidadKeys } from "@/hooks/queries/useLocalidades";

interface NewPatientModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  fromDashboard?: boolean;
  editMode?: boolean;
  patientData?: Paciente;
}

export function NewPatientModal({ open, onOpenChange, fromDashboard, editMode = false, patientData }: NewPatientModalProps) {
  const [formData, setFormData] = useState<CreatePacienteDTO>({
    nombre: "",
    apellido: "",
    id_tipo_documento: 0,
    nro_documento: "",
    telefono: "",
    email: "",
    calle: "",
    nro_calle: "",
    id_localidad: 0,
    fecha_nacimiento: "",
  });

  const [selectedProvinciaId, setSelectedProvinciaId] = useState<number>(0);
  const [openProvincia, setOpenProvincia] = useState(false);
  const [openLocalidad, setOpenLocalidad] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Fetch data from API
  const { data: tiposDocumento = [], isLoading: isLoadingTiposDoc } = useTiposDocumento();
  const { data: provincias = [], isLoading: isLoadingProvincias } = useProvincias();
  const { data: localidades = [], isLoading: isLoadingLocalidades } = useLocalidades(selectedProvinciaId);
  const createPaciente = useCreatePaciente();
  const updatePaciente = useUpdatePaciente();
  const queryClient = useQueryClient();

  // Filter localidades by selected provincia
  const filteredLocalidades = useMemo(() => {
    if (!selectedProvinciaId) return [];
    return localidades.filter(loc => loc.id_provincia === selectedProvinciaId);
  }, [localidades, selectedProvinciaId]);

  const selectedProvincia = provincias.find(p => p.id_provincia === selectedProvinciaId);
  const selectedLocalidad = localidades.find(l => l.id_localidad === formData.id_localidad);

  // Reset localidad when provincia changes
  const handleProvinciaChange = (provinciaId: number) => {
    // Remove the current localidades query data to prevent showing old data
    if (selectedProvinciaId > 0) {
      queryClient.removeQueries({ queryKey: localidadKeys.byProvincia(selectedProvinciaId) });
    }
    setSelectedProvinciaId(provinciaId);
    setFormData({ ...formData, id_localidad: 0 });
  };

  // Load patient data when in edit mode - Step 1: Load basic data and provincia
  useEffect(() => {
    if (open && editMode && patientData) {
      // Set form data including localidad
      setFormData({
        nombre: patientData.nombre,
        apellido: patientData.apellido,
        id_tipo_documento: patientData.id_tipo_documento,
        nro_documento: patientData.nro_documento,
        telefono: patientData.telefono,
        email: patientData.email || "",
        calle: patientData.calle,
        nro_calle: patientData.nro_calle,
        id_localidad: patientData.id_localidad,
        fecha_nacimiento: patientData.fecha_nacimiento,
      });
      
      // Find provincia by name
      if (patientData.provincia && provincias.length > 0) {
        const provincia = provincias.find(p => p.nombre === patientData.provincia);
        if (provincia) {
          setSelectedProvinciaId(provincia.id_provincia);
        }
      }
    }
  }, [open, editMode, patientData, provincias]);

  // If provincia wasn't determined by name, try resolving it from the paciente's localidad id
  const { data: localidadById } = useLocalidad(patientData?.id_localidad || 0);
  useEffect(() => {
    if (open && editMode && patientData && localidadById && !selectedProvinciaId) {
      // localidadById includes id_provincia
      if ((localidadById as any).id_provincia) {
        setSelectedProvinciaId((localidadById as any).id_provincia);
        // Ensure id_localidad is set if not already (only during initial load)
        if (!formData.id_localidad) {
          setFormData(prev => ({
            ...prev,
            id_localidad: patientData.id_localidad,
          }));
        }
      }
    }
  }, [open, editMode, patientData, localidadById, selectedProvinciaId, formData.id_localidad]);

  // Reset form when modal closes
  useEffect(() => {
    if (!open) {
      setFormData({
        nombre: "",
        apellido: "",
        id_tipo_documento: 0,
        nro_documento: "",
        telefono: "",
        email: "",
        calle: "",
        nro_calle: "",
        id_localidad: 0,
        fecha_nacimiento: "",
      });
      setSelectedProvinciaId(0);
      setErrors({});
    }
  }, [open]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.nombre.trim()) {
      newErrors.nombre = "El nombre es requerido";
    }
    if (!formData.apellido.trim()) {
      newErrors.apellido = "El apellido es requerido";
    }
    if (!formData.id_tipo_documento) {
      newErrors.id_tipo_documento = "Debe seleccionar un tipo de documento";
    }
    if (!formData.nro_documento.trim()) {
      newErrors.nro_documento = "El número de documento es requerido";
    }
    if (!formData.telefono.trim()) {
      newErrors.telefono = "El teléfono es requerido";
    }
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "El email no es válido";
    }
    if (!formData.calle.trim()) {
      newErrors.calle = "La calle es requerida";
    }
    if (!formData.nro_calle.trim()) {
      newErrors.nro_calle = "El número de calle es requerido";
    }
    if (!selectedProvinciaId) {
      newErrors.id_provincia = "Debe seleccionar una provincia";
    }
    if (!formData.id_localidad) {
      newErrors.id_localidad = "Debe seleccionar una localidad";
    }
    if (formData.fecha_nacimiento) {
      const fechaNac = new Date(formData.fecha_nacimiento);
      const hoy = new Date();
      hoy.setHours(0, 0, 0, 0);
      
      if (fechaNac > hoy) {
        newErrors.fecha_nacimiento = "La fecha de nacimiento no puede ser posterior a hoy";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const navigate = useNavigate();

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }
    
    try {
      if (editMode && patientData) {
        // UPDATE existing patient
        await updatePaciente.mutateAsync({
          id: patientData.id_paciente,
          data: formData
        });
      } else {
        // CREATE new patient
        await createPaciente.mutateAsync(formData);
      }
      
      onOpenChange(false);
      
      // Solo redirigir si viene desde el dashboard
      if (fromDashboard && !editMode) {
        navigate("/pacientes");
      }
    } catch (error) {
      // Error already handled by mutation hook with toast
      console.error("Error creating patient:", error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh]">
        <DialogHeader showBackButton={true} onBack={() => onOpenChange(false)}>
          <DialogTitle className="text-xl font-semibold">
            {editMode ? "Editar Paciente" : "Nuevo Paciente"}
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            {editMode 
              ? "Modifique los datos del paciente según sea necesario." 
              : "Complete los datos para registrar un nuevo paciente en el sistema."}
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="max-h-[60vh] pr-3">
          <div className="grid gap-4 py-4 px-1">{/* Agregado px-1 para padding horizontal */}
            {/* Datos Personales */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-foreground">Datos Personales</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="nombre" className={errors.nombre ? "text-destructive" : ""}>Nombre *</Label>
                  <Input
                    id="nombre"
                    value={formData.nombre}
                    onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                    placeholder="Ingrese el nombre"
                    className={errors.nombre ? "border-destructive" : ""}
                  />
                  {errors.nombre && <p className="text-xs text-destructive">{errors.nombre}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="apellido" className={errors.apellido ? "text-destructive" : ""}>Apellido *</Label>
                  <Input
                    id="apellido"
                    value={formData.apellido}
                    onChange={(e) => setFormData({ ...formData, apellido: e.target.value })}
                    placeholder="Ingrese el apellido"
                    className={errors.apellido ? "border-destructive" : ""}
                  />
                  {errors.apellido && <p className="text-xs text-destructive">{errors.apellido}</p>}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="tipo_documento" className={errors.id_tipo_documento ? "text-destructive" : ""}>Tipo de Documento *</Label>
                  <Select
                    value={formData.id_tipo_documento ? formData.id_tipo_documento.toString() : ""}
                    onValueChange={(value) => setFormData({ ...formData, id_tipo_documento: parseInt(value) })}
                    disabled={isLoadingTiposDoc}
                  >
                    <SelectTrigger className={cn(errors.id_tipo_documento && "border-destructive")}>
                      <SelectValue placeholder={isLoadingTiposDoc ? "Cargando..." : "Seleccionar tipo..."} />
                    </SelectTrigger>
                    <SelectContent>
                      {tiposDocumento.map((tipo) => (
                        <SelectItem key={tipo.id_tipo_documento} value={tipo.id_tipo_documento.toString()}>
                          {tipo.nombre}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.id_tipo_documento && <p className="text-xs text-destructive">{errors.id_tipo_documento}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="nro_documento" className={errors.nro_documento ? "text-destructive" : ""}>Número de Documento *</Label>
                  <Input
                    id="nro_documento"
                    value={formData.nro_documento}
                    onChange={(e) => setFormData({ ...formData, nro_documento: e.target.value })}
                    placeholder="Ingrese el número"
                    className={errors.nro_documento ? "border-destructive" : ""}
                  />
                  {errors.nro_documento && <p className="text-xs text-destructive">{errors.nro_documento}</p>}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="fecha_nacimiento" className={errors.fecha_nacimiento ? "text-destructive" : ""}>
                  Fecha de Nacimiento
                </Label>
                <Input
                  id="fecha_nacimiento"
                  type="date"
                  max={new Date().toISOString().split('T')[0]}
                  value={formData.fecha_nacimiento || ""}
                  onChange={(e) => setFormData({ ...formData, fecha_nacimiento: e.target.value })}
                  className={errors.fecha_nacimiento ? "border-destructive" : ""}
                />
                {errors.fecha_nacimiento && (
                  <p className="text-xs text-destructive">{errors.fecha_nacimiento}</p>
                )}
              </div>
            </div>

            {/* Datos de Contacto */}
            <div className="space-y-4 pt-4 border-t">
              <h3 className="text-sm font-semibold text-foreground">Datos de Contacto</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="telefono" className={errors.telefono ? "text-destructive" : ""}>Teléfono *</Label>
                  <Input
                    id="telefono"
                    value={formData.telefono}
                    onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                    placeholder="Ej: 3516123456"
                    className={errors.telefono ? "border-destructive" : ""}
                  />
                  {errors.telefono && <p className="text-xs text-destructive">{errors.telefono}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email" className={errors.email ? "text-destructive" : ""}>Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="ejemplo@email.com"
                    className={errors.email ? "border-destructive" : ""}
                  />
                  {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="calle" className={errors.calle ? "text-destructive" : ""}>Calle *</Label>
                <Input
                  id="calle"
                  value={formData.calle}
                  onChange={(e) => setFormData({ ...formData, calle: e.target.value })}
                  placeholder="Nombre de la calle"
                  className={errors.calle ? "border-destructive" : ""}
                />
                {errors.calle && <p className="text-xs text-destructive">{errors.calle}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="nro_calle" className={errors.nro_calle ? "text-destructive" : ""}>Número *</Label>
                <Input
                  id="nro_calle"
                  value={formData.nro_calle}
                  onChange={(e) => setFormData({ ...formData, nro_calle: e.target.value })}
                  placeholder="Número de calle"
                  className={errors.nro_calle ? "border-destructive" : ""}
                />
                {errors.nro_calle && <p className="text-xs text-destructive">{errors.nro_calle}</p>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="provincia" className={errors.id_provincia ? "text-destructive" : ""}>Provincia *</Label>
                  <Popover open={openProvincia} onOpenChange={setOpenProvincia}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={openProvincia}
                        className={cn("w-full justify-between", errors.id_provincia && "border-destructive")}
                        disabled={isLoadingProvincias}
                      >
                        {isLoadingProvincias ? (
                          <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Cargando...</>
                        ) : selectedProvincia ? (
                          selectedProvincia.nombre
                        ) : (
                          "Buscar provincia..."
                        )}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[300px] p-0">
                      <Command>
                        <CommandInput placeholder="Buscar provincia..." />
                        <CommandList>
                          <CommandEmpty>No se encontraron provincias.</CommandEmpty>
                          <CommandGroup>
                            {provincias.map((provincia) => (
                              <CommandItem
                                key={provincia.id_provincia}
                                value={provincia.nombre}
                                onSelect={() => {
                                  handleProvinciaChange(provincia.id_provincia);
                                  setOpenProvincia(false);
                                }}
                              >
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4",
                                    selectedProvinciaId === provincia.id_provincia ? "opacity-100" : "opacity-0"
                                  )}
                                />
                                {provincia.nombre}
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                  {errors.id_provincia && <p className="text-xs text-destructive">{errors.id_provincia}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="localidad" className={errors.id_localidad ? "text-destructive" : ""}>Localidad *</Label>
                  <Popover open={openLocalidad} onOpenChange={setOpenLocalidad}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={openLocalidad}
                        className={cn("w-full justify-between", errors.id_localidad && "border-destructive")}
                        disabled={!selectedProvinciaId || isLoadingLocalidades}
                      >
                        {isLoadingLocalidades ? (
                          <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Cargando...</>
                        ) : selectedLocalidad ? (
                          selectedLocalidad.nombre
                        ) : selectedProvinciaId ? (
                          "Buscar localidad..."
                        ) : (
                          "Primero seleccione provincia"
                        )}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[300px] p-0">
                      <Command>
                        <CommandInput placeholder="Buscar localidad..." />
                        <CommandList>
                          <CommandEmpty>No se encontraron localidades.</CommandEmpty>
                          <CommandGroup>
                            {filteredLocalidades.map((localidad) => (
                              <CommandItem
                                key={localidad.id_localidad}
                                value={localidad.nombre}
                                onSelect={() => {
                                  setFormData({ ...formData, id_localidad: localidad.id_localidad });
                                  setOpenLocalidad(false);
                                }}
                              >
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4",
                                    formData.id_localidad === localidad.id_localidad ? "opacity-100" : "opacity-0"
                                  )}
                                />
                                {localidad.nombre}
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                  {errors.id_localidad && <p className="text-xs text-destructive">{errors.id_localidad}</p>}
                </div>
              </div>
            </div>
          </div>
        </ScrollArea>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={createPaciente.isPending || updatePaciente.isPending}>
            Cancelar
          </Button>
          <Button onClick={handleSubmit} disabled={createPaciente.isPending || updatePaciente.isPending}>
            {(createPaciente.isPending || updatePaciente.isPending) ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {editMode ? "Actualizando..." : "Creando..."}
              </>
            ) : (
              editMode ? "Actualizar Paciente" : "Registrar Paciente"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
