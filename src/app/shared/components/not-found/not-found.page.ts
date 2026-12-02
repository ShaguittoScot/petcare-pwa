import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideArrowLeft, LucideDynamicIcon, LucideSearchX } from '@lucide/angular';
import { LocaleService } from '../../../core/i18n/locale.service';
import { EmptyStateComponent, PageHeaderComponent } from '../index';

@Component({
  selector: 'pc-not-found-page',
  imports: [RouterLink, LucideDynamicIcon, PageHeaderComponent, EmptyStateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <pc-page-header
      [title]="locale.t().pages.notFound.title"
      [subtitle]="locale.t().pages.notFound.subtitle"
    />
    <pc-empty-state
      [title]="locale.t().pages.notFound.title"
      [description]="locale.t().pages.notFound.description"
    >
      <svg icon [lucideIcon]="notFoundIcon" [size]="24" [strokeWidth]="1.75"></svg>
      <a actions routerLink="/dashboard" class="pc-btn pc-btn-primary">
        <svg [lucideIcon]="backIcon" [size]="18" [strokeWidth]="2"></svg>
        <span>{{ locale.t().pages.notFound.backToDashboard }}</span>
      </a>
    </pc-empty-state>
  `,
})
export class NotFoundPageComponent {
  protected readonly locale = inject(LocaleService);
  protected readonly notFoundIcon = LucideSearchX;
  protected readonly backIcon = LucideArrowLeft;
}
