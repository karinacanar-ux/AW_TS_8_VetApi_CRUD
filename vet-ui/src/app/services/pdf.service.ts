import { Injectable } from '@angular/core';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Propietario } from '../models/propietario.model';
import { Paciente } from '../models/paciente.model';

@Injectable({ providedIn: 'root' })
export class PdfService {

  /** Encabezado verde con logo para todos los reportes */
  private addHeader(doc: jsPDF, titulo: string): number {
    // Fondo verde esmeralda
    doc.setFillColor(4, 120, 87);
    doc.rect(0, 0, doc.internal.pageSize.getWidth(), 40, 'F');

    // Nombre de la clínica
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.setFont('helvetica', 'bold');
    doc.text('PetClinic Pro', 14, 18);

    // Subtítulo
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('Sistema de Gestión Veterinaria', 14, 26);

    // Título del reporte
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text(titulo, 14, 35);

    // Fecha de generación
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    const fecha = new Date().toLocaleDateString('es-EC', {
      year: 'numeric', month: 'long', day: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
    const pageWidth = doc.internal.pageSize.getWidth();
    doc.text(`Generado: ${fecha}`, pageWidth - 14, 35, { align: 'right' });

    // Resetear color
    doc.setTextColor(0, 0, 0);
    return 48; // Y donde empieza el contenido
  }

  /** Pie de página con número de página */
  private addFooter(doc: jsPDF): void {
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      doc.text(
        `PetClinic Pro - Página ${i} de ${pageCount}`,
        doc.internal.pageSize.getWidth() / 2,
        doc.internal.pageSize.getHeight() - 10,
        { align: 'center' }
      );
    }
  }

  /** ========== REPORTE: Lista de Propietarios ========== */
  generarReportePropietarios(propietarios: Propietario[]): void {
    const doc = new jsPDF('landscape');
    const startY = this.addHeader(doc, 'Reporte de Propietarios');

    const rows = propietarios.map((p, i) => [
      i + 1,
      `${p.nombres} ${p.apellidos}`,
      p.identificacionTipo,
      p.cedula || p.ruc || p.pasaporte || '-',
      p.telefono,
      p.email || '-',
      p.direccion || '-',
      p.activo ? 'Activo' : 'Inactivo'
    ]);

    autoTable(doc, {
      startY,
      head: [['#', 'Nombre Completo', 'Tipo ID', 'Identificación', 'Teléfono', 'Email', 'Dirección', 'Estado']],
      body: rows,
      theme: 'grid',
      headStyles: {
        fillColor: [4, 120, 87],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 9,
        halign: 'center'
      },
      bodyStyles: { fontSize: 8, cellPadding: 3 },
      alternateRowStyles: { fillColor: [241, 245, 249] },
      columnStyles: {
        0: { halign: 'center', cellWidth: 12 },
        7: { halign: 'center' }
      },
      margin: { left: 14, right: 14 }
    });

    // Resumen al final
    const finalY = (doc as any).lastAutoTable.finalY + 10;
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(4, 120, 87);
    doc.text(`Total de propietarios: ${propietarios.length}`, 14, finalY);
    const activos = propietarios.filter(p => p.activo).length;
    doc.text(`Activos: ${activos} | Inactivos: ${propietarios.length - activos}`, 14, finalY + 6);

    this.addFooter(doc);
    doc.save('reporte-propietarios.pdf');
  }

  /** ========== REPORTE: Lista de Pacientes ========== */
  generarReportePacientes(pacientes: Paciente[]): void {
    const doc = new jsPDF('landscape');
    const startY = this.addHeader(doc, 'Reporte de Pacientes (Mascotas)');

    const rows = pacientes.map((p, i) => [
      i + 1,
      p.nombreMascota,
      p.especie,
      p.raza || '-',
      p.sexo,
      p.color || '-',
      p.pesoKg ? `${p.pesoKg} kg` : '-',
      p.esterilizado ? 'Sí' : 'No',
      p.vacunasAlDia ? 'Sí' : 'No',
      p.propietario ? `${p.propietario.nombres} ${p.propietario.apellidos}` : '-',
      p.activo ? 'Activo' : 'Inactivo'
    ]);

    autoTable(doc, {
      startY,
      head: [['#', 'Mascota', 'Especie', 'Raza', 'Sexo', 'Color', 'Peso', 'Esteril.', 'Vacunas', 'Propietario', 'Estado']],
      body: rows,
      theme: 'grid',
      headStyles: {
        fillColor: [4, 120, 87],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 8,
        halign: 'center'
      },
      bodyStyles: { fontSize: 7.5, cellPadding: 2.5 },
      alternateRowStyles: { fillColor: [241, 245, 249] },
      columnStyles: {
        0: { halign: 'center', cellWidth: 10 },
        7: { halign: 'center' },
        8: { halign: 'center' },
        10: { halign: 'center' }
      },
      margin: { left: 14, right: 14 }
    });

    const finalY = (doc as any).lastAutoTable.finalY + 10;
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(4, 120, 87);
    doc.text(`Total de pacientes: ${pacientes.length}`, 14, finalY);
    const especies = [...new Set(pacientes.map(p => p.especie))];
    doc.text(`Especies registradas: ${especies.join(', ')}`, 14, finalY + 6);

    this.addFooter(doc);
    doc.save('reporte-pacientes.pdf');
  }

  /** ========== REPORTE: Ficha individual de Paciente ========== */
  generarFichaPaciente(paciente: Paciente): void {
    const doc = new jsPDF();
    const startY = this.addHeader(doc, 'Ficha Clínica del Paciente');
    let y = startY;

    // Nombre destacado
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(4, 120, 87);
    doc.text(paciente.nombreMascota, 14, y);
    y += 10;

    // Sección: Datos del Paciente
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 41, 59);
    doc.text('Datos del Paciente', 14, y);
    y += 2;
    doc.setDrawColor(4, 120, 87);
    doc.setLineWidth(0.5);
    doc.line(14, y, 196, y);
    y += 8;

    const dataPaciente = [
      ['Especie', paciente.especie],
      ['Raza', paciente.raza || 'No especificada'],
      ['Sexo', paciente.sexo],
      ['Fecha Nacimiento', paciente.fechaNacimiento || 'No especificada'],
      ['Color', paciente.color || 'No especificado'],
      ['Peso', paciente.pesoKg ? `${paciente.pesoKg} kg` : 'No registrado'],
      ['Número de Chip', paciente.numeroChip || 'Sin chip'],
      ['Esterilizado', paciente.esterilizado ? 'Sí' : 'No'],
      ['Vacunas al Día', paciente.vacunasAlDia ? 'Sí' : 'No'],
      ['Estado', paciente.activo ? 'Activo' : 'Inactivo'],
    ];

    autoTable(doc, {
      startY: y,
      body: dataPaciente,
      theme: 'plain',
      columnStyles: {
        0: { fontStyle: 'bold', cellWidth: 50, textColor: [71, 85, 105] },
        1: { cellWidth: 130 }
      },
      bodyStyles: { fontSize: 10, cellPadding: 3 },
      margin: { left: 14, right: 14 }
    });

    y = (doc as any).lastAutoTable.finalY + 10;

    // Alergias destacadas
    if (paciente.alergias) {
      doc.setFillColor(254, 242, 242);
      doc.roundedRect(14, y, 182, 18, 3, 3, 'F');
      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(220, 38, 38);
      doc.text('ALERGIAS:', 20, y + 7);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(30, 41, 59);
      doc.text(paciente.alergias, 55, y + 7);
      y += 24;
    }

    // Observaciones
    if (paciente.observaciones) {
      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(71, 85, 105);
      doc.text('Observaciones:', 14, y);
      y += 5;
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(30, 41, 59);
      const lines = doc.splitTextToSize(paciente.observaciones, 180);
      doc.text(lines, 14, y);
      y += lines.length * 5 + 8;
    }

    // Sección: Datos del Propietario
    if (paciente.propietario) {
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(30, 41, 59);
      doc.text('Datos del Propietario', 14, y);
      y += 2;
      doc.line(14, y, 196, y);
      y += 8;

      const prop = paciente.propietario;
      const dataProp = [
        ['Nombre', `${prop.nombres} ${prop.apellidos}`],
        ['Identificación', `${prop.identificacionTipo}: ${prop.cedula || prop.ruc || prop.pasaporte}`],
        ['Teléfono', prop.telefono],
        ['Email', prop.email || 'No registrado'],
        ['Dirección', prop.direccion || 'No registrada'],
      ];

      autoTable(doc, {
        startY: y,
        body: dataProp,
        theme: 'plain',
        columnStyles: {
          0: { fontStyle: 'bold', cellWidth: 50, textColor: [71, 85, 105] },
          1: { cellWidth: 130 }
        },
        bodyStyles: { fontSize: 10, cellPadding: 3 },
        margin: { left: 14, right: 14 }
      });
    }

    this.addFooter(doc);
    doc.save(`ficha-${paciente.nombreMascota.toLowerCase().replace(/\s+/g, '-')}.pdf`);
  }

