import { Component, NgZone, ViewChild, ElementRef } from '@angular/core';

@Component({
  selector: 'app-contact',
  imports: [],
  templateUrl: './contact.html',
  styleUrl: './contact.css',
})
export class Contact {
  showCopied = false;
  readonly email = 'gianangeli@gianangeli.com';
  // explicit entering/leaving flags to reliably trigger animations
  copiedEntering = false;

  constructor(private zone: NgZone) {}
  @ViewChild('copyToastRef') toastRef?: ElementRef<HTMLElement>;

  copyEmail(event: Event) {
    event.preventDefault();
    const text = this.email;
    const entryDuration = 220; // ms (matches CSS)
    const visibleDuration = 220; // ms (visible on screen)
    const exitDuration = 220; // ms (matches CSS)

    // show toast immediately on first press and mark entering
    this.showCopied = true;
    this.copiedEntering = true;
    this.copiedLeaving = false;
    console.log('[TOAST] showCopied=true, copiedEntering=true, copiedLeaving=false (entry)');
    const startExitAt = entryDuration + visibleDuration;

    // switch to leaving after visible period (force Angular change detection)
    this.zone.runOutsideAngular(() => {
      setTimeout(() => {
        // first remove entering flag inside Angular
        this.zone.run(() => {
          this.copiedEntering = false;
          console.log('[TOAST] copiedEntering=false (prepare exit)');
        });

        // force a reflow so the browser registers the transform change
        const el = this.toastRef?.nativeElement;
        if (el) {
          void el.offsetHeight;
        }

        // then set leaving inside Angular so exit animation starts
        this.zone.run(() => {
          this.copiedLeaving = true;
          console.log('[TOAST] copiedLeaving=true (exit animation start)');
        });
      }, startExitAt);

      setTimeout(() => {
        this.zone.run(() => {
          this.showCopied = false;
          this.copiedEntering = false;
          this.copiedLeaving = false;
          console.log('[TOAST] showCopied=false, copiedEntering=false, copiedLeaving=false (toast hidden)');
        });
      }, startExitAt + exitDuration);
    });

    // attempt clipboard write; if it fails, fallback to textarea copy
    if (navigator && 'clipboard' in navigator) {
      navigator.clipboard.writeText(text).catch(() => {
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand('copy');
        } finally {
          document.body.removeChild(ta);
        }
      });
    } else {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
      } finally {
        document.body.removeChild(ta);
      }
    }
  }

  // control para animaciones de entrada/salida
  copiedLeaving = false;

}

 