import { Propietario } from './propietario.model';

export interface Paciente {
  pacienteId: number;
  propietarioId: number;
  nombreMascota: string;
  especie: string;
  raza: string | null;
  sexo: string;
  fechaNacimiento: string | null;
  color: string | null;
  pesoKg: number | null;
  numeroChip: string | null;
  esterilizado: boolean;
  alergias: string | null;
  vacunasAlDia: boolean;
  observaciones: string | null;
  fechaRegistro: string;
  activo: boolean;
  propietario: Propietario | null;
}
