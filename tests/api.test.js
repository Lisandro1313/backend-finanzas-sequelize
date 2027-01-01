// Pruebas contra una base PostgreSQL real (ver README: "Tests").
// Cada corrida usa personas con ids nuevos, así que no borra datos.
process.env.JWT_SECRET = 'secreto-solo-para-las-pruebas-1234567890';
process.env.CORS_ORIGIN = 'http://permitido.test';

const { after, before, test } = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const app = require('../src/app');
const { sequelize, Venta } = require('../src/models');

const ANA = Math.floor(Date.now() / 1000);
const BETO = ANA + 1;
const firmar = (id, opciones = { expiresIn: '1h' }) =>
    jwt.sign({ id, rol: 'usuario' }, process.env.JWT_SECRET, opciones);

let servidor;
let url;

before(() => {
    servidor = app.listen(0);
    url = `http://localhost:${servidor.address().port}`;
});

after(async () => {
    servidor.close();
    await sequelize.close();
});

async function pedir(persona, metodo, ruta, cuerpo) {
    const respuesta = await fetch(url + ruta, {
        method: metodo,
        headers: { Authorization: `Bearer ${firmar(persona)}`, 'Content-Type': 'application/json' },
        body: cuerpo && JSON.stringify(cuerpo)
    });
    return { status: respuesta.status, datos: await respuesta.json() };
}

const venta = { fecha: '2026-12-31', categoria: 'Productos', monto: '0.10', descripcion: 'Prueba' };

test('todas las rutas exigen un token válido', async () => {
    const rutas = ['/ventas', '/gastos', '/dashboard/resumen?mes=2026-12', '/dashboard/line-chart', '/import-json'];
    const tokens = ['', firmar(ANA, { expiresIn: -1 }), jwt.sign({ id: ANA }, '', { algorithm: 'none' }), jwt.sign({ id: ANA }, 'otro')];
    for (const ruta of rutas) {
        for (const token of tokens) {
            const respuesta = await fetch(url + ruta, { headers: { Authorization: `Bearer ${token}` } });
            assert.equal(respuesta.status, 401, ruta);
        }
    }
});

test('crea un registro con la fecha y el monto exactos', async () => {
    const { status, datos } = await pedir(ANA, 'POST', '/ventas', venta);
    assert.equal(status, 201);
    assert.equal(datos.fecha, '2026-12-31');
    assert.equal(datos.monto, '0.10');
});

test('el dueño sale del token aunque el pedido mande otro', async () => {
    const { datos } = await pedir(ANA, 'POST', '/ventas', { ...venta, usuario_id: BETO, eliminado: true });
    assert.equal(datos.usuario_id, ANA);
    assert.equal(datos.eliminado, false);
    await pedir(ANA, 'DELETE', `/ventas/${datos.id}`);
});

test('nadie puede ver, cambiar ni borrar lo de otra persona', async () => {
    const { datos: propia } = await pedir(ANA, 'POST', '/gastos', venta);

    assert.deepEqual((await pedir(BETO, 'GET', '/gastos')).datos, []);
    assert.equal((await pedir(BETO, 'PUT', `/gastos/${propia.id}`, venta)).status, 404);
    assert.equal((await pedir(BETO, 'DELETE', `/gastos/${propia.id}`)).status, 404);

    const resumen = await pedir(BETO, 'GET', '/dashboard/resumen?mes=2026-12');
    assert.equal(resumen.datos.gastos, '0.00');
    const grafico = await pedir(BETO, 'GET', '/dashboard/line-chart?mes=2026-12');
    assert.deepEqual(grafico.datos, { ventas: [], gastos: [] });

    // Sigue intacto para su dueña.
    assert.equal((await pedir(ANA, 'GET', '/gastos')).datos.length, 1);
});

test('edita y elimina lo propio', async () => {
    const { datos: creada } = await pedir(ANA, 'POST', '/ventas', venta);
    const editada = await pedir(ANA, 'PUT', `/ventas/${creada.id}`, { ...venta, monto: 99.9 });
    assert.equal(editada.status, 200);
    assert.equal(Number(editada.datos.monto), 99.9);

    assert.equal((await pedir(ANA, 'DELETE', `/ventas/${creada.id}`)).status, 200);
    assert.equal((await pedir(ANA, 'DELETE', `/ventas/${creada.id}`)).status, 404);
    // Borrado lógico: la fila sigue en la base.
    assert.equal((await Venta.findByPk(creada.id)).eliminado, true);
});

