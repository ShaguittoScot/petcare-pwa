import { animate, query, stagger, style, transition, trigger } from '@angular/animations';

/**
 * Animación de entrada progresiva para listas y rejillas de tarjetas,
 * siguiendo el patrón `trigger('enterState', ...)` con `query(':enter')` y `stagger()`.
 */
export const enterStateAnimation = trigger('enterState', [
  transition('* => *', [
    query(
      ':enter',
      [
        style({ opacity: 0, transform: 'translateY(10px)' }),
        stagger(55, [
          animate(
            '220ms cubic-bezier(0.22, 1, 0.36, 1)',
            style({ opacity: 1, transform: 'translateY(0)' }),
          ),
        ]),
      ],
      { optional: true },
    ),
  ]),
]);

/**
 * Transición suave de entrada para tarjetas individuales o formularios.
 */
export const cardEnterAnimation = trigger('cardEnter', [
  transition(':enter', [
    style({ opacity: 0, transform: 'translateY(8px)' }),
    animate(
      '200ms cubic-bezier(0.22, 1, 0.36, 1)',
      style({ opacity: 1, transform: 'translateY(0)' }),
    ),
  ]),
]);
