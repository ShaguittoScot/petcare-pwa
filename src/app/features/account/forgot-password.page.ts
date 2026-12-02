import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LocaleService } from '../../core/i18n/locale.service';
import { EmptyStateComponent, PageHeaderComponent } from '../../shared/components';

@Component({
  selector: 'pc-forgot-password-page',
  imports: [PageHeaderComponent, EmptyStateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-screen flex items-center justify-center bg-surface-canvas px-4 py-10">
      <div class="w-full max-w-md">
        <pc-page-header
          [title]="locale.t().pages.forgotPassword.title"
          [subtitle]="locale.t().pages.forgotPassword.subtitle"
        />
        <pc-empty-state
          [title]="locale.t().app.name"
          [description]="locale.t().common.placeholderNotice"
        />
      </div>
    </div>
  `,
})
export class ForgotPasswordPageComponent {
  protected readonly locale = inject(LocaleService);
}
