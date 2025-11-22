import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { usePacientes } from "@/hooks/queries/usePacientes";
import { useMedicos } from "@/hooks/queries/useMedicos";
import { useTurnos } from "@/hooks/queries/useTurnos";
import { useCreateReceta } from "@/hooks/mutations/useRecetaMutations";
import { Loader2 } from "lucide-react";
import { Turno } from "@/api/types";

interface NewPrescriptionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  appointmentId?: number;
  appointmentData?: Turno;
  onSuccess?: () => void;
}

export function NewPrescriptionModal({ open, onOpenChange, appointmentId, appointmentData, onSuccess }: NewPrescriptionModalProps) {
  const [formData, setFormData] = useState({
    id_paciente: "",
    id_medico: "",
    id_turno: appointmentId?.toString() || "",
    detalle: ""
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Fetch data
  const { data: pacientes } = usePacientes();
  const { data: medicos } = useMedicos();
  const { data: turnosData } = useTurnos();

  // Mutations
  const createRecetaMutation = useCreateReceta();

  // Reset form when modal opens/closes or appointmentId/appointmentData changes
  useEffect(() => {
    if (open) {
      if (appointmentData) {
        // Pre-fill from appointment data
        setFormData({
          id_paciente: appointmentData.paciente?.id_paciente?.toString() || "",
          id_medico: appointmentData.medico?.id_medico?.toString() || "",
          id_turno: appointmentData.id_turno?.toString() || "",
          detalle: ""
        });
      } else {
        setFormData({
          id_paciente: "",
          id_medico: "",
          id_turno: appointmentId?.toString() || "",
          detalle: ""
        });
      }
      setErrors({});
    }
  }, [open, appointmentId, appointmentData]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // Only require patient/doctor selection if not pre-filled from appointment
    if (!appointmentData) {
      if (!formData.id_paciente) {
        newErrors.id_paciente = "Debe seleccionar un paciente";
      }
      if (!formData.id_medico) {
        newErrors.id_medico = "Debe seleccionar un médico";
      }
    }
    
    if (!formData.detalle.trim()) {
      newErrors.detalle = "El detalle de la prescripción es requerido";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validateForm()) {
      return;
    }

    const recetaData = {
      id_paciente: parseInt(formData.id_paciente),
      id_medico: parseInt(formData.id_medico),
      id_turno: parseInt(formData.id_turno),
      detalle: formData.detalle.trim()
    };

    createRecetaMutation.mutate(recetaData, {
      onSuccess: () => {
        onOpenChange(false);
        if (onSuccess) {
          onSuccess();
        }
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>Nueva Receta</DialogTitle>
          <DialogDescription>
            Complete los datos para emitir una nueva receta médica.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4 max-h-[60vh] overflow-y-auto pr-2">
          {appointmentData && (
            <div className="bg-muted/50 rounded-lg p-4 border">
              <h4 className="font-medium text-sm mb-3">Datos del Turno</h4>
              <div className="grid grid-cols-1 gap-2 text-sm">
                <div>
                  <span className="text-muted-foreground">Paciente: </span>
                  <span className="font-medium">
                    {appointmentData.paciente ? `${appointmentData.paciente.apellido}, ${appointmentData.paciente.nombre}` : 'No disponible'}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">Médico: </span>
                  <span className="font-medium">
                    {appointmentData.medico ? `Dr. ${appointmentData.medico.apellido}, ${appointmentData.medico.nombre}` : 'No disponible'}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">Fecha: </span>
                  <span className="font-medium">{appointmentData.fecha} - {appointmentData.hora}</span>
                </div>
              </div>
            </div>
          )}
          
          {!appointmentData && (
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="paciente" className={errors.id_paciente ? "text-destructive" : ""}>Paciente *</Label>
                <Select
                  value={formData.id_paciente}
                  onValueChange={(value) => setFormData({ ...formData, id_paciente: value })}
                  disabled={createRecetaMutation.isPending}
                >
                  <SelectTrigger id="paciente" className={errors.id_paciente ? "border-destructive" : ""}>
                    <SelectValue placeholder="Seleccionar paciente" />
                  </SelectTrigger>
                  <SelectContent>
                    {pacientes?.items?.map((paciente) => (
                      <SelectItem key={paciente.id_paciente} value={paciente.id_paciente.toString()}>
                        {paciente.apellido}, {paciente.nombre} - {paciente.nro_documento}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.id_paciente && <p className="text-xs text-destructive">{errors.id_paciente}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="medico" className={errors.id_medico ? "text-destructive" : ""}>Médico *</Label>
                <Select
                  value={formData.id_medico}
                  onValueChange={(value) => setFormData({ ...formData, id_medico: value })}
                  disabled={createRecetaMutation.isPending}
                >
                  <SelectTrigger id="medico" className={errors.id_medico ? "border-destructive" : ""}>
                    <SelectValue placeholder="Seleccionar médico" />
                  </SelectTrigger>
                  <SelectContent>
                    {medicos?.items?.map((medico) => (
                      <SelectItem key={medico.id_medico} value={medico.id_medico.toString()}>
                        Dr. {medico.apellido}, {medico.nombre}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.id_medico && <p className="text-xs text-destructive">{errors.id_medico}</p>}
              </div>
            </div>
          )}

          {!appointmentData && (
            <div className="space-y-2">
              <Label htmlFor="turno">Turno Asociado (Opcional)</Label>
              <Select
                value={formData.id_turno}
                onValueChange={(value) => setFormData({ ...formData, id_turno: value })}
                disabled={createRecetaMutation.isPending}
              >
                <SelectTrigger id="turno">
                  <SelectValue placeholder="Seleccionar turno" />
                </SelectTrigger>
                <SelectContent>
                  {turnosData?.items?.map((turno) => (
                    <SelectItem key={turno.id_turno} value={turno.id_turno.toString()}>
                      Turno #{turno.id_turno} - {turno.fecha} {turno.hora}
                      {turno.paciente && ` - ${turno.paciente.apellido}, ${turno.paciente.nombre}`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="detalle" className={errors.detalle ? "text-destructive" : ""}>Detalle de Prescripción *</Label>
            <Textarea
              id="detalle"
              placeholder="Ingrese el detalle completo de la prescripción médica..."
              value={formData.detalle}
              onChange={(e) => setFormData({ ...formData, detalle: e.target.value })}
              rows={6}
              className={errors.detalle ? "border-destructive" : ""}
              disabled={createRecetaMutation.isPending}
            />
            {errors.detalle ? (
              <p className="text-xs text-destructive">{errors.detalle}</p>
            ) : (
              <p className="text-xs text-muted-foreground">
                Ingrese los medicamentos, dosis, indicaciones y cualquier información relevante
              </p>
            )}
          </div>
        </div>
        <DialogFooter>
          <Button 
            variant="outline" 
            onClick={() => onOpenChange(false)}
            disabled={createRecetaMutation.isPending}
          >
            Cancelar
          </Button>
          <Button 
            onClick={handleSubmit}
            disabled={createRecetaMutation.isPending}
          >
            {createRecetaMutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Creando...
              </>
            ) : (
              "Crear Receta"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
