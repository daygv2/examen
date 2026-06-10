package com.chn.examen.models;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "tbl_solicitudes_prestamo")
public class Prestamo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_solicitud")
    private Integer idSolicitud;

    @ManyToOne
    @JoinColumn(name = "id_cliente", nullable = false)
    private Cliente cliente;

    @Column(name = "monto_solicitado", nullable = false, precision = 18, scale = 2)
    private BigDecimal montoSolicitado;

    @Column(name = "plazo_meses", nullable = false)
    private Integer plazoMeses;

    @Column(name = "tasa_interes", nullable = false, precision = 5, scale = 2)
    private BigDecimal tasaInteres;

    @Column(name = "monto_interes_total", precision = 18, scale = 2)
    private BigDecimal montoInteresTotal;

    @Column(name = "monto_mora_acumulada", nullable = false, precision = 18, scale = 2)
    private BigDecimal montoMoraAcumulada;

    @Column(name = "estado", nullable = false, length = 20)
    private String estado;

    @Column(name = "fecha_solicitud", nullable = false, updatable = false)
    private LocalDateTime fechaSolicitud;

    @Column(name = "detalles_resolucion", length = 500)
    private String detallesResolucion;

    @Column(name = "saldo_pendiente", precision = 18, scale = 2)
    private BigDecimal saldoPendiente;

    @OneToMany(mappedBy = "prestamo", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Pago> pagos;

    @PrePersist
    protected void onCreate() {
        this.fechaSolicitud = LocalDateTime.now();
        if (this.estado == null)
            this.estado = "EN PROCESO";
        if (this.montoMoraAcumulada == null)
            this.montoMoraAcumulada = BigDecimal.ZERO;
        if (this.tasaInteres == null)
            this.tasaInteres = new BigDecimal("12.00");
    }

    // --- GETTERS Y SETTERS ---
    public Integer getIdSolicitud() {
        return idSolicitud;
    }

    public void setIdSolicitud(Integer idSolicitud) {
        this.idSolicitud = idSolicitud;
    }

    public Cliente getCliente() {
        return cliente;
    }

    public void setCliente(Cliente cliente) {
        this.cliente = cliente;
    }

    public BigDecimal getMontoSolicitado() {
        return montoSolicitado;
    }

    public void setMontoSolicitado(BigDecimal montoSolicitado) {
        this.montoSolicitado = montoSolicitado;
    }

    public Integer getPlazoMeses() {
        return plazoMeses;
    }

    public void setPlazoMeses(Integer plazoMeses) {
        this.plazoMeses = plazoMeses;
    }

    public BigDecimal getTasaInteres() {
        return tasaInteres;
    }

    public void setTasaInteres(BigDecimal tasaInteres) {
        this.tasaInteres = tasaInteres;
    }

    public BigDecimal getMontoInteresTotal() {
        return montoInteresTotal;
    }

    public void setMontoInteresTotal(BigDecimal montoInteresTotal) {
        this.montoInteresTotal = montoInteresTotal;
    }

    public BigDecimal getMontoMoraAcumulada() {
        return montoMoraAcumulada;
    }

    public void setMontoMoraAcumulada(BigDecimal montoMoraAcumulada) {
        this.montoMoraAcumulada = montoMoraAcumulada;
    }

    public String getEstado() {
        return estado;
    }

    public void setEstado(String estado) {
        this.estado = estado;
    }

    public LocalDateTime getFechaSolicitud() {
        return fechaSolicitud;
    }

    public void setFechaSolicitud(LocalDateTime fechaSolicitud) {
        this.fechaSolicitud = fechaSolicitud;
    }

    public String getDetallesResolucion() {
        return detallesResolucion;
    }

    public void setDetallesResolucion(String detallesResolucion) {
        this.detallesResolucion = detallesResolucion;
    }

    public BigDecimal getSaldoPendiente() {
        return saldoPendiente;
    }

    public void setSaldoPendiente(BigDecimal saldoPendiente) {
        this.saldoPendiente = saldoPendiente;
    }

    public List<Pago> getPagos() {
        return pagos;
    }

    public void setPagos(List<Pago> pagos) {
        this.pagos = pagos;
    }
}