// ------------------------------------
// 1. Seleccionar elementos del DOM
// ------------------------------------



const contadorCarrito = document.getElementById("contador-carrito");

const listaCarrito = document.getElementById("lista-carrito");

const totalCarrito = document.getElementById("total-carrito");

const botonVaciar = document.getElementById("vaciar-carrito");


// ------------------------------------
// 2. Recuperar carrito de localStorage
// ------------------------------------

let carrito = JSON.parse(localStorage.getItem("carrito")) || [];


// ------------------------------------
// 3. Guardar carrito en localStorage
// ------------------------------------

function guardarCarrito() {

    localStorage.setItem("carrito", JSON.stringify(carrito));

}


// ------------------------------------
// 4. Agregar productos al carrito
// ------------------------------------

function agregarAlCarrito(event) {

    const boton = event.target;

    const id = boton.dataset.id;
    const nombre = boton.dataset.nombre;
    const precio = Number(boton.dataset.precio);

    // Buscar si el producto ya existe
    const productoExistente = carrito.find(function(producto) {
        return producto.id === id;
    });

    if (productoExistente) {

        // Si existe, aumentar su cantidad
        productoExistente.cantidad++;

    } else {

        // Si no existe, agregarlo al carrito
        const producto = {
            id: id,
            nombre: nombre,
            precio: precio,
            cantidad: 1
        };

        carrito.push(producto);

    }

    guardarCarrito();
    actualizarCarrito();
    mostrarAviso(nombre + " se agregó al carrito");
}


// ------------------------------------
// 5. Mostrar productos en el carrito
// ------------------------------------

function mostrarCarrito() {

    listaCarrito.innerHTML = "";

    if (carrito.length === 0) {

        listaCarrito.textContent = "Tu carrito está vacío.";

        return;

    }

    carrito.forEach(function(producto) {

        // Crear contenedor del producto
        const item = document.createElement("div");

        item.classList.add("carrito-item");

        // Nombre
        const nombre = document.createElement("h3");
        nombre.textContent = producto.nombre;

        // Precio unitario
        const precio = document.createElement("p");
        precio.textContent = "Precio: " + formatoPrecio(producto.precio);

        // Cantidad
        const cantidad = document.createElement("p");
        cantidad.textContent = "Cantidad: " + producto.cantidad;

        // Subtotal
        const subtotal = document.createElement("p");
        subtotal.textContent = "Subtotal: " +
            formatoPrecio(producto.precio * producto.cantidad);

        // Botón para disminuir cantidad
        const botonMenos = document.createElement("button");
        botonMenos.textContent = "-";
        botonMenos.type = "button";
        botonMenos.dataset.accion = "restar";
        botonMenos.dataset.id = producto.id;
        botonMenos.setAttribute("aria-label", "Disminuir cantidad");

        // Botón para aumentar cantidad
        const botonMas = document.createElement("button");
        botonMas.textContent = "+";
        botonMas.type = "button";
        botonMas.dataset.accion = "sumar";
        botonMas.dataset.id = producto.id;
        botonMas.setAttribute("aria-label", "Aumentar cantidad");

        // Botón para eliminar producto
        const botonEliminar = document.createElement("button");
        botonEliminar.textContent = "Eliminar";
        botonEliminar.type = "button";
        botonEliminar.dataset.accion = "eliminar";
        botonEliminar.dataset.id = producto.id;

        // Agregar elementos al contenedor
        item.append(
            nombre,
            precio,
            cantidad,
            subtotal,
            botonMenos,
            botonMas,
            botonEliminar
        );

        // Mostrar producto en el carrito
        listaCarrito.appendChild(item);

    });

}


// ------------------------------------
// 6. Modificar cantidades y eliminar
// ------------------------------------

listaCarrito.addEventListener("click", function(event) {

    const boton = event.target;

    const accion = boton.dataset.accion;
    const id = boton.dataset.id;

    if (!accion || !id) return;

    const producto = carrito.find(function(producto) {
        return producto.id === id;
    });

    if (!producto) return;

    if (accion === "sumar") {

        producto.cantidad++;

    } else if (accion === "restar") {

        producto.cantidad--;

        // Si llega a cero, eliminarlo
        if (producto.cantidad <= 0) {

            carrito = carrito.filter(function(producto) {
                return producto.id !== id;
            });

        }

    } else if (accion === "eliminar") {

        carrito = carrito.filter(function(producto) {
            return producto.id !== id;
        });

    }

    guardarCarrito();
    actualizarCarrito();

});


