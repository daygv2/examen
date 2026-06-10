const API_BASE_URL = "http://localhost:8080/api";

export const apiService = {
    // --- SECCIÓN CLIENTES ---
    obtenerClientes: async () => {
        const respuesta = await fetch(`${API_BASE_URL}/clientes`);
        return await respuesta.json();
    },
    guardarCliente: async (cliente) => {
        const respuesta = await fetch(`${API_BASE_URL}/clientes`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(cliente)
        });
        return await respuesta.json();
    },
    eliminarCliente: async (id) => {
        const respuesta = await fetch(`${API_BASE_URL}/clientes/${id}`, {
            method: "DELETE"
        });
        return respuesta;
    },
    // Modificar la información de un cliente existente
    editarCliente: async (id, clienteActualizado) => {
        const respuesta = await fetch(`${API_BASE_URL}/clientes/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(clienteActualizado)
        });
        return await respuesta.json();
    },

    // --- SECCIÓN PRÉSTAMOS ---
    solicitarPrestamo: async (solicitudDTO) => {
        const respuesta = await fetch(`${API_BASE_URL}/prestamos/solicitar`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(solicitudDTO)
        });
        return await respuesta.json();
    },
    obtenerPrestamosPorCliente: async (idCliente) => {
        const respuesta = await fetch(`${API_BASE_URL}/clientes/${idCliente}/prestamos`);
        return await respuesta.json();
    },
    resolverSolicitud: async (idSolicitud, resolucionDTO) => {
        const respuesta = await fetch(`${API_BASE_URL}/prestamos/${idSolicitud}/resolver`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(resolucionDTO)
        });
        return await respuesta.json();
    },

    // --- 🆕 SECCIÓN PAGOS Y MORA ---
    // Traer solo los créditos que ya fueron APROBADOS para un cliente
    obtenerCreditosAprobados: async (idCliente) => {
        const respuesta = await fetch(`${API_BASE_URL}/clientes/${idCliente}/prestamos/aprobados`);
        return await respuesta.json();
    },

    // Registrar un abono en efectivo a un préstamo aprobado
    registrarPago: async (pagoDTO) => {
        const respuesta = await fetch(`${API_BASE_URL}/pagos/registrar`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(pagoDTO)
        });
        return respuesta; // Devolvemos la respuesta completa para validar el estado en el componente
    },

    // Aplicar una multa o cargo por mora al saldo pendiente
    aplicarMora: async (idSolicitud, montoMora) => {
        const respuesta = await fetch(`${API_BASE_URL}/prestamos/${idSolicitud}/mora?monto=${montoMora}`, {
            method: "PUT"
        });
        return await respuesta.json();
    }
};