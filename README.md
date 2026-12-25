# Nuestra casa

App del hogar. Página estática; los datos viven en Supabase con acceso solo para los miembros.

- `index.html`: la app.
- `core.js`: generado con `python construir_core.py` a partir de `index.html`; lo usa la función «siri» de Supabase. Regenerarlo siempre que cambie el intérprete o los cálculos.
- La función «siri» solo ejecuta el `core.js` cuya huella SHA-256 lleva apuntada (y de un commit fijo). Al cambiar `core.js`: subirlo, y volver a desplegar la función con el commit y la huella nuevos (los imprime `construir_core.py`).
