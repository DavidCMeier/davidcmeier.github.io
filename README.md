# davidcalvomeier.dev

Web personal de David Calvo Meier, montada con Jekyll y servida por GitHub Pages.

La portada es un disco: **Cara A** (apps), **Cara B** (música) y **Créditos** (CV).

## Dónde se edita cada cosa

| Qué | Archivo |
| --- | --- |
| Apps (Setlink, Moodal, Mandu y pistas extra) | `_data/apps.yml` |
| Música: instrumentos, proyectos y reproductores | `_data/music.yml` |
| Experiencia, formación, reconocimientos | `_data/experience.yml`, `_data/education.yml`, `_data/awards.yml`, `_data/projects.yml` |
| Textos de la portada y estructura | `index.html` |
| Estilos y animaciones | `assets/site.css` |

En `_data/music.yml`, lo marcado con `tbd: true` sale en la web como "por completar".

Las páginas de cada app (`/setlink/`, `/moodal/`, `/mandu/`) son HTML independiente y no usan el layout.

## Probarlo en local

```sh
docker-compose up
```

y abre http://localhost:4000.
