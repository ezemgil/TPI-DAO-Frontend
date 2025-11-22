import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Clock } from "lucide-react";

interface Horario {
  dia_semana: string;
  hora_inicio: string;
  hora_fin: string;
}

interface WeeklyScheduleProps {
  horarios: Horario[];
  title?: string;
  showTitle?: boolean;
}

const DIAS_SEMANA = [
  { key: "Lunes", label: "Lunes", short: "LUN" },
  { key: "Martes", label: "Martes", short: "MAR" },
  { key: "Miércoles", label: "Miércoles", short: "MIE" },
  { key: "Jueves", label: "Jueves", short: "JUE" },
  { key: "Viernes", label: "Viernes", short: "VIE" },
  { key: "Sábado", label: "Sábado", short: "SAB" },
  { key: "Domingo", label: "Domingo", short: "DOM" },
];

export default function WeeklySchedule({ horarios, title = "Horarios de Atención", showTitle = true }: WeeklyScheduleProps) {
  // Agrupar horarios por día
  const horariosAgrupados = horarios.reduce((acc, horario) => {
    if (!acc[horario.dia_semana]) {
      acc[horario.dia_semana] = [];
    }
    acc[horario.dia_semana].push(horario);
    return acc;
  }, {} as Record<string, Horario[]>);

  return (
    <Card>
      {showTitle && (
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="w-5 h-5" />
            {title}
          </CardTitle>
        </CardHeader>
      )}
      <CardContent className={showTitle ? "" : "p-6"}>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {DIAS_SEMANA.map((dia) => {
            const horariosDelDia = horariosAgrupados[dia.key];
            const tieneHorarios = horariosDelDia && horariosDelDia.length > 0;

            return (
              <div
                key={dia.key}
                className={`rounded-lg border-2 transition-all ${
                  tieneHorarios
                    ? "bg-green-50 dark:bg-green-950/20 border-green-300 dark:border-green-800"
                    : "bg-gray-50 dark:bg-gray-900/20 border-gray-200 dark:border-gray-800"
                }`}
              >
                {/* Header del día */}
                <div
                  className={`px-3 py-2 rounded-t-md ${
                    tieneHorarios
                      ? "bg-green-100 dark:bg-green-900/40"
                      : "bg-gray-100 dark:bg-gray-800/40"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs uppercase tracking-wide">
                      {dia.short}
                    </span>
                    {tieneHorarios && (
                      <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5 hidden sm:block">
                    {dia.label}
                  </p>
                </div>

                {/* Horarios */}
                <div className="p-3 space-y-1.5">
                  {tieneHorarios ? (
                    horariosDelDia.map((horario, idx) => (
                      <div
                        key={idx}
                        className="bg-white dark:bg-gray-900 rounded px-2 py-1.5 shadow-sm"
                      >
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-3 h-3 text-green-600 dark:text-green-400 flex-shrink-0" />
                          <span className="text-xs font-medium">
                            {horario.hora_inicio}
                          </span>
                          <span className="text-xs text-muted-foreground">-</span>
                          <span className="text-xs font-medium">
                            {horario.hora_fin}
                          </span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-4">
                      <p className="text-xs text-muted-foreground">No atiende</p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Leyenda */}
        <div className="flex items-center justify-center gap-6 mt-6 pt-4 border-t">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-green-500" />
            <span className="text-xs text-muted-foreground">Atiende</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded border-2 border-gray-300" />
            <span className="text-xs text-muted-foreground">No atiende</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
