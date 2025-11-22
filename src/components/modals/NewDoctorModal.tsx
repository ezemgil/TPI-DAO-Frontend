import { useState, useMemo, useRef, useEffect } from "react";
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
import { Check, ChevronsUpDown, X, Upload, User, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useNavigate } from "react-router-dom";
import { useProvincias } from "@/hooks/queries/useProvincias";
import { useLocalidades } from "@/hooks/queries/useLocalidades";
import { useEspecialidades } from "@/hooks/queries/useEspecialidades";
import { useTiposDocumento } from "@/hooks/queries/useTiposDocumento";
import { useCreateMedico } from "@/hooks/mutations/useMedicoMutations";
import { useUploadMedicoFoto } from "@/hooks/mutations/useMedicoFoto";
import { useUpdateMedico } from "@/hooks/mutations/useMedicoMutations";
import { useMedicoHorarios } from "@/hooks/queries/useMedicos";
import { Medico } from "@/api/types";

interface NewDoctorModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  fromDashboard?: boolean;
  editMode?: boolean;
  doctorData?: Medico;
}

interface Horario {
  id_horario?: number;
  dia_semana: string;
  hora_desde: string;
  hora_hasta: string;
}

const diasSemana = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];

export function NewDoctorModal({ open, onOpenChange, fromDashboard, editMode = false, doctorData }: NewDoctorModalProps) {
  const navigate = useNavigate();
  
  // Mutations
  const createMedicoMutation = useCreateMedico();
  const uploadFotoMutation = useUploadMedicoFoto();
  const updateMedicoMutation = useUpdateMedico();
  
  // Fetch real data from backend
  const { data: tiposDocumento = [], isLoading: loadingTiposDoc } = useTiposDocumento();
  const { data: provincias = [], isLoading: loadingProvincias } = useProvincias();
  const { data: allLocalidades = [], isLoading: loadingLocalidades } = useLocalidades();
  const { data: especialidadesData, isLoading: loadingEspecialidades } = useEspecialidades();
  const especialidades = especialidadesData?.items || [];
  
  // Fetch horarios for editing
  const { data: horariosData, isLoading: loadingHorarios } = useMedicoHorarios(editMode && doctorData ? doctorData.id_medico : 0);
  
  const [formData, setFormData] = useState({
    nombre: "",
    apellido: "",
    id_tipo_documento: 0,
    nro_documento: "",
    matricula: "",
    telefono: "",
    email: "",
    img_url: "",
    id_localidad: 0,
    id_provincia: 0,
    especialidades: [] as number[],
    horarios: [] as Horario[],
  });

  // Reset form when opening for new doctor
  useEffect(() => {
    if (open && !editMode) {
      setFormData({
        nombre: "",
        apellido: "",
        id_tipo_documento: 0,
        nro_documento: "",
        matricula: "",
        telefono: "",
        email: "",
        img_url: "",
        id_localidad: 0,
        id_provincia: 0,
        especialidades: [],
        horarios: [],
      });
      setImagePreview("");
      setSelectedFile(null);
      setErrors({});
      setNuevoHorario({
        dia_semana: "",
        hora_desde: "",
        hora_hasta: "",
      });
    }
  }, [open, editMode]);

  // Prefill when editing
  useEffect(() => {
    if (open && editMode && doctorData) {
      // Map especialidades to ids. Backend may return: comma-separated string, array of ids,
      // array of objects or array of names. Try to handle common cases.
      const espIds: number[] = [];
      if (doctorData.especialidades && especialidades) {
        const raw = (doctorData as any).especialidades;
        if (Array.isArray(raw)) {
          raw.forEach((item: any) => {
            if (typeof item === 'number') {
              espIds.push(item);
            } else if (typeof item === 'string') {
              // try parse as id
              const parsed = parseInt(item, 10);
              if (!isNaN(parsed)) espIds.push(parsed);
              else {
                const found = especialidades.find(e => e.nombre.toLowerCase() === item.toLowerCase());
                if (found) espIds.push(found.id_especialidad);
              }
            } else if (typeof item === 'object' && item !== null) {
              if (item.id_especialidad) espIds.push(item.id_especialidad);
              else if (item.nombre) {
                const found = especialidades.find(e => e.nombre.toLowerCase() === item.nombre.toLowerCase());
                if (found) espIds.push(found.id_especialidad);
              }
            }
          });
        } else if (typeof raw === 'string') {
          const names = raw.split(',').map((s: string) => s.trim()).filter(Boolean);
          names.forEach((name: string) => {
            const found = especialidades.find(e => e.nombre.toLowerCase() === name.toLowerCase());
            if (found) espIds.push(found.id_especialidad);
          });
        }
      }

      // Determine provincia id: prefer explicit id if provided, otherwise try to match by name
      let provinciaId = (doctorData as any).id_provincia || 0;
      if (!provinciaId && (doctorData as any).provincia) {
        const prov = (provincias || []).find(p => p.nombre.toLowerCase() === (doctorData as any).provincia.toLowerCase());
        if (prov) provinciaId = prov.id_provincia;
      }

      setFormData({
        nombre: doctorData.nombre || "",
        apellido: doctorData.apellido || "",
        id_tipo_documento: (doctorData as any).id_tipo_documento || 0,
        nro_documento: (doctorData as any).nro_documento || "",
        matricula: doctorData.matricula || "",
        telefono: doctorData.telefono || "",
        email: doctorData.email || "",
        img_url: doctorData.img_url || "",
        id_localidad: (doctorData as any).id_localidad || 0,
        id_provincia: provinciaId || 0,
        especialidades: espIds,
        horarios: (doctorData as any).horarios || [],
      });

      // Show existing image in preview when editing
      if ((doctorData as any).img_url) {
        setImagePreview((doctorData as any).img_url);
      } else {
        setImagePreview("");
      }
      setSelectedFile(null);
    }
  }, [open, editMode, doctorData, especialidades, provincias]);

  // Prefill horarios when editing
  useEffect(() => {
    if (editMode && doctorData && horariosData && horariosData.length > 0) {
      setFormData(prev => ({
        ...prev,
        horarios: horariosData.map(h => ({
          id_horario: h.id_horario,
          dia_semana: h.dia_semana,
          hora_desde: h.hora_desde,
          hora_hasta: h.hora_hasta,
        })),
      }));
    }
  }, [editMode, doctorData, horariosData]);

  const [imagePreview, setImagePreview] = useState<string>("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [openTipoDoc, setOpenTipoDoc] = useState(false);
  const [openProvincia, setOpenProvincia] = useState(false);
  const [openLocalidad, setOpenLocalidad] = useState(false);
  const [openEspecialidad, setOpenEspecialidad] = useState(false);
  const [openHoraDesde, setOpenHoraDesde] = useState(false);
  const [openHoraHasta, setOpenHoraHasta] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [nuevoHorario, setNuevoHorario] = useState<Horario>({
    dia_semana: "",
    hora_desde: "",
    hora_hasta: "",
  });

  // Generar bloques de tiempo cada 30 minutos de 00:00 a 23:30
  const bloquesHorarios = useMemo(() => {
    const bloques: string[] = [];
    for (let hour = 0; hour < 24; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        const horaStr = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        bloques.push(horaStr);
      }
    }
    return bloques;
  }, []);

  // Filtrar bloques de hora_hasta según hora_desde
  const bloquesHoraHasta = useMemo(() => {
    if (!nuevoHorario.hora_desde) return bloquesHorarios;
    const [horaDesde, minutoDesde] = nuevoHorario.hora_desde.split(':').map(Number);
    const minutosDesde = horaDesde * 60 + minutoDesde;
    
    return bloquesHorarios.filter(bloque => {
      const [hora, minuto] = bloque.split(':').map(Number);
      const minutos = hora * 60 + minuto;
      return minutos > minutosDesde; // Hora hasta debe ser posterior a hora desde
    });
  }, [nuevoHorario.hora_desde, bloquesHorarios]);

  const filteredLocalidades = useMemo(() => {
    if (!formData.id_provincia) return [];
    return allLocalidades.filter(loc => loc.id_provincia === formData.id_provincia);
  }, [formData.id_provincia, allLocalidades]);

  const selectedTipoDoc = tiposDocumento.find(td => td.id_tipo_documento === formData.id_tipo_documento);
  const selectedProvincia = provincias.find(p => p.id_provincia === formData.id_provincia);
  const selectedLocalidad = allLocalidades.find(l => l.id_localidad === formData.id_localidad);
  const selectedEspecialidades = especialidades.filter(e => formData.especialidades.includes(e.id_especialidad));

  const handleProvinciaChange = (provinciaId: number) => {
    setFormData({ ...formData, id_provincia: provinciaId, id_localidad: 0 });
  };

  const toggleEspecialidad = (especialidadId: number) => {
    setFormData(prev => ({
      ...prev,
      especialidades: prev.especialidades.includes(especialidadId)
        ? prev.especialidades.filter(e => e !== especialidadId)
        : [...prev.especialidades, especialidadId]
    }));
  };

  // Función auxiliar para verificar si dos horarios se solapan
  const horariosSeSolapan = (h1Desde: string, h1Hasta: string, h2Desde: string, h2Hasta: string): boolean => {
    // Convertir horas a minutos para comparación
    const [h1DesdeH, h1DesdeM] = h1Desde.split(':').map(Number);
    const [h1HastaH, h1HastaM] = h1Hasta.split(':').map(Number);
    const [h2DesdeH, h2DesdeM] = h2Desde.split(':').map(Number);
    const [h2HastaH, h2HastaM] = h2Hasta.split(':').map(Number);
    
    const h1DesdeMin = h1DesdeH * 60 + h1DesdeM;
    const h1HastaMin = h1HastaH * 60 + h1HastaM;
    const h2DesdeMin = h2DesdeH * 60 + h2DesdeM;
    const h2HastaMin = h2HastaH * 60 + h2HastaM;
    
    // Dos horarios se solapan si:
    // - h1 empieza antes de que termine h2 Y
    // - h2 empieza antes de que termine h1
    return h1DesdeMin < h2HastaMin && h2DesdeMin < h1HastaMin;
  };

  // Función para validar solapamiento de horarios
  const validarSolapamientoHorario = (nuevoHorario: Horario, horariosExistentes: Horario[]): string | null => {
    const { dia_semana, hora_desde, hora_hasta } = nuevoHorario;
    
    if (!dia_semana || !hora_desde || !hora_hasta) {
      return "Horario incompleto";
    }
    
    // Validar formato de horas
    if (!/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/.test(hora_desde) || !/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/.test(hora_hasta)) {
      return "Formato de hora inválido. Use HH:MM";
    }
    
    // Validar que hora_desde < hora_hasta
    if (hora_desde >= hora_hasta) {
      return "La hora de inicio debe ser anterior a la hora de fin";
    }
    
    // Verificar solapamientos con horarios existentes del mismo día
    for (const horario of horariosExistentes) {
      if (horario.dia_semana === dia_semana) {
        if (horariosSeSolapan(hora_desde, hora_hasta, horario.hora_desde, horario.hora_hasta)) {
          return `El horario se solapa con ${horario.hora_desde} - ${horario.hora_hasta} en ${dia_semana}`;
        }
      }
    }
    
    return null;
  };

  const agregarHorario = () => {
    if (nuevoHorario.dia_semana && nuevoHorario.hora_desde && nuevoHorario.hora_hasta) {
      // Validar solapamiento con horarios existentes
      const error = validarSolapamientoHorario(nuevoHorario, formData.horarios);
      if (error) {
        setErrors({ ...errors, nuevoHorario: error });
        return;
      }
      
      setFormData(prev => ({
        ...prev,
        horarios: [...prev.horarios, nuevoHorario]
      }));
      setNuevoHorario({ dia_semana: "", hora_desde: "", hora_hasta: "" });
      setErrors({ ...errors, nuevoHorario: undefined });
    }
  };

  const eliminarHorario = (index: number) => {
    setFormData(prev => ({
      ...prev,
      horarios: prev.horarios.filter((_, i) => i !== index)
    }));
  };

  const handleImageClick = () => {
    fileInputRef.current?.click();
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      // Crear preview de la imagen
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
      
      // En producción, aquí se subiría al backend y se obtendría la URL
      // Por ahora simulamos que se guardará el nombre del archivo
      setFormData({ ...formData, img_url: file.name });
    }
  };

  const handleRemoveImage = () => {
    setImagePreview("");
    setSelectedFile(null);
    setFormData({ ...formData, img_url: "" });
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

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
    if (!formData.matricula.trim()) {
      newErrors.matricula = "La matrícula es requerida";
    }
    if (!formData.telefono.trim()) {
      newErrors.telefono = "El teléfono es requerido";
    }
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "El email no es válido";
    }
    if (!formData.id_provincia) {
      newErrors.id_provincia = "Debe seleccionar una provincia";
    }
    if (!formData.id_localidad) {
      newErrors.id_localidad = "Debe seleccionar una localidad";
    }
    if (formData.especialidades.length === 0) {
      newErrors.especialidades = "Debe seleccionar al menos una especialidad";
    }
    if (!editMode && formData.horarios.length === 0) {
      newErrors.horarios = "Debe agregar al menos un horario";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      // 1. Preparar datos del médico (sin la foto)
      const medicoData = {
        nombre: formData.nombre,
        apellido: formData.apellido,
        id_tipo_documento: formData.id_tipo_documento,
        nro_documento: formData.nro_documento,
        matricula: formData.matricula,
        telefono: formData.telefono || undefined,
        email: formData.email || undefined,
        id_localidad: formData.id_localidad,
        biografia: undefined,
        especialidades: formData.especialidades,
        horarios: formData.horarios,
      };

      // 2. Crear o actualizar el médico
      let medicoId: number | null = null;
      if (editMode && doctorData) {
        await updateMedicoMutation.mutateAsync({ id: doctorData.id_medico, data: medicoData });
        medicoId = doctorData.id_medico;
      } else {
        medicoId = await createMedicoMutation.mutateAsync(medicoData);
      }

      // 3. Si hay una foto seleccionada, subirla
      if (selectedFile && medicoId) {
        await uploadFotoMutation.mutateAsync({
          id: medicoId,
          file: selectedFile,
        });
      }

      // 4. Cerrar modal y limpiar
      onOpenChange(false);

      // Solo redirigir si viene desde el dashboard
      if (fromDashboard) {
        navigate("/medicos");
      }

      // Resetear formulario
      setFormData({
        nombre: "",
        apellido: "",
        id_tipo_documento: 0,
        nro_documento: "",
        matricula: "",
        telefono: "",
        email: "",
        img_url: "",
        id_localidad: 0,
        id_provincia: 0,
        especialidades: [],
        horarios: [],
      });
      setImagePreview("");
      setSelectedFile(null);
      setErrors({});
    } catch (error) {
      console.error("Error al crear médico:", error);
      // El error ya se muestra con toast en el hook
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[650px]">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">{editMode ? 'Editar Médico' : 'Nuevo Médico'}</DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            {editMode ? 'Modifique los datos del médico según sea necesario.' : 'Complete los datos del nuevo médico'}
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="max-h-[65vh] pr-4">
          <form className="space-y-4">
            {/* Foto del Médico */}
            <div className="flex justify-center">
              <div className="relative">
                <Avatar className="w-24 h-24 cursor-pointer border-2 border-border hover:border-primary transition-colors" onClick={handleImageClick}>
                  <AvatarImage src={imagePreview} alt="Foto del médico" />
                  <AvatarFallback className="bg-muted">
                    <User className="w-12 h-12 text-muted-foreground" />
                  </AvatarFallback>
                </Avatar>
                {imagePreview ? (
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    className="absolute -top-2 -right-2 h-6 w-6 rounded-full"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveImage();
                    }}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="secondary"
                    size="icon"
                    className="absolute -bottom-1 -right-1 h-7 w-7 rounded-full"
                    onClick={handleImageClick}
                  >
                    <Upload className="h-4 w-4" />
                  </Button>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageChange}
                />
              </div>
            </div>
            <p className="text-xs text-center text-muted-foreground -mt-2">
              Click en la imagen para cargar una foto
            </p>

            {/* Datos Personales */}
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

            {/* Tipo y Número de Documento */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className={errors.id_tipo_documento ? "text-destructive" : ""}>Tipo de Documento *</Label>
                <Popover open={openTipoDoc} onOpenChange={setOpenTipoDoc}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={openTipoDoc}
                      className={cn("w-full justify-between", errors.id_tipo_documento && "border-destructive")}
                      disabled={loadingTiposDoc}
                    >
                      {loadingTiposDoc ? (
                        <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Cargando...</>
                      ) : selectedTipoDoc ? (
                        selectedTipoDoc.nombre
                      ) : (
                        "Seleccione tipo..."
                      )}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-[200px] p-0">
                    <Command>
                      <CommandInput placeholder="Buscar tipo..." />
                      <CommandList>
                        <CommandEmpty>No se encontró el tipo.</CommandEmpty>
                        <CommandGroup>
                          {tiposDocumento.map((tipo) => (
                            <CommandItem
                              key={tipo.id_tipo_documento}
                              value={tipo.nombre}
                              onSelect={() => {
                                setFormData({ ...formData, id_tipo_documento: tipo.id_tipo_documento });
                                setOpenTipoDoc(false);
                              }}
                            >
                              <Check
                                className={cn(
                                  "mr-2 h-4 w-4",
                                  formData.id_tipo_documento === tipo.id_tipo_documento ? "opacity-100" : "opacity-0"
                                )}
                              />
                              {tipo.nombre}
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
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

            {/* Matrícula */}
            <div className="space-y-2">
              <Label htmlFor="matricula" className={errors.matricula ? "text-destructive" : ""}>Matrícula *</Label>
              <Input
                id="matricula"
                value={formData.matricula}
                onChange={(e) => setFormData({ ...formData, matricula: e.target.value })}
                placeholder="Ingrese la matrícula"
                className={errors.matricula ? "border-destructive" : ""}
              />
              {errors.matricula && <p className="text-xs text-destructive">{errors.matricula}</p>}
            </div>

            {/* Especialidades */}
            <div className="space-y-2">
              <Label className={errors.especialidades ? "text-destructive" : ""}>Especialidades *</Label>
              <Popover open={openEspecialidad} onOpenChange={setOpenEspecialidad}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={openEspecialidad}
                    className={cn("w-full justify-between", errors.especialidades && "border-destructive")}
                  >
                    {selectedEspecialidades.length > 0
                      ? `${selectedEspecialidades.length} seleccionadas`
                      : "Seleccione especialidades..."}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-full p-0">
                  <Command>
                    <CommandInput placeholder="Buscar especialidad..." />
                    <CommandList>
                      <CommandEmpty>No se encontró la especialidad.</CommandEmpty>
                      <CommandGroup>
                        {especialidades.map((especialidad) => (
                          <CommandItem
                            key={especialidad.id_especialidad}
                            value={especialidad.nombre}
                            onSelect={() => toggleEspecialidad(especialidad.id_especialidad)}
                          >
                            <Check
                              className={cn(
                                "mr-2 h-4 w-4",
                                formData.especialidades.includes(especialidad.id_especialidad) ? "opacity-100" : "opacity-0"
                              )}
                            />
                            {especialidad.nombre}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
              {selectedEspecialidades.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {selectedEspecialidades.map((esp) => (
                    <Badge key={esp.id_especialidad} variant="secondary">
                      {esp.nombre}
                      <X
                        className="ml-1 h-3 w-3 cursor-pointer"
                        onClick={() => toggleEspecialidad(esp.id_especialidad)}
                      />
                    </Badge>
                  ))}
                </div>
              )}
              {errors.especialidades && <p className="text-xs text-destructive">{errors.especialidades}</p>}
            </div>

            {/* Contacto */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="telefono" className={errors.telefono ? "text-destructive" : ""}>Teléfono *</Label>
                <Input
                  id="telefono"
                  value={formData.telefono}
                  onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                  placeholder="Ingrese el teléfono"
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
                  placeholder="Ingrese el email"
                  className={errors.email ? "border-destructive" : ""}
                />
                {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
              </div>
            </div>

            {/* Provincia y Localidad */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className={errors.id_provincia ? "text-destructive" : ""}>Provincia *</Label>
                <Popover open={openProvincia} onOpenChange={setOpenProvincia}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={openProvincia}
                      className={cn("w-full justify-between", errors.id_provincia && "border-destructive")}
                    >
                      {selectedProvincia ? selectedProvincia.nombre : "Seleccione provincia..."}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-[250px] p-0">
                    <Command>
                      <CommandInput placeholder="Buscar provincia..." />
                      <CommandList>
                        <CommandEmpty>No se encontró la provincia.</CommandEmpty>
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
                                  formData.id_provincia === provincia.id_provincia ? "opacity-100" : "opacity-0"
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
                <Label className={errors.id_localidad ? "text-destructive" : ""}>Localidad *</Label>
                <Popover open={openLocalidad} onOpenChange={setOpenLocalidad}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={openLocalidad}
                      className={cn("w-full justify-between", errors.id_localidad && "border-destructive")}
                      disabled={!formData.id_provincia}
                    >
                      {selectedLocalidad ? selectedLocalidad.nombre : "Seleccione localidad..."}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-[250px] p-0">
                    <Command>
                      <CommandInput placeholder="Buscar localidad..." />
                      <CommandList>
                        <CommandEmpty>No se encontró la localidad.</CommandEmpty>
                        <CommandGroup>
                          {allLocalidades.filter(loc => loc.id_provincia === formData.id_provincia).map((localidad) => (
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

            {/* Horarios */}
            <div className="space-y-2">
              <Label className={errors.horarios ? "text-destructive" : ""}>Horarios de Atención {editMode ? '' : '*'}</Label>
              <div className="border rounded-md p-3 space-y-3">
                <div className="grid grid-cols-12 gap-2">
                  <div className="col-span-5">
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full justify-between text-xs"
                        >
                          {nuevoHorario.dia_semana || "Día"}
                          <ChevronsUpDown className="ml-1 h-3 w-3" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-[150px] p-0">
                        <Command>
                          <CommandInput placeholder="Buscar día..." />
                          <CommandList>
                            <CommandEmpty>Día no encontrado.</CommandEmpty>
                            <CommandGroup>
                              {diasSemana.map((dia) => (
                                <CommandItem
                                  key={dia}
                                  value={dia}
                                  onSelect={() => setNuevoHorario({ ...nuevoHorario, dia_semana: dia })}
                                >
                                  {dia}
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </div>
                  <div className="col-span-3">
                    <Popover open={openHoraDesde} onOpenChange={setOpenHoraDesde}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full justify-between text-xs"
                        >
                          {nuevoHorario.hora_desde || "Desde"}
                          <ChevronsUpDown className="ml-1 h-3 w-3" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-[200px] p-0" align="start">
                        <Command>
                          <CommandInput placeholder="Buscar hora..." />
                          <CommandList>
                            <CommandEmpty>Hora no encontrada.</CommandEmpty>
                            <CommandGroup>
                              <ScrollArea className="h-[200px]">
                                {bloquesHorarios.map((hora) => (
                                  <CommandItem
                                    key={hora}
                                    value={hora}
                                    onSelect={() => {
                                      setNuevoHorario({ ...nuevoHorario, hora_desde: hora, hora_hasta: "" });
                                      setOpenHoraDesde(false);
                                    }}
                                  >
                                    <Check
                                      className={cn(
                                        "mr-2 h-4 w-4",
                                        nuevoHorario.hora_desde === hora ? "opacity-100" : "opacity-0"
                                      )}
                                    />
                                    {hora}
                                  </CommandItem>
                                ))}
                              </ScrollArea>
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </div>
                  <div className="col-span-3">
                    <Popover open={openHoraHasta} onOpenChange={setOpenHoraHasta}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full justify-between text-xs"
                          disabled={!nuevoHorario.hora_desde}
                        >
                          {nuevoHorario.hora_hasta || "Hasta"}
                          <ChevronsUpDown className="ml-1 h-3 w-3" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-[200px] p-0" align="start">
                        <Command>
                          <CommandInput placeholder="Buscar hora..." />
                          <CommandList>
                            <CommandEmpty>Hora no encontrada.</CommandEmpty>
                            <CommandGroup>
                              <ScrollArea className="h-[200px]">
                                {bloquesHoraHasta.map((hora) => (
                                  <CommandItem
                                    key={hora}
                                    value={hora}
                                    onSelect={() => {
                                      setNuevoHorario({ ...nuevoHorario, hora_hasta: hora });
                                      setOpenHoraHasta(false);
                                    }}
                                  >
                                    <Check
                                      className={cn(
                                        "mr-2 h-4 w-4",
                                        nuevoHorario.hora_hasta === hora ? "opacity-100" : "opacity-0"
                                      )}
                                    />
                                    {hora}
                                  </CommandItem>
                                ))}
                              </ScrollArea>
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </div>
                  <div className="col-span-1">
                    <Button
                      type="button"
                      size="sm"
                      onClick={agregarHorario}
                      className="h-8 w-8 p-0"
                    >
                      +
                    </Button>
                  </div>
                </div>

                {errors.nuevoHorario && <p className="text-xs text-destructive mt-1">{errors.nuevoHorario}</p>}

                {formData.horarios.length > 0 && (
                  <div className="space-y-1 mt-2">
                    {formData.horarios.map((horario, index) => (
                      <div key={index} className="flex items-center justify-between bg-secondary/50 rounded px-2 py-1 text-sm">
                        <span>
                          {horario.dia_semana}: {horario.hora_desde} - {horario.hora_hasta}
                        </span>
                        <X
                          className="h-4 w-4 cursor-pointer hover:text-destructive"
                          onClick={() => eliminarHorario(index)}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
              {errors.horarios && <p className="text-xs text-destructive">{errors.horarios}</p>}
            </div>
          </form>
        </ScrollArea>
        <DialogFooter>
          <Button 
            variant="outline" 
            onClick={() => onOpenChange(false)}
            disabled={createMedicoMutation.isPending || uploadFotoMutation.isPending || (editMode && updateMedicoMutation.isPending)}
          >
            Cancelar
          </Button>
          <Button 
            onClick={handleSubmit}
            disabled={createMedicoMutation.isPending || uploadFotoMutation.isPending || (editMode && updateMedicoMutation.isPending)}
          >
            {(createMedicoMutation.isPending || uploadFotoMutation.isPending || (editMode && updateMedicoMutation.isPending)) ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                {uploadFotoMutation.isPending ? 'Subiendo foto...' : (editMode ? 'Actualizando...' : 'Creando médico...')}
              </>
            ) : (
              editMode ? 'Actualizar Médico' : 'Crear Médico'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
