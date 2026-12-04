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

import com.Autos.backend.model.Auto;
import com.Autos.backend.service.AutoService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@RequestMapping("/api/Autos")
@CrossOrigin(origins = "http://localhost:5173") // Permite peticiones desde React
@Tag(name = "Autos", description = "Gestión de autos")
public class AutoController {
    @Autowired
    private AutoService autoService;

        //Endpoint tipo GET
    @GetMapping
    @Operation(summary = "Listar todos los autos", description = "Lista completa de todos los autos")
    public List<Auto> listaProductos(){
    
        return autoService.obtenerTodos();
    }
        //Endpoint tipo GET con id
    @GetMapping("/{id}")
    @Operation(summary = "Obtener auto por ID", description = "Devuelve un auto específico según su ID")
    public Auto obtenerPorId(@PathVariable Long id){
        return autoService.ObtenerPorId(id);
    }
    //Endpoint tipo POST
    @PostMapping
    @Operation(summary = "Crear auto", description = "Crea un nuevo auto")
    public Auto creaProducto(@RequestBody Auto producto){
        return autoService.guardar(producto);
    }
    @PutMapping("/{id}")
    @Operation(summary = "Actualizar auto", description = "Actualiza la información de un auto específico")
    public Auto actualizaProducto(@PathVariable Long id,@RequestBody Auto nuevosDatos){
        return autoService.actualizar(id, nuevosDatos);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Eliminar auto", description = "Elimina un auto específico según su ID")
    public void eliminarProducto(@PathVariable Long id){
        autoService.eliminar(id);
    }
}
