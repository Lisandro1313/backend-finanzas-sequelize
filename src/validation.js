const { z } = require('zod');

// Acepta 1500.5 o "1500.50". Se guarda como texto para que llegue exacto a la base:
// 0.1 + 0.2 es 0.30000000000000004 y no pasa esta validación.
const monto = z
    .union([z.string(), z.number()], { error: 'El monto es obligatorio' })
    .transform(String)
    .pipe(z.string().regex(/^\d{1,8}(\.\d{1,2})?$/, 'El monto debe ser positivo, menor a 100 millones y con hasta 2 decimales'))
    .refine((valor) => Number(valor) > 0, 'El monto debe ser mayor a cero');

const movimiento = z.object({
    fecha: z.iso.date('La fecha debe tener el formato AAAA-MM-DD'),
    categoria: z
        .string({ error: 'La categoría es obligatoria' })
        .trim()
        .min(1, 'La categoría es obligatoria')
        .max(40, 'La categoría puede tener hasta 40 caracteres'),
    monto,
    descripcion: z
        .string('La descripción debe ser texto')
        .trim()
        .max(300, 'La descripción puede tener hasta 300 caracteres')
        .nullish()
});

const id = z.coerce.number().int().positive().max(2147483647);

const mes = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'El mes debe tener el formato AAAA-MM');

const filtro = z.object({
    mes: mes.optional(),
    periodo: z.enum(['dia', 'semana', 'mes', 'año'], 'El período debe ser dia, semana, mes o año').optional()
});

const importacion = z.object({
    tipo: z.enum(['ventas', 'gastos'], 'El tipo debe ser "ventas" o "gastos"'),
    datos: z
        .array(movimiento, 'Los datos deben ser una lista')
        .min(1, 'La lista está vacía')
        .max(500, 'Se pueden importar hasta 500 registros por vez')
});

module.exports = { movimiento, id, mes, filtro, importacion };
