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

  // 2.1
  readonly todayLink = ['/day', formatDate(new Date())];

  // 2.2
  availableLangs = ['en', 'it'];
  currentLang = signal(this.translate.getCurrentLang() || 'it');
  flagMap: Record<string, string> = {
    en: '/img/navbar/flag-en.png',
    it: '/img/navbar/flag-it.png'
  };

  // 2.3
  changeLanguage(event: Event) {
    const lang = (event.target as HTMLSelectElement).value;
    if (!this.availableLangs.includes(lang)) return;
    this.currentLang.set(lang);
    this.translate.use(lang);
  }
}
