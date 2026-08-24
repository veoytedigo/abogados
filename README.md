# Iuris Abogados — Sitio Web

Sitio estático (HTML/CSS/JS puro, sin build) inspirado en la estructura típica de un sitio de estudio jurídico: hero, áreas de práctica, nosotros, equipo, testimonios y contacto con formulario que redirige a una página de agradecimiento.

## Estructura

```
index.html      Página principal
gracias.html     Página de agradecimiento tras enviar el formulario
css/style.css    Estilos (paleta navy + dorado, tipografía Playfair Display + Inter)
js/main.js       Menú móvil, año dinámico del footer y validación del formulario
```

## Personalización rápida

- **Nombre del estudio / logo**: buscar y reemplazar "Iuris Abogados" en `index.html` y `gracias.html`.
- **Datos de contacto**: dirección, teléfono, email y horario están en la topbar, la sección `#contacto` y el footer de `index.html`.
- **Colores**: variables CSS al inicio de `css/style.css` (`--color-navy-*`, `--color-gold-*`).
- **Equipo / testimonios / áreas de práctica**: tarjetas repetidas en `index.html`, fáciles de duplicar o quitar.

## Conectar el formulario a un email real

Actualmente el formulario valida los campos y redirige a `gracias.html`, pero **no envía el email todavía** (se eligió así a propósito para esta primera versión). Para que los envíos lleguen a un correo real, la forma más simple es usar [Formspree](https://formspree.io):

1. Crear una cuenta gratuita en formspree.io y un formulario nuevo.
2. En `index.html`, cambiar:
   ```html
   <form class="contact-form" id="contactForm" action="gracias.html" novalidate>
   ```
   por:
   ```html
   <form class="contact-form" id="contactForm" action="https://formspree.io/f/TU_ID" method="POST" novalidate>
   ```
3. En Formspree, configurar la "Redirect URL" del formulario apuntando a `gracias.html` (o a la URL final una vez publicado el sitio).

Alternativas equivalentes: [EmailJS](https://www.emailjs.com) (envío desde el navegador sin backend) o [Web3Forms](https://web3forms.com).

## Publicar el sitio

Al ser HTML/CSS/JS estático, se puede publicar tal cual en Netlify, Vercel, GitHub Pages o cualquier hosting estático, sin pasos de build.
