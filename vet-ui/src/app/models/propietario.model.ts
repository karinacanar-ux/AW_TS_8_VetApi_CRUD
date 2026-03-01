import { Paciente } from './paciente.model';

export interface Propietario {
  propietarioId: number;
  nombres: string;
  apellidos: string;
  telefono: string;
  identificacionTipo: string;
  cedula: string | null;
  ruc: string | null;
  pasaporte: string | null;
  email: string | null;
  direccion: string | null;
  fechaRegistro: string;
  activo: boolean;
  pacientes: Paciente[];
}
