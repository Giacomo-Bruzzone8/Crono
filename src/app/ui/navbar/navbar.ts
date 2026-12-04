import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { formatDate } from '../../functions/date-utils';

@Component({
  selector: 'app-navbar',
  imports: [TranslateModule, RouterLink, RouterLinkActive],
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss',
})
export class Navbar {
  private readonly translate = inject(TranslateService);

  // Indirizzo della pagina di oggi, per la voce "Oggi".
  readonly todayLink = ['/day', formatDate(new Date())];

  availableLangs = ['en', 'it'];
  // Lingua mostrata nel selettore: quella già scelta da App all'avvio, poi quella scelta dall'utente.
  currentLang = signal(this.translate.getCurrentLang() || 'it');
  flagMap: Record<string, string> = {
    en: '/img/navbar/flag-en.png',
    it: '/img/navbar/flag-it.png'
  };

  changeLanguage(event: Event) {
    const lang = (event.target as HTMLSelectElement).value;
    if (!this.availableLangs.includes(lang)) return;
    this.currentLang.set(lang);
    this.translate.use(lang);
  }
}
