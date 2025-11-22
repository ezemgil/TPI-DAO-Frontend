import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type AppointmentStatus = "Creado" | "Atendido" | "Finalizado" | "Cancelado" | "Reprogramado" | "Pendiente" | "Confirmado" | "Completado" | "Ausente";

interface StatusBadgeProps {
  status: AppointmentStatus;
  className?: string;
}

const statusConfig = {
  Creado: {
    variant: "pending",
    className: "bg-blue-500 text-white",
  },
  Atendido: {
    variant: "confirmed",
    className: "bg-purple-500 text-white",
  },
  Finalizado: {
    variant: "completed",
    className: "bg-status-completed text-status-completed-foreground",
  },
  Cancelado: {
    variant: "canceled",
    className: "bg-status-canceled text-status-canceled-foreground",
  },
  Reprogramado: {
    variant: "rescheduled",
    className: "bg-status-rescheduled text-status-rescheduled-foreground",
  },
  Pendiente: {
    variant: "pending",
    className: "bg-status-pending text-status-pending-foreground",
  },
  Confirmado: {
    variant: "confirmed",
    className: "bg-status-confirmed text-status-confirmed-foreground",
  },
  Completado: {
    variant: "completed",
    className: "bg-status-completed text-status-completed-foreground",
  },
  Ausente: {
    variant: "absent",
    className: "bg-status-absent text-status-absent-foreground",
  },
} as const;

export const StatusBadge = ({ status, className }: StatusBadgeProps) => {
  const config = statusConfig[status];
  
  return (
    <Badge className={cn(config.className, "font-medium pointer-events-none", className)}>
      {status}
    </Badge>
  );
};
