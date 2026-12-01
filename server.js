const express = require('express');
const mysql = require('mysql2');
const path = require('path');

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Carpetas del proyecto
['css', 'img', 'galeria', 'images', 'fonts'].forEach((carpeta) => {
  app.use('/' + carpeta, express.static(path.join(__dirname, carpeta)));
});

// Archivos sueltos de la raíz
['flexslider.css', 'jquery.flexslider.js', 'jquery.flexslider-min.js'].forEach((archivo) => {
  app.get('/' + archivo, (req, res) => res.sendFile(path.join(__dirname, archivo)));
});

// Páginas
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));
['index', 'nosotros', 'galeria', 'contactos'].forEach((pagina) => {
  app.get('/' + pagina + '.html', (req, res) =>
    res.sendFile(path.join(__dirname, pagina + '.html'))
  );
});

// Conexión a MySQL con las variables de Railway
const dbConfig = {
  host: process.env.MYSQLHOST,
  port: process.env.MYSQLPORT,
  database: process.env.MYSQL_DATABASE || process.env.MYSQLDATABASE || 'railway',
  user: process.env.MYSQLUSER,
  password: process.env.MYSQLPASSWORD
};

console.log('Config BD:', {
  host: dbConfig.host,
  port: dbConfig.port,
  database: dbConfig.database,
  user: dbConfig.user,
  tienePassword: !!dbConfig.password
});

const pool = mysql.createPool(dbConfig);

// Crea la tabla sola si no existe
pool.query(
  `CREATE TABLE IF NOT EXISTS contactos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombres VARCHAR(150) NOT NULL,
    direccion VARCHAR(200),
    correo VARCHAR(150) NOT NULL,
    comentarios TEXT,
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`,
  (error) => {
    if (error) console.log('Error al crear la tabla:', error.message);
    else console.log('Tabla contactos lista');
  }
);

// Recibe el formulario de contactos.html
app.post('/validar', (req, res) => {
  const { nombres, direccion, correo, comentarios } = req.body;

  if (!nombres || !correo) {
    return res.send(`
      <script>
        alert("Completa tu nombre y correo");
        window.location.href="/contactos.html";
      </script>
    `);
  }

  pool.query(
    'INSERT INTO contactos (nombres, direccion, correo, comentarios) VALUES (?, ?, ?, ?)',
    [nombres, direccion || '', correo, comentarios || ''],
    (error) => {
      if (error) {
        console.log('Error al guardar:', error.message);
        return res.send(`
          <script>
            alert("No se pudo guardar los datos");
            window.location.href="/contactos.html";
          </script>
        `);
      }
      res.send(`
        <script>
          alert("Datos enviados correctamente");
          window.location.href="/contactos.html";
        </script>
      `);
    }
  );
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log('Servidor corriendo en puerto ' + PORT);
});
