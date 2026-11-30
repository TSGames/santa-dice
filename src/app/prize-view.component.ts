import { Component, Input } from '@angular/core';
import { Item } from './api.service';

/**
 * A prize as the winner sees it after opening: title, description, image, link.
 * Used on the door page, as the "as tomorrow" preview when filling the next door, and in the admin list.
 */
@Component({
  selector: 'app-prize-view',
  template: `
    <h2 class=title>{{item.title}}</h2>
    <p class=text *ngIf="item.description">{{item.description}}</p>
    <img *ngIf="item.image" [src]="item.image" [alt]="item.title" class=image>
    <a *ngIf="item.link" class=link [href]="item.link" target="_blank" rel="noopener">Link zu deinem Preis</a>
  `,
  styles: [`
    :host { display: block; text-align: center; }
    .title { margin: 0 0 6px; font-family: var(--font-display); font-size: 1.5rem; color: var(--forest); }
    .text { white-space: pre-line; margin: 0 0 12px; color: var(--ink); }
    .image { display: block; max-width: 100%; max-height: 320px; margin: 0 auto 12px; border-radius: 12px; object-fit: contain; }
    .link { display: inline-block; font-weight: 600; color: var(--petrol); }
    :host(.compact) .title { font-size: 1.1rem; }
    :host(.compact) .image { max-height: 140px; }
  `],
})
export class PrizeViewComponent {
  @Input() item!: Item;
}
