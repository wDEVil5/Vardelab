import { test } from 'node:test';
import assert from 'node:assert/strict';
import { catalogSearch } from '../features/projects/catalog-search-params.ts';

test('al volver al catálogo conserva búsqueda, filtros y página sin doble codificación', () => {
  const filtros = { q: 'diseño & datos', skill: 'C++', modalidad: 'remoto', page: '3' };
  const ficha = new URL('/proyectos/123' + catalogSearch(filtros), 'https://example.org');
  const vuelta = catalogSearch(Object.fromEntries(ficha.searchParams));
  assert.deepEqual(Object.fromEntries(new URLSearchParams(vuelta)), filtros);
});

test('ignora parámetros propios de la ficha y toma el primer filtro repetido', () => {
  assert.equal(catalogSearch({ postulado: '1', skill: ['React', 'CSS'], page: '1' }), '?skill=React');
});

test('sin filtros ni paginación no añade nada a la URL', () => {
  assert.equal(catalogSearch(), '');
  assert.equal(catalogSearch({ q: '', page: '1' }), '');
});
