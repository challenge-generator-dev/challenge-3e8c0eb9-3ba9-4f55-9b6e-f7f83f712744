import {
  ChangeDetectionStrategy,
  Component,
  signal,
} from '@angular/core';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [],
  template: `
    <main class="app-shell">
      <header class="app-header">
        <p class="app-eyebrow">Panel operativo</p>
        <h1>{{ title() }}</h1>
        <p class="app-description">
          Punto de entrada de la aplicación. Las vistas del reto se integran
          sobre esta estructura sin modificar el arranque.
        </p>
      </header>

      <section class="app-content" aria-label="Contenido principal">
        <p>La aplicación se inicializó correctamente.</p>
      </section>
    </main>
  `,
  styles: [
    `
      :host {
        display: block;
        min-height: 100vh;
        color: #172033;
        background: #f5f7fb;
        font-family:
          Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI",
          sans-serif;
      }

      .app-shell {
        width: min(100% - 2rem, 72rem);
        margin: 0 auto;
        padding: 3rem 0;
      }

      .app-header {
        margin-bottom: 2rem;
      }

      .app-eyebrow {
        margin: 0 0 0.5rem;
        color: #4255d4;
        font-size: 0.75rem;
        font-weight: 700;
        letter-spacing: 0.08em;
        text-transform: uppercase;
      }

      h1 {
        margin: 0;
        font-size: clamp(2rem, 5vw, 3rem);
        line-height: 1.1;
      }

      .app-description {
        max-width: 42rem;
        margin: 1rem 0 0;
        color: #526079;
        line-height: 1.6;
      }

      .app-content {
        padding: 1.5rem;
        border: 1px solid #dfe4ee;
        border-radius: 0.75rem;
        background: #ffffff;
      }

      .app-content p {
        margin: 0;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  protected readonly title = signal('Monitor de pedidos en tiempo real');
}