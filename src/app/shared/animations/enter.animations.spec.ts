import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { cardEnterAnimation, enterStateAnimation } from './enter.animations';

@Component({
  selector: 'pc-test-animated-host',
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [enterStateAnimation, cardEnterAnimation],
  template: `
    <div [@cardEnter]>Card</div>
    <ul [@enterState]="items().length">
      @for (item of items(); track item) {
        <li>{{ item }}</li>
      }
    </ul>
  `,
})
class TestAnimatedHostComponent {
  readonly items = signal<string[]>(['Uno', 'Dos']);
}

describe('Angular Animations (enter.animations)', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestAnimatedHostComponent],
      providers: [provideNoopAnimations()],
    }).compileComponents();
  });

  it('defines enterState and cardEnter triggers with expected names', () => {
    expect(enterStateAnimation.name).toBe('enterState');
    expect(cardEnterAnimation.name).toBe('cardEnter');
    expect(enterStateAnimation.definitions.length).toBeGreaterThan(0);
    expect(cardEnterAnimation.definitions.length).toBeGreaterThan(0);
  });

  it('renders progressive list and card animations cleanly when items update', () => {
    const fixture = TestBed.createComponent(TestAnimatedHostComponent);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('li').length).toBe(2);

    fixture.componentInstance.items.set(['Uno', 'Dos', 'Tres']);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('li').length).toBe(3);
  });
});
