import { Directive, ElementRef, OnDestroy, OnInit } from '@angular/core';
import { isEnglish, onLangChange, t } from './lang';

/**
 * Translates a published Arabic text node on the English site. On the Arabic site it keeps exactly the
 * wording it ships with, and it follows a language change that happens without a full page load.
 */
@Directive({ selector: '[appT]', standalone: true })
export class LangTextDirective implements OnInit, OnDestroy {
  private original = '';
  private stop?: () => void;

  constructor(private readonly el: ElementRef<HTMLElement>) {}

  ngOnInit(): void {
    this.original = (this.el.nativeElement.textContent ?? '').trim();
    this.apply();
    this.stop = onLangChange(() => this.apply());
  }

  ngOnDestroy(): void {
    this.stop?.();
  }

  private apply(): void {
    if (!this.original) return;
    const el = this.el.nativeElement;
    if (!isEnglish()) {
      if (el.textContent !== this.original) el.textContent = this.original;
      return;
    }
    const value = t(this.original);
    if (value !== el.textContent) el.textContent = value;
  }
}
