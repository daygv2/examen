package com.chn.examen.services;

import com.chn.examen.dtos.*;
import com.chn.examen.models.*;
import com.chn.examen.repositories.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@Service
public class BancoService {

    private static final BigDecimal TASA_CHN_VIGENTE = new BigDecimal("20.00");

    @Autowired
    private ClienteRepository clienteRepository;

    @Autowired
    private PrestamoRepository prestamoRepository;

    @Autowired
    private PagoRepository pagoRepository;

    // --- LOGICA DE CLIENTES ---
    public List<Cliente> listarClientes() {
        return clienteRepository.findAll();
    }

    public Cliente guardarCliente(Cliente cliente) {
        if (cliente.getReferencias() != null) {
            cliente.getReferencias().forEach(ref -> ref.setCliente(cliente));
        }
        return clienteRepository.save(cliente);
    }

    public Cliente editarCliente(Integer id, Cliente clienteActualizado) {
        return clienteRepository.findById(id).map(cliente -> {
            cliente.setNombre(clienteActualizado.getNombre());
            cliente.setApellido(clienteActualizado.getApellido());
            cliente.setDireccion(clienteActualizado.getDireccion());
            cliente.setTelefono(clienteActualizado.getTelefono());
            cliente.setCorreoElectronico(clienteActualizado.getCorreoElectronico());
            return clienteRepository.save(cliente);
        }).orElseThrow(() -> new RuntimeException("Cliente no encontrado"));
    }

    public void eliminarCliente(Integer id) {
        clienteRepository.deleteById(id);
    }

    // --- LOGICA DE PRESTAMOS ---
    public Prestamo solicitarPrestamo(SolicitudPrestamoDTO dto) {
        Cliente cliente = clienteRepository.findById(dto.getIdCliente())
                .orElseThrow(() -> new RuntimeException("Cliente no existente"));

        Prestamo prestamo = new Prestamo();
        prestamo.setCliente(cliente);
        prestamo.setMontoSolicitado(dto.getMontoSolicitado());
        prestamo.setPlazoMeses(dto.getPlazoMeses());
        // prestamo.setTasaInteres(dto.getTasaInteres() != null ? dto.getTasaInteres() :
        // new BigDecimal("12.00"));
        prestamo.setTasaInteres(TASA_CHN_VIGENTE);
        prestamo.setEstado("EN PROCESO");
        return prestamoRepository.save(prestamo);
    }

    public List<Prestamo> listarPrestamosPorCliente(Integer idCliente) {
        return prestamoRepository.findByClienteIdCliente(idCliente);
    }

    public List<Prestamo> listarAprobadosPorCliente(Integer idCliente) {
        return prestamoRepository.findByClienteIdClienteAndEstado(idCliente, "APROBADO");
    }

    @Transactional
    public Prestamo resolverSolicitud(Integer idSolicitud, ResolucionDTO dto) {
        Prestamo prestamo = prestamoRepository.findById(idSolicitud)
                .orElseThrow(() -> new RuntimeException("Solicitud no encontrada"));

        prestamo.setEstado(dto.getEstado().toUpperCase());
        prestamo.setDetallesResolucion(dto.getDetallesResolucion());

        if ("APROBADO".equals(prestamo.getEstado())) {
            // MATEMÁTICA: Interés Simple Financiero
            BigDecimal tasaMensual = prestamo.getTasaInteres()
                    .divide(new BigDecimal("100"), 4, RoundingMode.HALF_UP)
                    .divide(new BigDecimal("12"), 4, RoundingMode.HALF_UP);

            BigDecimal interesTotal = prestamo.getMontoSolicitado()
                    .multiply(tasaMensual)
                    .multiply(new BigDecimal(prestamo.getPlazoMeses()));

            prestamo.setMontoInteresTotal(interesTotal);
            // Saldo inicial = Monto + Interés
            prestamo.setSaldoPendiente(prestamo.getMontoSolicitado().add(interesTotal));
        }
        return prestamoRepository.save(prestamo);
    }

    @Transactional
    public Prestamo aplicarMora(Integer idSolicitud, BigDecimal montoMora) {
        Prestamo prestamo = prestamoRepository.findById(idSolicitud)
                .orElseThrow(() -> new RuntimeException("Préstamo no encontrado"));

        prestamo.setMontoMoraAcumulada(prestamo.getMontoMoraAcumulada().add(montoMora));
        prestamo.setSaldoPendiente(prestamo.getSaldoPendiente().add(montoMora));
        return prestamoRepository.save(prestamo);
    }

    // --- LOGICA DE PAGOS ---
    @Transactional
    public Pago registrarPago(PagoDTO dto) {
        Prestamo prestamo = prestamoRepository.findById(dto.getIdSolicitud())
                .orElseThrow(() -> new RuntimeException("Préstamo no existente"));

        if (!"APROBADO".equals(prestamo.getEstado())) {
            throw new RuntimeException("No se pueden registrar pagos a una solicitud no aprobada");
        }

        Pago pago = new Pago();
        pago.setPrestamo(prestamo);
        pago.setMontoPagado(dto.getMontoPagado());

        // Restar abono al saldo pendiente
        prestamo.setSaldoPendiente(prestamo.getSaldoPendiente().subtract(dto.getMontoPagado()));
        prestamoRepository.save(prestamo);

        return pagoRepository.save(pago);
    }
}