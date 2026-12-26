# Follow the star ⭐

Un regalo de Navidad interactivo en pixel art, en español e inglés. Una pequeña figura encapuchada sigue una estrella por un bosque nevado hasta una cabaña azul, donde la esperan una chimenea, música y regalos.

## Cómo abrirlo

1. En esta página, tocá **Code** y luego **Download ZIP**.
2. Descomprimí el archivo y abrí `index.html` en el navegador.

Los archivos `.js` deben quedar en la misma carpeta que `index.html`. No hace falta instalar nada. Con internet se cargan las tipografías de Google Fonts; sin internet, el juego usa las del sistema.

## Qué hay en la cabaña

- **Tocadiscos:** siete canciones navideñas de dominio público, cada una con su escena.
- **Bola de nieve:** se agita con el botón o tocándola.
- **Regalos que brillan:** "Papá Noel y los arbolitos", "Gatos al ataque", "Tu cielo y el mío", "Bingo navideño", que se juega con amigos usando un código de sala, y "El buzón de Navidad", para escribir postales y descargarlas como imagen.

## Archivos

| Archivo | Contenido |
| --- | --- |
| `index.html` | El viaje, la cabaña, la música |
| `minijuegos.js` | "Papá Noel y los arbolitos" y "Gatos al ataque" |
| `bingo.js` | "Bingo navideño" (usa dibujos de `minijuegos.js`) |
| `buzon.js` | "El buzón de Navidad" (usa dibujos de los otros minijuegos) |
| `cielo.js` | "Tu cielo y el mío" |
| `cielo-postales.js` | Las postales de las ciudades |
| `cielo-ciudades.js` | Lista de ciudades y zonas horarias |
| `cielo-clima.js` | Pronóstico guardado, para unas dos semanas |
| `herramientas/clima.mjs` | Regenera el pronóstico: `node herramientas/clima.mjs` |

## Privacidad

El nombre y las preferencias se guardan solo en el navegador de quien juega. La ciudad que se escribe en "Tu cielo y el mío" no se guarda ni se envía. Las postales de "El buzón de Navidad" tampoco.

## Créditos

- Pronóstico: [Open-Meteo](https://open-meteo.com), CC BY 4.0.
- Ciudades: city-timezones 1.3.4, licencia MIT.
