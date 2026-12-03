import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { ConnectivityService } from './connectivity.service';
import { BeforeInstallPromptEvent, PwaInstallService } from './pwa-install.service';

describe('PWA & Connectivity Services', () => {
  it('ConnectivityService tracks online/offline events and pending writes', async () => {
    const service = TestBed.inject(ConnectivityService);

    window.dispatchEvent(new Event('offline'));
    expect(service.isOnline()).toBe(false);

    let resolveWrite!: () => void;
    const pendingPromise = new Promise<void>((resolve) => {
      resolveWrite = resolve;
    });

    const offlineResult = await service.runOfflineSafeWrite(pendingPromise, undefined);
    expect(offlineResult).toBeUndefined();
    expect(service.pendingWrites()).toBe(1);
    expect(service.hasPendingSync()).toBe(true);

    window.dispatchEvent(new Event('online'));
    expect(service.isOnline()).toBe(true);

    resolveWrite();
    await pendingPromise;
    await new Promise((r) => setTimeout(r, 0));

    expect(service.pendingWrites()).toBe(0);
    expect(service.hasPendingSync()).toBe(false);
  });

  it('PwaInstallService captures beforeinstallprompt and handles promptInstall acceptance', async () => {
    const service = TestBed.inject(PwaInstallService);
    expect(service.canPromptInstall()).toBe(false);

    const promptMock = vi.fn(async () => undefined);
    const fakeEvent = new Event('beforeinstallprompt', {
      cancelable: true,
    }) as BeforeInstallPromptEvent;
    Object.defineProperty(fakeEvent, 'platforms', { value: ['web'] });
    Object.defineProperty(fakeEvent, 'prompt', { value: promptMock });
    Object.defineProperty(fakeEvent, 'userChoice', {
      value: Promise.resolve({ outcome: 'accepted', platform: 'web' }),
    });

    window.dispatchEvent(fakeEvent);
    expect(fakeEvent.defaultPrevented).toBe(true);
    expect(service.canPromptInstall()).toBe(true);

    const outcome = await service.promptInstall();
    expect(promptMock).toHaveBeenCalledTimes(1);
    expect(outcome).toBe('accepted');
    expect(service.isInstalled()).toBe(true);
    expect(service.canPromptInstall()).toBe(false);
  });
});
