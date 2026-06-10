package com.aga.aga_ejemplo;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HolaController {

    @GetMapping("/piju")
    public String decirHola() {
        return "¡Hola Piju! Tu primer servidor en Spring Boot funciona perfectamente.";
    }
}