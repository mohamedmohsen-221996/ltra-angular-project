import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="identity-strip">
      <div class="container identity-inner">
        <a class="brand authority-brand" routerLink="/" aria-label="الرئيسية">
          <img src="/images/ltra-logo.png" alt="جهاز تنظيم النقل البري الداخلي والدولي">
          <span>جهاز تنظيم النقل البري الداخلي والدولي</span>
        </a>
        <div class="ministry-identity">
          <div class="identity-copy">
            <strong>جمهورية مصر العربية</strong>
            <span>وزارة النقل</span>
          </div>
          <a class="brand ministry-brand" href="https://mot.gov.eg/" target="_blank" rel="noopener" aria-label="وزارة النقل">
            <img src="/images/mot-logo.png" alt="وزارة النقل">
          </a>
        </div>
      </div>
    </div>
    <header class="header">
      <div class="container headrow">
        <button class="nav-toggle" type="button" aria-label="فتح القائمة" (click)="menuOpen = !menuOpen">☰</button>
        <nav class="nav" [class.open]="menuOpen">
          @for (item of nav; track item.path) {
            <a [routerLink]="item.path" routerLinkActive="active" [routerLinkActiveOptions]="{exact: item.path === '/'}" (click)="menuOpen = false">{{item.label}}</a>
          }
          <a href="https://ltra.gov.eg/Services/" target="_blank" rel="noopener noreferrer" (click)="openPlatform($event)">المنصة الإلكترونية</a>
        </nav>
      </div>
    </header>
    <router-outlet />
    <footer class="footer">
      <div class="container footer-grid">
        <div><h3>جهاز تنظيم النقل البري الداخلي والدولي</h3><p>وزارة النقل · جمهورية مصر العربية</p><p>{{contactAddress}}</p></div>
        <div><h4>روابط سريعة</h4>@for (item of nav.slice(1, 7); track item.path) { <a [routerLink]="item.path">{{item.label}}</a> }</div>
        <div><h4>بيانات التواصل</h4><a [href]="'mailto:' + contactEmail">{{contactEmail}}</a><a [href]="'tel:' + contactPhone">{{contactPhone}}</a></div>
      </div>
      <div class="footer-bottom">المحتوى مستخرج من نسخة تصدير للموقع الحالي · © جهاز تنظيم النقل البري الداخلي والدولي</div>
    </footer>
  `
})
export class AppComponent {
  menuOpen = false;
  contactAddress = '';
  contactEmail = '';
  contactPhone = '';
  nav = [
    {path:'/',label:'الرئيسية'}, {path:'/about',label:'عن الجهاز'},
    {path:'/specializations',label:'الاختصاصات'}, {path:'/services',label:'الخدمات'},
    {path:'/laws',label:'القوانين'}, {path:'/news',label:'الأخبار'},
    {path:'/achievements',label:'إنجازات الجهاز'},
    {path:'/faq',label:'الأسئلة الشائعة'}, {path:'/contact',label:'تواصل معنا'}
  ];
  openPlatform(event: MouseEvent): void {
    event.preventDefault();
    window.open('https://ltra.gov.eg/Services/', '_blank', 'noopener,noreferrer');
    this.menuOpen = false;
  }
  constructor() {
    fetch('/data/site-data.json').then(r => r.json()).then(d => {
      const c = d['/api/ContactUs']?.data ?? {};
      this.contactAddress = c.address ?? '';
      this.contactEmail = c.email ?? '';
      this.contactPhone = c.phone ?? '';
    }).catch(() => {});
  }
}