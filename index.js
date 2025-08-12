const express = require('express');
const fs = require('fs');
const path = require('path');
const bodyParser = require('body-parser');

const app = express();
const DATA_FILE = path.join(__dirname, 'data.json');

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Leer datos del JSON
function leerDatos() {
    const raw = fs.readFileSync(DATA_FILE);
    return JSON.parse(raw);
}

// Guardar datos en el JSON
function guardarDatos(datos) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(datos, null, 2));
}

// 📌 Rutas CRUD

// READ - listar
app.get('/', (req, res) => {
    const productos = leerDatos();
    res.render('index', { productos });
});

// CREATE - formulario
app.get('/nuevo', (req, res) => {
    res.render('form', { producto: {}, accion: 'Crear' });
});

app.post('/nuevo', (req, res) => {
    const productos = leerDatos();
    const nuevo = {
        id: Date.now(),
        nombre: req.body.nombre,
        precio: parseFloat(req.body.precio)
    };
    productos.push(nuevo);
    guardarDatos(productos);
    res.redirect('/');
});

// UPDATE - formulario
app.get('/editar/:id', (req, res) => {
    const productos = leerDatos();
    const producto = productos.find(p => p.id == req.params.id);
    res.render('form', { producto, accion: 'Editar' });
});

app.post('/editar/:id', (req, res) => {
    const productos = leerDatos();
    const index = productos.findIndex(p => p.id == req.params.id);
    if (index !== -1) {
        productos[index].nombre = req.body.nombre;
        productos[index].precio = parseFloat(req.body.precio);
        guardarDatos(productos);
    }
    res.redirect('/');
});

// DELETE
app.get('/eliminar/:id', (req, res) => {
    let productos = leerDatos();
    productos = productos.filter(p => p.id != req.params.id);
    guardarDatos(productos);
    res.redirect('/');
});

// app.listen(3003, () => console.log('Servidor en http://localhost:3003'));

app.listen(process.env.ALWAYSDATA_HTTPD_PORT, process.env.ALWAYSDATA_HTTPD_IP, () => {
    console.log(`Servidor en http://${process.env.ALWAYSDATA_HTTPD_IP}:${process.env.ALWAYSDATA_HTTPD_PORT}`);
});
