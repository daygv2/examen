package com.chn.examen.controllers;

import com.chn.examen.dtos.*;
import com.chn.examen.models.*;
import com.chn.examen.services.BancoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*") // Permite la comunicación limpia con el Frontend
public class BancoController {

    @Autowired
    private BancoService bancoService;

    // --- ENDPOINTS CLIENTES ---
    @GetMapping("/clientes")
    public List<Cliente> getAllClientes() {
        return bancoService.listarClientes();
    }

    @PostMapping
    @RequestMapping("/clientes")
    public Cliente createCliente(@RequestBody Cliente cliente) {
        return bancoService.guardarCliente(cliente);
    }

    @PutMapping("/clientes/{id}")
    public ResponseEntity<Cliente> updateCliente(@PathVariable Integer id, @RequestBody Cliente cliente) {
        return ResponseEntity.ok(bancoService.editarCliente(id, cliente));
    }

    @DeleteMapping("/clientes/{id}")
    public ResponseEntity<String> deleteCliente(@PathVariable Integer id) {
        bancoService.eliminarCliente(id);
        return ResponseEntity.ok("Cliente y sus dependencias borradas exitosamente.");
    }

    // --- ENDPOINTS PRESTAMOS ---
    @PostMapping("/prestamos/solicitar")
    public Prestamo solicitar(@RequestBody SolicitudPrestamoDTO dto) {
        return bancoService.solicitarPrestamo(dto);
    }

    @GetMapping("/clientes/{idCliente}/prestamos")
    public List<Prestamo> getPrestamosCliente(@PathVariable Integer idCliente) {
        return bancoService.listarPrestamosPorCliente(idCliente);
    }

    @GetMapping("/clientes/{idCliente}/prestamos/aprobados")
    public List<Prestamo> getAprobadosCliente(@PathVariable Integer idCliente) {
        return bancoService.listarAprobadosPorCliente(idCliente);
    }

    @PutMapping("/prestamos/{id}/resolver")
    public Prestamo resolver(@PathVariable Integer id, @RequestBody ResolucionDTO dto) {
        return bancoService.resolverSolicitud(id, dto);
    }

    @PutMapping("/prestamos/{id}/mora")
    public Prestamo penalizarMora(@PathVariable Integer id, @RequestParam BigDecimal monto) {
        return bancoService.aplicarMora(id, monto);
    }

    // --- ENDPOINTS PAGOS ---
    @PostMapping("/pagos/registrar")
    public Pago pagar(@RequestBody PagoDTO dto) {
        return bancoService.registrarPago(dto);
    }
}