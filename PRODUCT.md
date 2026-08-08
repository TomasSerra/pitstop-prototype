# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Personas que administran uno o más vehículos y necesitan entender rápidamente qué mantenimiento corresponde realizar, conservar el historial de servicios y consultar los datos técnicos del vehículo desde el teléfono.

## Product Purpose

PitStop centraliza la ficha técnica, el historial y la programación recurrente de mantenimiento de cada vehículo. El producto tiene éxito cuando el usuario puede anticiparse a un service por fecha o kilometraje, registrar su realización y mantener una historia confiable.

## Operating Context

- El usuario elige un vehículo activo globalmente y todas las pantallas operan sobre esa selección.
- Los mantenimientos se registran como completados y también pueden programarse por meses, kilómetros o ambos criterios.
- La recurrencia vence por el primer criterio alcanzado.
- La experiencia es mobile-first y funciona como prototipo con estado local.

## Capabilities and Constraints

- Gestión de varios vehículos, ficha técnica, historial, programación, calendario, lista de deseos y acceso compartido.
- Umbrales globales configurables para anticipar mantenimientos por días o kilómetros.
- Next.js y React con datos mock; no existe persistencia ni backend.
- La verificación automatizada de UI no usa Playwright.

## Brand Commitments

El producto se llama PitStop. Conserva la identidad clara y utilitaria existente: base luminosa, rojo de marca, tipografía geométrica, iconografía lineal y controles táctiles redondeados.

## Evidence on Hand

El repositorio contiene datos sintéticos, imágenes de tres vehículos y una implementación funcional del prototipo. No hay evidencia comercial ni contenido externo que deba presentarse como real.

## Product Principles

- El vehículo activo debe ser visible y consistente en toda la aplicación.
- Lo vencido y lo próximo deben poder reconocerse de un vistazo.
- Registrar un mantenimiento nunca debe exigir volver a elegir el vehículo.
- Las acciones destructivas requieren confirmación.
- Los formularios largos mantienen siempre visible su acción principal.