test('el resumen suma sin errores de punto flotante', async () => {
    // Ana ya tiene una venta de 0.10; con 0.20 más, sumar con float daría 0.30000000000000004.
    await pedir(ANA, 'POST', '/ventas', { ...venta, categoria: 'Servicios', monto: 0.2 });
    await pedir(ANA, 'POST', '/gastos', { ...venta, monto: '99999999.99' });

    const { datos } = await pedir(ANA, 'GET', '/dashboard/resumen?mes=2026-12');
    assert.equal(datos.ventas, '0.30');
    assert.equal(datos.gastos, '100000000.09');
    assert.equal(datos.balance, '-99999999.79');
    assert.deepEqual(datos.categorias.ventas, [
        { categoria: 'Servicios', total: '0.20' },
        { categoria: 'Productos', total: '0.10' }
    ]);
});

test('el filtro por mes incluye el último día y deja afuera el siguiente', async () => {
    const enero = await pedir(ANA, 'POST', '/ventas', { ...venta, fecha: '2027-01-01' });
    const diciembre = (await pedir(ANA, 'GET', '/ventas?mes=2026-12')).datos;
    assert.ok(diciembre.length > 0);
    assert.ok(diciembre.every((fila) => fila.fecha === '2026-12-31'));
    assert.deepEqual((await pedir(ANA, 'GET', '/ventas?mes=2027-01')).datos.map((f) => f.id), [enero.datos.id]);
});

test('rechaza datos inválidos', async () => {
    const cambios = [
        { monto: 0 }, { monto: -5 }, { monto: '1.234' }, { monto: 0.1 + 0.2 }, { monto: '100000000' },
        { monto: 'abc' }, { monto: null }, { fecha: '2026-02-30' }, { fecha: undefined },
        { categoria: ' ' }, { categoria: 'x'.repeat(41) }, { descripcion: 'x'.repeat(301) }
    ];
    for (const cambio of cambios) {
        const { status } = await pedir(ANA, 'POST', '/ventas', { ...venta, ...cambio });
        assert.equal(status, 400, JSON.stringify(cambio));
    }
    for (const ruta of ['/ventas?mes=2026-13', '/ventas?periodo=siglo', '/dashboard/resumen']) {
        assert.equal((await pedir(ANA, 'GET', ruta)).status, 400, ruta);
    }
    assert.equal((await pedir(ANA, 'DELETE', '/ventas/1%20OR%201=1')).status, 400);
});

test('la importación asigna el dueño y es todo o nada', async () => {
    const CARLA = ANA + 2;
    const mala = await pedir(CARLA, 'POST', '/import-json', { tipo: 'gastos', datos: [venta, { ...venta, monto: -1 }] });
    assert.equal(mala.status, 400);
    assert.equal((await pedir(CARLA, 'GET', '/gastos')).datos.length, 0);

    const buena = await pedir(CARLA, 'POST', '/import-json', { tipo: 'gastos', datos: [{ ...venta, usuario_id: BETO }] });
    assert.equal(buena.status, 201);
    assert.equal((await pedir(CARLA, 'GET', '/gastos')).datos.length, 1);
    assert.equal((await pedir(BETO, 'GET', '/gastos')).datos.length, 0);
});

test('un error interno no muestra detalles', async (t) => {
    t.mock.method(Venta, 'findAll', async () => { throw new Error('tabla secreta'); });
    t.mock.method(console, 'error', () => {});
    const { status, datos } = await pedir(ANA, 'GET', '/ventas');
    assert.equal(status, 500);
    assert.doesNotMatch(JSON.stringify(datos), /secreta/);
});

test('envía cabeceras de seguridad y CORS solo al origen permitido', async () => {
    const permitido = await fetch(url, { headers: { Origin: 'http://permitido.test' } });
    assert.equal(permitido.headers.get('access-control-allow-origin'), 'http://permitido.test');
    assert.equal(permitido.headers.get('x-content-type-options'), 'nosniff');
    const ajeno = await fetch(url, { headers: { Origin: 'http://ajeno.test' } });
    assert.equal(ajeno.headers.get('access-control-allow-origin'), null);
});
