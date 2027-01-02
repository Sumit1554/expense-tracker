import { Injectable, signal } from '@angular/core';

export interface PopupData {
  icon: string;
  title: string;
  text: string;
  confirm?: () => void;
  confirmLabel?: string;
}

// Purpose: any screen can open or close the popup through this service
@Injectable({ providedIn: 'root' })
export class PopupService {
  data = signal<PopupData | null>(null);
  private timer?: ReturnType<typeof setTimeout>;

  show(
    icon: string,
    title: string,
    text: string,
    confirm?: () => void,
    confirmLabel = 'Delete'
  ) {
    clearTimeout(this.timer);
    this.data.set({ icon, title, text, confirm, confirmLabel });
    if (!confirm) {
      this.timer = setTimeout(() => this.close(), 3000);
    }
  }

  close() {
    this.data.set(null);
  }
}