// ------------------------------------
// 7. Calcular total y contador
// ------------------------------------

function actualizarCarrito() {

    // Calcular cantidad total de unidades
    const cantidadTotal = carrito.reduce(function(acumulador, producto) {
        return acumulador + producto.cantidad;
    }, 0);

    // Calcular importe total
    const importeTotal = carrito.reduce(function(acumulador, producto) {
        return acumulador + (producto.precio * producto.cantidad);
    }, 0);

    contadorCarrito.textContent = cantidadTotal;

    totalCarrito.textContent = formatoPrecio(importeTotal);

    mostrarCarrito();

}


// ------------------------------------
// 8. Formatear precios
// ------------------------------------

function formatoPrecio(precio) {

    return precio.toLocaleString("es-AR", {
        style: "currency",
        currency: "ARS",
        maximumFractionDigits: 0
    });

}


// ------------------------------------
// 9. Vaciar carrito
// ------------------------------------

botonVaciar.addEventListener("click", function() {

    carrito = [];

    guardarCarrito();

    actualizarCarrito();

});


// ------------------------------------
// 10. Inicializar carrito al cargar página
// ------------------------------------

actualizarCarrito();

// ------------------------------------
// 11. Productos cargados a traves de API
// ------------------------------------

const URL_CSV = "https://docs.google.com/spreadsheets/d/e/2PACX-1vS_m01HGzzTrX-KzoTAdnUxPeUOF7-K0r8CB-3LTXEeYB9blyBaCRkjY-aHGZ-DHh2vQAdDCymvnZtu/pub?output=csv";
const contenedor = document.getElementById("contenedor-productos");
const estado = document.getElementById("estado-productos");

async function cargarProductos() {
    try {
        const respuesta = await fetch(URL_CSV);              // 1. pide el archivo
        if (!respuesta.ok) throw new Error(respuesta.status);
        const texto = await respuesta.text();                // 2. lo lee como texto
        const datos = Papa.parse(texto, {                    // 3. lo convierte en objetos
            header: true,
            skipEmptyLines: true
        }).data;

        datos.forEach(crearCard);                            // 4. una card por fila
        estado.textContent = "";
    } catch (error) {
        console.error(error);
        estado.textContent = "No se pudieron cargar los productos.";
    }
}

function crearCard(p) {
    const card = document.createElement("div");
    card.className = "producto-card";
    card.innerHTML = `
        <img src="${p.imagen}" alt="${p.nombre}">
        <h3>${p.nombre}</h3>
        <p>${p.descripcion}</p>
        <p class="precio">${formatoPrecio(Number(p.precio))}</p>
        <button type="button" class="agregar-carrito">Agregar al carrito</button>
    `;
    const boton = card.querySelector("button");
    boton.dataset.id = p.id;
    boton.dataset.nombre = p.nombre;
    boton.dataset.precio = p.precio;
    boton.addEventListener("click", agregarAlCarrito);       // usa tu función de siempre
    contenedor.appendChild(card);
}

cargarProductos();


// ------------------------------------
// 12. Validacion formulario
// ------------------------------------


const formulario = document.getElementById("form-contacto");
const estadoForm = document.getElementById("estado-form");

formulario.addEventListener("submit", function(event) {
    const nombre = document.getElementById("nombre").value.trim();
    const email = document.getElementById("email").value.trim();
    const mensaje = document.getElementById("mensaje").value.trim();
    const formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    let error = "";

    if (!nombre || !email || !mensaje) {
        error = "Completá todos los campos.";
    } else if (!formatoEmail.test(email)) {
        error = "Ingresá un correo válido.";
    }

    if (error) {
        event.preventDefault();   // frena el envío
    }
    estadoForm.textContent = error;
});


// ------------------------------------
// 13. notificación productos en carrito
// ------------------------------------


function mostrarAviso(texto) {
    const aviso = document.getElementById("aviso");
    aviso.textContent = texto;
    setTimeout(function() {
        aviso.textContent = "";
    }, 2500);
}