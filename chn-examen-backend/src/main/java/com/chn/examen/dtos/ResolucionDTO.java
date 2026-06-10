package com.chn.examen.dtos;

public class ResolucionDTO {
    private String estado; // APROBADO o RECHAZADO
    private String detallesResolucion;

    // Getters y Setters
    public String getEstado() {
        return estado;
    }

    public void setEstado(String estado) {
        this.estado = estado;
    }

    public String getDetallesResolucion() {
        return detallesResolucion;
    }

    public void setDetallesResolucion(String detallesResolucion) {
        this.detallesResolucion = detallesResolucion;
    }
}