  /** ========== REPORTE: General de la Clínica ========== */
  generarReporteGeneral(propietarios: Propietario[], pacientes: Paciente[]): void {
    const doc = new jsPDF();
    const startY = this.addHeader(doc, 'Reporte General de la Clínica');
    let y = startY;

    // Título sección
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(4, 120, 87);
    doc.text('Resumen Estadístico', 14, y);
    y += 10;

    const totalProp = propietarios.length;
    const propActivos = propietarios.filter(p => p.activo).length;
    const totalPac = pacientes.length;
    const pacActivos = pacientes.filter(p => p.activo).length;
    const esterilizados = pacientes.filter(p => p.esterilizado).length;
    const vacunados = pacientes.filter(p => p.vacunasAlDia).length;

    const statsData = [
      ['Total Propietarios', totalProp.toString(), 'Activos', propActivos.toString(), 'Inactivos', (totalProp - propActivos).toString()],
      ['Total Pacientes', totalPac.toString(), 'Activos', pacActivos.toString(), 'Inactivos', (totalPac - pacActivos).toString()],
      ['Esterilizados', esterilizados.toString(), 'Sin esterilizar', (totalPac - esterilizados).toString(), 'Vacunas al día', vacunados.toString()],
    ];

    autoTable(doc, {
      startY: y,
      body: statsData,
      theme: 'grid',
      bodyStyles: { fontSize: 9, cellPadding: 4, halign: 'center' },
      alternateRowStyles: { fillColor: [209, 250, 229] },
      columnStyles: {
        0: { fontStyle: 'bold', fillColor: [4, 120, 87], textColor: [255, 255, 255] },
        2: { fontStyle: 'bold', fillColor: [4, 120, 87], textColor: [255, 255, 255] },
        4: { fontStyle: 'bold', fillColor: [4, 120, 87], textColor: [255, 255, 255] }
      },
      margin: { left: 14, right: 14 }
    });

    y = (doc as any).lastAutoTable.finalY + 15;

    // Pacientes por especie
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(4, 120, 87);
    doc.text('Pacientes por Especie', 14, y);
    y += 8;

    const especieCount: Record<string, number> = {};
    pacientes.forEach(p => {
      especieCount[p.especie] = (especieCount[p.especie] || 0) + 1;
    });

    const especieRows = Object.entries(especieCount).map(([especie, count]) => [
      especie, count.toString(), `${((count / totalPac) * 100).toFixed(1)}%`
    ]);

    autoTable(doc, {
      startY: y,
      head: [['Especie', 'Cantidad', 'Porcentaje']],
      body: especieRows,
      theme: 'grid',
      headStyles: {
        fillColor: [4, 120, 87],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        halign: 'center'
      },
      bodyStyles: { fontSize: 9, cellPadding: 4, halign: 'center' },
      alternateRowStyles: { fillColor: [241, 245, 249] },
      margin: { left: 14, right: 80 }
    });

    this.addFooter(doc);
    doc.save('reporte-general-clinica.pdf');
  }
}
