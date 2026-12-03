import { Injectable, signal } from '@angular/core';
import { readJson, readText, removeKey, writeJson, writeText } from './local-store';

export const LOCK_KEY = 'rht.lock.v1';
export const PIN_ASKED_KEY = 'rht.pin-asked.v1';
export const LOCK_ACTIVE_KEY = 'rht.lock-active.v1';
const RELOCK_MS = 60 * 60 * 1000;

interface StoredLock {
  salt: string;
  hash: string;
}

function toHex(bytes: ArrayBuffer | Uint8Array): string {
  return [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

async function hashPin(pin: string, salt: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, [
    'deriveBits',
  ]);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: new TextEncoder().encode(salt), iterations: 200000, hash: 'SHA-256' },
    key,
    256,
  );
  return toHex(bits);
}

export function isValidPin(pin: string): boolean {
  return /^\d{4,6}$/.test(pin);
}

@Injectable({ providedIn: 'root' })
export class AppLock {
  private stored = readJson<StoredLock | null>(LOCK_KEY, null);

  readonly enabled = signal(this.stored !== null);
  readonly locked = signal(this.stored !== null && this.awayTooLong());
  readonly asked = signal(this.stored !== null || readText(PIN_ASKED_KEY) === 'yes');

  constructor() {
    this.markActive();
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && this.enabled() && this.awayTooLong()) {
        this.locked.set(true);
      }
      this.markActive();
    });
    window.addEventListener('pagehide', () => this.markActive());
    setInterval(() => {
      if (document.visibilityState === 'visible') this.markActive();
    }, 60 * 1000);
  }

  private awayTooLong(): boolean {
    const last = Number(readText(LOCK_ACTIVE_KEY));
    return !last || Date.now() - last > RELOCK_MS;
  }

  private markActive(): void {
    if (!this.locked()) writeText(LOCK_ACTIVE_KEY, String(Date.now()));
  }

  lockNow(): void {
    if (!this.enabled()) return;
    this.locked.set(true);
    removeKey(LOCK_ACTIVE_KEY);
  }

  markAsked(): void {
    writeText(PIN_ASKED_KEY, 'yes');
    this.asked.set(true);
  }

  async check(pin: string): Promise<boolean> {
    if (!this.stored) return true;
    return (await hashPin(pin, this.stored.salt)) === this.stored.hash;
  }

  async unlock(pin: string): Promise<boolean> {
    const ok = await this.check(pin);
    if (ok) {
      this.locked.set(false);
      this.markActive();
    }
    return ok;
  }

  async setPin(pin: string): Promise<void> {
    const salt = toHex(crypto.getRandomValues(new Uint8Array(16)));
    this.stored = { salt, hash: await hashPin(pin, salt) };
    writeJson(LOCK_KEY, this.stored);
    this.enabled.set(true);
    this.markAsked();
  }

  turnOff(): void {
    this.stored = null;
    removeKey(LOCK_KEY);
    this.enabled.set(false);
    this.locked.set(false);
  }
}
