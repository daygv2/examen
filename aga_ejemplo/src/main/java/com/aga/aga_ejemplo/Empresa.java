package com.aga.aga_ejemplo;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDateTime;

@Entity
@Table(name = "tbl_empresa")
public class Empresa {

    @Id
    @Column(name = "id_empresa", length = 36)
    private String idEmpresa;

    @Column(name = "id_rubro", length = 36)
    private String idRubro;

    @Column(name = "nombre_empresa", nullable = false, length = 255)
    private String nombreEmpresa;

    @Column(name = "nombre_comercial", length = 255)
    private String nombreComercial;

    @Column(name = "nit", length = 50)
    private String nit;

    @Column(name = "vista_pos", length = 20)
    private String vistaPos;

    @Column(name = "direccion", length = 255)
    private String direccion;

    @Column(name = "telefono", length = 50)
    private String telefono;

    @Column(name = "id_moneda_base", length = 36)
    private String idMonedaBase;

    @Column(name = "permitir_inventario_negativo")
    private Boolean permitirInventarioNegativo; // tinyint(1) se mapea como Boolean en Java

    @Column(name = "estado_suscripcion")
    private String estadoSuscripcion; // Al ser ENUM, lo manejamos como String por simplicidad

    @Column(name = "fecha_vencimiento_prueba")
    private LocalDateTime fechaVencimientoPrueba; // datetime se mapea como LocalDateTime

    // --- GETTERS Y SETTERS ---

    public String getIdEmpresa() {
        return idEmpresa;
    }

    public void setIdEmpresa(String idEmpresa) {
        this.idEmpresa = idEmpresa;
    }

    public String getIdRubro() {
        return idRubro;
    }

    public void setIdRubro(String idRubro) {
        this.idRubro = idRubro;
    }

    public String getNombreEmpresa() {
        return nombreEmpresa;
    }

    public void setNombreEmpresa(String nombreEmpresa) {
        this.nombreEmpresa = nombreEmpresa;
    }

    public String getNombreComercial() {
        return nombreComercial;
    }

    public void setNombreComercial(String nombreComercial) {
        this.nombreComercial = nombreComercial;
    }

    public String getNit() {
        return nit;
    }

    public void setNit(String nit) {
        this.nit = nit;
    }

    public String getVistaPos() {
        return vistaPos;
    }

    public void setVistaPos(String vistaPos) {
        this.vistaPos = vistaPos;
    }

    public String getDireccion() {
        return direccion;
    }

    public void setDireccion(String direccion) {
        this.direccion = direccion;
    }

    public String getTelefono() {
        return telefono;
    }

    public void setTelefono(String telefono) {
        this.telefono = telefono;
    }

    public String getIdMonedaBase() {
        return idMonedaBase;
    }

    public void setIdMonedaBase(String idMonedaBase) {
        this.idMonedaBase = idMonedaBase;
    }

    public Boolean getPermitirInventarioNegativo() {
        return permitirInventarioNegativo;
    }

    public void setPermitirInventarioNegativo(Boolean permitirInventarioNegativo) {
        this.permitirInventarioNegativo = permitirInventarioNegativo;
    }

    public String getEstadoSuscripcion() {
        return estadoSuscripcion;
    }

    public void setEstadoSuscripcion(String estadoSuscripcion) {
        this.estadoSuscripcion = estadoSuscripcion;
    }

    public LocalDateTime getFechaVencimientoPrueba() {
        return fechaVencimientoPrueba;
    }

    public void setFechaVencimientoPrueba(LocalDateTime fechaVencimientoPrueba) {
        this.fechaVencimientoPrueba = fechaVencimientoPrueba;
    }
}