// Para sumar y restar se usan centavos enteros, que en JavaScript son exactos.

// "1500.50" -> 150050
const aCentavos = (texto) => {
    const [enteros, decimales = ''] = String(texto).split('.');
    return Number(enteros) * 100 + Number(decimales.padEnd(2, '0'));
};

// -150050 -> "-1500.50"
const aTexto = (centavos) => {
    const signo = centavos < 0 ? '-' : '';
    const digitos = String(Math.abs(centavos)).padStart(3, '0');
    return `${signo}${digitos.slice(0, -2)}.${digitos.slice(-2)}`;
};

module.exports = { aCentavos, aTexto };
