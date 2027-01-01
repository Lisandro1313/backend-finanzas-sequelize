const { test } = require('node:test');
const assert = require('node:assert/strict');
const { aCentavos, aTexto } = require('../src/utils/dinero');

test('pasa de texto a centavos', () => {
    assert.equal(aCentavos('1500.50'), 150050);
    assert.equal(aCentavos('1500.5'), 150050);
    assert.equal(aCentavos('1500'), 150000);
    assert.equal(aCentavos('0.07'), 7);
});

test('pasa de centavos a texto', () => {
    assert.equal(aTexto(150050), '1500.50');
    assert.equal(aTexto(7), '0.07');
    assert.equal(aTexto(0), '0.00');
    assert.equal(aTexto(-150050), '-1500.50');
});
