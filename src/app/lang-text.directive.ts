import { Directive, ElementRef, OnInit } from '@angular/core';
import { isEnglish, t } from './lang';

/**
 * Translates a published Arabic text node on the English site. On the Arabic site it does nothing,
 * so the Arabic page keeps exactly the markup and wording it ships with.
 */
@Directive({ selector: '[appT]', standalone: true })
export class LangTextDirective implements OnInit {
  constructor(private readonly el: ElementRef<HTMLElement>) {}

  ngOnInit(): void {
    if (!isEnglish()) return;
    const el = this.el.nativeElement;
    const key = (el.textContent ?? '').trim();
    if (!key) return;
    const value = t(key);
    if (value !== key) el.textContent = value;
  }
}
