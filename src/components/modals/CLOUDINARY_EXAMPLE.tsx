// Ejemplo de integración completa en NewDoctorModal.tsx

import { useUploadMedicoFoto } from '@/hooks/mutations/useMedicoFoto';

// Dentro del componente NewDoctorModal:

export function NewDoctorModal({ open, onOpenChange, fromDashboard }: NewDoctorModalProps) {
  // ... estados existentes ...
  
  // Agregar mutación de subida de foto
  const uploadFotoMutation = useUploadMedicoFoto();
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      // 1. Crear el médico primero (sin la foto)
      const medicoData = {
        nombre: formData.nombre,
        apellido: formData.apellido,
        id_tipo_documento: formData.id_tipo_documento,
        nro_documento: formData.nro_documento,
        matricula: formData.matricula,
        telefono: formData.telefono,
        email: formData.email,
        id_localidad: formData.id_localidad,
        especialidades: formData.especialidades,
        horarios: formData.horarios,
      };
      
      // Aquí debes usar tu hook/API para crear el médico
      // const newMedicoId = await createMedico(medicoData);
      const newMedicoId = 1; // Placeholder - reemplazar con el ID real
      
      // 2. Si hay una foto seleccionada, subirla
      if (selectedFile && newMedicoId) {
        await uploadFotoMutation.mutateAsync({
          id: newMedicoId,
          file: selectedFile,
        });
      }
      
      // 3. Cerrar modal y limpiar
      onOpenChange(false);
      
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
      setErrors({ submit: "Error al crear el médico. Intente nuevamente." });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  // En el JSX del botón de submit:
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {/* ... resto del JSX ... */}
      
      <DialogFooter className="pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={() => onOpenChange(false)}
          disabled={isSubmitting}
        >
          Cancelar
        </Button>
        <Button 
          type="button" 
          onClick={handleSubmit}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Creando...
            </>
          ) : (
            'Crear Médico'
          )}
        </Button>
      </DialogFooter>
    </Dialog>
  );
}
