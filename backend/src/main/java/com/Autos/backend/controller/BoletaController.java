package com.Autos.backend.controller;



import java.util.List;



import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.Autos.backend.model.Boleta;
import com.Autos.backend.service.BoletaService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;



@RestController
@RequestMapping("/api/Boletas")
@CrossOrigin(origins = "http://localhost:5173")
@Tag(name = "Boletas", description = "Gestión de boletas")

public class BoletaController {
@Autowired
private BoletaService boletaService;
@GetMapping
@Operation(summary = "Listar todas las boletas", description = "Lista completa de todas las boletas")
public List<Boleta> listarBoletas() {
    return boletaService.obtenerTodas();
}
@GetMapping("/{id}")
@Operation(summary = "Obtener boleta por ID", description = "Devuelve una boleta específica según su ID")
public Boleta obtenerPorId(@PathVariable Long id) {
    return boletaService.obtenerPorId(id);
}
@GetMapping("/cliente/{rut}")
@Operation(summary = "Obtener boletas por RUT de cliente", description = "Devuelve todas las boletas asociadas a un cliente específico según su RUT")
public List<Boleta> obtenerPorRut(@PathVariable String rut) {
    return boletaService.obtenerPorRut(rut);
}
@PostMapping
@Operation(summary = "Crear boleta", description = "Crea una nueva boleta")
public Boleta crearBoleta(@RequestBody Boleta boleta) {
    return boletaService.guardar(boleta);
}
@PutMapping("/{id}/estado")
@Operation(summary = "Actualizar estado de boleta", description = "Actualiza el estado de una boleta específica")
public Boleta actualizarEstado(@PathVariable Long id, @RequestBody String estado) {
    return boletaService.actualizarEstado(id, estado);
}
@DeleteMapping("/{id}")
@Operation(summary = "Eliminar boleta", description = "Elimina una boleta específica según su ID")
public void eliminarBoleta(@PathVariable Long id) {
    boletaService.eliminar(id);
}

}