package com.aga.aga_ejemplo;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.List;

@RestController
public class EmpresaController {

    @Autowired
    private EmpresaRepository empresaRepository; // Conectamos el repositorio

    @GetMapping("/empresas")
    public List<Empresa> listarEmpresas() {
        return empresaRepository.findAll(); // Esto hace un "SELECT * FROM tbl_empresa" automáticamente
    }
}