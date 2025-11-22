/**
 * Calcula la edad a partir de una fecha de nacimiento
 * @param fechaNacimiento - Fecha de nacimiento en formato string (YYYY-MM-DD) o Date
 * @returns Edad en años o null si no es válida
 */
export function calcularEdad(fechaNacimiento: string | Date | null | undefined): number | null {
  if (!fechaNacimiento) return null;
  
  try {
    let birthDate: Date;
    
    if (typeof fechaNacimiento === 'string') {
      // Para fechas en formato YYYY-MM-DD, agregar T00:00:00 para evitar problemas de zona horaria
      const dateStr = fechaNacimiento.includes('T') 
        ? fechaNacimiento 
        : `${fechaNacimiento}T00:00:00`;
      birthDate = new Date(dateStr);
    } else {
      birthDate = fechaNacimiento;
    }
    
    if (isNaN(birthDate.getTime())) return null;
    
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    return age >= 0 ? age : null;
  } catch {
    return null;
  }
}

/**
 * Formatea la edad para mostrar
 * @param edad - Edad en años
 * @returns String formateado "X años" o "N/A"
 */
export function formatearEdad(edad: number | null): string {
  if (edad === null || edad === undefined) return 'N/A';
  return `${edad} año${edad !== 1 ? 's' : ''}`;
}

/**
 * Calcula y formatea la edad en un solo paso
 * @param fechaNacimiento - Fecha de nacimiento
 * @returns String formateado "X años" o "N/A"
 */
export function obtenerEdadFormateada(fechaNacimiento: string | Date | null | undefined): string {
  const edad = calcularEdad(fechaNacimiento);
  return formatearEdad(edad);
}
