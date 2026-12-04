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

import com.Autos.backend.model.Usuario;
import com.Autos.backend.service.UsuarioService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@RequestMapping("/api/usuarios")
@CrossOrigin(origins = "http://localhost:5173") // Permite peticiones desde React
@Tag(name = "Usuarios", description = "Gestión de usuarios")
public class UsuarioController {
    @Autowired
    private UsuarioService usuarioService;

        //Endpoint tipo GET
    @GetMapping
    @Operation(summary = "Listar todos los usuarios", description = "Lista completa de todos los usuarios")
    public List<Usuario> listaProductos(){
        return usuarioService.obtenerTodos();
    }
        //Endpoint tipo GET con id
    @GetMapping("/{id}")
    @Operation(summary = "Obtener usuario por ID", description = "Devuelve un usuario específico según su ID")
    public Usuario obtenerPorId(@PathVariable Long id){
        return usuarioService.obtenerPorId(id);
    }
    //Endpoint tipo POST
    @PostMapping
    @Operation(summary = "Crear usuario", description = "Crea un nuevo usuario")
    public Usuario creaProducto(@RequestBody Usuario producto){
        return usuarioService.guardar(producto);
    }
    @PutMapping("/{id}")
    @Operation(summary = "Actualizar usuario", description = "Actualiza la información de un usuario específico")
    public Usuario actualizaProducto(@PathVariable Long id,@RequestBody Usuario nuevosDatos){
        return usuarioService.actualizar(id, nuevosDatos);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Eliminar usuario", description = "Elimina un usuario específico según su  ID")
    public void eliminarProducto(@PathVariable Long id){
        usuarioService.eliminar(id);
    }
}
