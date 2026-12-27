# davidcalvomeier.dev

Web personal de David Calvo Meier, montada con Jekyll y servida por GitHub Pages.

La portada es un disco: **Cara A** (apps), **Cara B** (música) y **Créditos** (CV).

## Dónde se edita cada cosa

| Qué | Archivo |
| --- | --- |
| Apps (Setlink, Moodal, Mandu, TermiRust, Nomento y pistas extra) | `_data/apps.yml` |
| Música: instrumentos, proyectos y reproductores | `_data/music.yml` |
| Experiencia, formación, reconocimientos | `_data/experience.yml`, `_data/education.yml`, `_data/awards.yml`, `_data/projects.yml` |
| Textos de la interfaz (menús, botones, títulos) en español e inglés | `_data/i18n.yml` |
| Estructura de la portada, compartida por `/` y `/en/` | `_includes/home.html` |
| Estilos y animaciones | `assets/site.css` |

En `_data/music.yml`, lo marcado con `tbd: true` sale en la web como "por completar".

## Inglés

La portada en inglés está en `/en/`. En los archivos de `_data`, cada entrada lleva el texto en español y, en un bloque `en:`, su traducción. Si a una entrada le falta `en:`, la versión inglesa usa el texto en español.

Las páginas de cada app (`/setlink/`, `/moodal/`, `/mandu/`, `/termirust/`, `/nomento/`) son HTML independiente y no usan el layout.

## Probarlo en local

```sh
docker-compose up
```

y abre http://localhost:4000.
