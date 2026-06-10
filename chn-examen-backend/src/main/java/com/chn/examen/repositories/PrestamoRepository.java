package com.chn.examen.repositories;

import com.chn.examen.models.Prestamo;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface PrestamoRepository extends JpaRepository<Prestamo, Integer> {
    List<Prestamo> findByClienteIdCliente(Integer idCliente);

    List<Prestamo> findByClienteIdClienteAndEstado(Integer idCliente, String estado);
}