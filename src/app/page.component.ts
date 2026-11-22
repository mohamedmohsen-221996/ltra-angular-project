import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

type AnyRecord = Record<string, any>;
@Component({
  standalone: true,
  selector: 'app-page',
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    @if (loading) { <main class="container page-container"><p class="loading">جارٍ تحميل محتوى الموقع...</p></main> }
    @else if (error) { <main class="container page-container"><p>تعذر تحميل بيانات الموقع. تحقق من وجود الملف data/site-data.json.</p></main> }
    @else if (page === 'home') {
      <section class="hero app-news-slider">
        @for (x of topNews; track x.id ?? $index) {
          @if ($index === activeNewsIndex) {
            <div class="hero-slide" [style.backgroundImage]="newsSlideBackground(x)">
              <div class="container hero-inner">
                <div class="hero-copy">
                  <span class="eyebrow">آخر أخبار الجهاز</span>
                  <h1>{{x.titleAr}}</h1>
                  <div class="actions"><a class="btn light" [routerLink]="['/news', x.id]" (click)="$event.stopPropagation()">قراءة الخبر</a></div>
                </div>
              </div>
            </div>
          }
        }
        @if (topNews.length) {
          <button class="slider-arrow slider-prev" type="button" aria-label="السابق" (click)="previousNews()">‹</button>
          <button class="slider-arrow slider-next" type="button" aria-label="التالي" (click)="nextNews()">›</button>
          <div class="slider-dots">
            @for (x of topNews; track x.id ?? $index) {
              <button type="button" [class.active]="$index === activeNewsIndex" [attr.aria-label]="'شريحة ' + ($index + 1)" (click)="setNewsSlide($index)"></button>
            }
          </div>
        }
      </section>
      <section class="section home-news-section">
        <div class="container">
          <div class="section-head"><span class="kicker">المركز الإعلامي</span><h2>آخر الأخبار</h2></div>
          <div class="news-cards">
            @for (x of topNews.slice(0,3); track x.id ?? $index) {
              <article class="news-card">
                <ng-container *ngTemplateOutlet="newsMedia; context: {$implicit: x}"></ng-container>
                <div class="news-card-content">
                  <h3>{{x.titleAr}}</h3>
                  <p>{{x.descriptionAr | slice:0:180}}{{x.descriptionAr?.length > 180 ? '…' : ''}}</p>
                  <a class="read-more-link" [routerLink]="['/news', x.id]">قراءة المزيد ←</a>
                </div>
              </article>
            }
          </div>
          <a class="all-news-link" routerLink="/news">عرض كل الأخبار ←</a>
        </div>
      </section>
      <section class="authority-history-section">
        <div class="container">
          <div class="history-header">
            <span class="kicker">عن الجهاز</span>
            <h2>تاريخ إنشاء الجهاز</h2>
          </div>
          <div class="history-grid">
            <div class="history-image">
              <img src="/images/President.jpg" alt="صورة الرئيس عند تأسيس جهاز تنظيم النقل البري">
            </div>
            <div class="history-content">
              <span class="history-date">القانون رقم 73 لسنة 2019</span>
              <h3>جهاز تنظيم النقل البري الداخلي والدولي</h3>
              <p>أنشئت جمهورية مصر العربية جهاز تنظيم النقل البري بموجب القانون رقم 73 لسنة 2019، ليكون جهة التنظيم والإشراف على خدمات النقل البري للركاب والبضائع داخل مصر وعلى المستوى الدولي، بما يضمن جودة الخدمة وسلامة المستخدمين وانسيابية حركة النقل والتجارة.</p>
              <a class="btn" routerLink="/about">المزيد عن الجهاز</a>
            </div>
          </div>
        </div>
      </section>
      <section class="section"><div class="container split"><div><span class="kicker">عن الجهاز</span><h2>تنظيم وتطوير منظومة النقل البري</h2><p class="content-text">{{introText | slice:0:900}}</p><a class="btn" routerLink="/about">المزيد عن الجهاز</a></div><div class="visual"><div><div class="visual-arrow">↗</div><strong>نحو منظومة نقل أكثر كفاءة</strong><p>تنظيم · تطوير · سلامة · استدامة</p></div></div></div></section>
      <section class="section alt"><div class="container">
        <div class="section-head"><span class="kicker">خدمات الجهاز</span><h2>خدمات النقل البري</h2></div>
        <div class="services-grid">
          <article class="service-panel">
            <div class="service-panel-head"><span class="card-icon">🚌</span><h3>خدمات النقل البري للركاب</h3></div>
            <ul>
              @for (item of passengerServices; track item) { <li>{{item}}</li> }
            </ul>
            <a class="more" routerLink="/passengers">جميع خدمات الركاب ←</a>
          </article>
          <article class="service-panel">
            <div class="service-panel-head"><span class="card-icon">🚛</span><h3>خدمات النقل البري للبضائع</h3></div>
            <ul>
              @for (item of cargoServices; track item) { <li>{{item}}</li> }
            </ul>
            <a class="more" routerLink="/cargo">جميع خدمات البضائع ←</a>
          </article>
        </div>
        <div class="service-access">
          <div class="section-head"><span class="kicker">الوصول إلى خدماتنا</span><h2>المنصة الإلكترونية وتطبيق الهاتف</h2></div>
          <div class="access-grid">
            <a class="access-card" href="https://ltra.gov.eg/Services/" target="_blank" rel="noopener">
              <div class="access-icon portal-icon">▦</div>
              <div><span>المنصة الإلكترونية</span><strong>الدخول إلى المنصة</strong></div>
            </a>
            <a class="access-card google-play-card" href="https://play.google.com/store/apps/details?id=com.transIt.ltra_services&hl=en_GB" target="_blank" rel="noopener">
              <svg class="google-play-logo" viewBox="0 0 48 48" role="img" aria-label="Google Play">
                <path fill="#00d6ff" d="M7 4.7c-.6.7-1 1.7-1 3v32.6c0 1.3.4 2.3 1 3L25 25 7 4.7z"/>
                <path fill="#00f076" d="M7 4.7 29.5 18l-4.5 7L7 4.7z"/>
                <path fill="#ffca28" d="m29.5 18 11.1 6.5c1.9 1.1 1.9 2.9 0 4L29.5 35l-8-10 8-7z"/>
                <path fill="#f44336" d="m7 43.3 22.5-13.2-4.5-5L7 43.3z"/>
              </svg>
              <div class="play-copy"><small>متوفر على</small><strong>Google Play</strong></div>
            </a>
          </div>
        </div>
      </div></section>
      <section class="section achievement-section">
        <div class="container">
          <div class="section-head"><span class="kicker">إنجازات الجهاز</span><h2>مشروعات وإنجازات الجهاز</h2></div>
          <div class="achievement-project-grid">
            @for (x of achievementItems; track x.kind + '-' + (x.id ?? $index)) {
              <article class="project-card">
                @if (recordImage(x); as image) { <img [src]="image" [alt]="x.titleAr" (error)="useImageFallback($event)"> }
                @else { <div class="project-placeholder">{{x.kind === 'project' ? 'مشروع' : 'إنجاز'}}</div> }
                <div>
                  <span class="project-type">{{x.kind === 'project' ? 'مشروع' : 'إنجاز'}}</span>
                  <h3>{{x.titleAr}}</h3>
                  <p>{{newsExcerpt(x.descriptionAr)}}</p>
                  <a class="read-more-link" [routerLink]="['/achievements', x.kind, x.id]">قراءة المزيد ←</a>
                </div>
              </article>
            }
          </div>
          <a class="all-news-link" routerLink="/achievements">عرض جميع المشروعات والإنجازات ←</a>
        </div>
      </section>
      <section class="section officials-section">
        <div class="container">
          <div class="section-head"><span class="kicker">قيادات الجهاز</span><h2>كلمات المسؤولين</h2></div>
          <div class="officials-grid">
            <article class="official-card">
              <div class="official-photo"><img src="/images/minister.jpg" alt="معالي الفريق مهندس كامل الوزير"></div>
              <h3>معالي الفريق مهندس / كامل الوزير</h3>
              <span class="official-role">وزير النقل</span>
              <p>{{ceoItems[0]?.descriptionAr | slice:0:260}}{{ceoItems[0]?.descriptionAr?.length > 260 ? '…' : ''}}</p>
              <a class="official-more" routerLink="/about" fragment="minister-speech">قراءة المزيد ←</a>
            </article>
            <article class="official-card">
              <div class="official-photo"><img src="/images/ceo.jpg" alt="السيد المهندس ضياء الدين مصطفى يوسف"></div>
              <h3>السيد المهندس / ضياء الدين مصطفى يوسف</h3>
              <span class="official-role">الرئيس التنفيذي للجهاز</span>
              <p>{{ceoItems[1]?.descriptionAr | slice:0:260}}{{ceoItems[1]?.descriptionAr?.length > 260 ? '…' : ''}}</p>
              <a class="official-more" routerLink="/about" fragment="ceo-speech">قراءة المزيد ←</a>
            </article>
          </div>
        </div>
      </section>
    } @else if (page === 'news-detail') {
      <main class="container page-container">
        @if (selectedNews; as item) {
          <div class="page-hero"><div class="breadcrumb"><a routerLink="/">الرئيسية</a> / <a routerLink="/news">الأخبار</a></div><h1 class="page-title">{{item.titleAr}}</h1></div>
          <article class="news-detail">
            @if (newsVideoEmbedUrl(item); as videoUrl) {
              <div class="news-detail-media"><iframe [src]="trustedVideoUrl(videoUrl)" [title]="item.titleAr" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>
              @if (newsVideoOriginalUrl(item); as originalUrl) { <a class="news-video-link" [href]="originalUrl" target="_blank" rel="noopener noreferrer">فتح الفيديو في نافذة جديدة ↗</a> }
            } @else if (directVideoUrl(item); as videoUrl) {
              <div class="news-detail-media"><video controls [src]="videoUrl">المتصفح لا يدعم تشغيل الفيديو.</video></div>
            } @else if (newsImage(item); as image) {
              <div class="news-detail-media"><img [src]="image" [alt]="item.titleAr" (error)="useImageFallback($event)"></div>
            } @else {
              <div class="news-detail-media news-media-empty" aria-label="لا توجد صورة مرفقة">📰</div>
            }
            <div class="news-detail-content"><p>{{item.descriptionAr || item.titleAr}}</p></div>
          </article>
          <a class="btn news-back" routerLink="/news">العودة إلى الأخبار</a>
        } @else {
          <div class="page-hero"><h1 class="page-title">الخبر غير موجود</h1><a class="more" routerLink="/news">العودة إلى الأخبار ←</a></div>
        }
      </main>
    } @else if (page === 'achievement-detail') {
      <main class="container page-container">
        @if (selectedAchievement; as item) {
          <div class="page-hero">
            <div class="breadcrumb"><a routerLink="/">الرئيسية</a> / <a routerLink="/achievements">الإنجازات والمشروعات</a></div>
            <h1 class="page-title">{{item.titleAr}}</h1>
          </div>
          <article class="news-detail">
            @if (recordImage(item); as image) {
              <div class="news-detail-media"><img [src]="image" [alt]="item.titleAr" (error)="useImageFallback($event)"></div>
            } @else {
              <div class="news-detail-media news-media-empty" aria-label="لا توجد صورة مرفقة">{{selectedAchievementKind === 'project' ? 'مشروع' : 'إنجاز'}}</div>
            }
            <div class="news-detail-content">
              <span class="project-type">{{selectedAchievementKind === 'project' ? 'مشروع' : 'إنجاز'}}</span>
              <p>{{item.descriptionAr || item.titleAr}}</p>
            </div>
          </article>
          <a class="btn news-back" routerLink="/achievements">العودة إلى الإنجازات والمشروعات</a>
        } @else {
          <div class="page-hero"><h1 class="page-title">العنصر غير موجود</h1><a class="more" routerLink="/achievements">العودة إلى الإنجازات والمشروعات ←</a></div>
        }
      </main>
    } @else {
      <main class="container page-container">
        <div class="page-hero"><div class="breadcrumb"><a routerLink="/">الرئيسية</a> / {{title}}</div><h1 class="page-title">{{title}}</h1><div class="muted">{{description}}</div></div>
        @switch (page) {
          @case ('about') {
            @if (introduction) { <article class="list-item"><h3>{{introduction.titleAr}}</h3><p class="content-text">{{introduction.descriptionAr}}</p></article> }
            <div class="grid section-gap">@for (x of aboutItems; track $index) { <article class="card"><h3>{{x.titleAr}}</h3><p>{{x.descriptionAr}}</p></article> }</div>
            <section class="section"><h2>كلمات المسؤولين</h2><div class="list">@for (x of ceoItems; track $index) { <article class="list-item" [id]="$index === 0 ? 'minister-speech' : 'ceo-speech'"><h3>{{x.titleAr}}</h3><p>{{x.descriptionAr}}</p></article> }</div></section>
          }
          @case ('specializations') { <div class="list">@for (x of specialists; track $index) { <article class="list-item"><h3>{{x.titleAr}}</h3><p>{{x.descriptionAr}}</p></article> }</div> }
          @case ('laws') { <div class="list">@for (x of rules; track $index) { <article class="list-item"><h3>{{x.titleAr}}</h3><p>{{x.descriptionAr}}</p>@if (x.rulesFile) { <p class="muted">ملف تشريعي مسجل · المسار الأصلي: {{x.rulesFile}}</p> }</article> }</div><p class="muted">روابط الملفات الأصلية لم يتم تضمينها كروابط تنزيل؛ يلزم التحقق من توفر الملفات على خادم الجهاز.</p> }
          @case ('faq') {
            <input class="search" placeholder="ابحث في الأسئلة الشائعة..." [(ngModel)]="searchText">
            <div class="list">@for (x of filteredFaqs; track $index) { <div class="faq-item"><button class="faq-q" (click)="x.open = !x.open" [attr.aria-expanded]="!!x.open">{{x.titleAr}}</button>@if (x.open) { <div class="faq-a">{{x.descriptionAr}}</div> }</div> }</div>
          }
          @case ('services') {
            <div class="services-grid page-services-grid">
              <article class="service-panel">
                <div class="service-panel-head"><span class="card-icon">🚌</span><h3>خدمات النقل البري للركاب</h3></div>
                <ul>@for (item of passengerServices; track item) { <li>{{item}}</li> }</ul>
                <a class="more" routerLink="/passengers">تفاصيل خدمات الركاب ←</a>
              </article>
              <article class="service-panel">
                <div class="service-panel-head"><span class="card-icon">🚛</span><h3>خدمات النقل البري للبضائع</h3></div>
                <ul>@for (item of cargoServices; track item) { <li>{{item}}</li> }</ul>
                <a class="more" routerLink="/cargo">تفاصيل خدمات البضائع ←</a>
              </article>
            </div>
          }
          @case ('passengers') { <div class="service-page-list"><div class="list">@for (item of passengerServices; track item) { <article class="list-item"><h3>{{item}}</h3></article> }</div></div> }
          @case ('cargo') { <div class="service-page-list"><div class="list">@for (item of cargoServices; track item) { <article class="list-item"><h3>{{item}}</h3></article> }</div></div> }
          @case ('news') {
            <div class="news-filters">
              <input class="search" type="search" placeholder="ابحث في الأخبار..." [(ngModel)]="searchText" (ngModelChange)="resetNewsPage()">
            </div>
            <div class="news-cards">
              @for (x of paginatedNews; track x.id ?? $index) {
                <article class="news-card">
                  <ng-container *ngTemplateOutlet="newsMedia; context: {$implicit: x}"></ng-container>
                  <div class="news-card-content">
                    <h3>{{x.titleAr}}</h3>
                    <p>{{newsExcerpt(x.descriptionAr)}}</p>
                    <a class="read-more-link" [routerLink]="['/news', x.id]">قراءة المزيد ←</a>
                  </div>
                </article>
              } @empty {
                <p class="news-empty">لا توجد أخبار تطابق البحث المحدد.</p>
              }
            </div>
            @if (filteredNews.length > 0) {
              <div class="news-results" aria-live="polite">عرض {{newsPageStart}}–{{newsPageEnd}} من {{filteredNews.length}} خبر</div>
            }
            @if (newsPageCount > 1) {
              <nav class="news-pagination" aria-label="صفحات الأخبار">
                <button type="button" [disabled]="currentNewsPage === 1" (click)="goToNewsPage(currentNewsPage - 1)">السابق</button>
                @for (pageNumber of newsPages; track pageNumber) {
                  <button type="button" [class.active]="pageNumber === currentNewsPage" [attr.aria-current]="pageNumber === currentNewsPage ? 'page' : null" (click)="goToNewsPage(pageNumber)">{{pageNumber}}</button>
                }
                <button type="button" [disabled]="currentNewsPage === newsPageCount" (click)="goToNewsPage(currentNewsPage + 1)">التالي</button>
              </nav>
            }
          }
          @case ('achievements') {
            <div class="news-filters">
              <input class="search" type="search" placeholder="ابحث في المشروعات والإنجازات..." [(ngModel)]="achievementSearchText">
            </div>
            <div class="news-cards">
              @for (x of filteredAchievementItems; track x.kind + '-' + (x.id ?? $index)) {
                <article class="news-card">
                  @if (recordImage(x); as image) {
                    <div class="news-media"><img [src]="image" [alt]="x.titleAr" (error)="useImageFallback($event)"></div>
                  } @else {
                    <div class="news-media news-media-empty">{{x.kind === 'project' ? 'مشروع' : 'إنجاز'}}</div>
                  }
                  <div class="news-card-content">
                    <span class="project-type">{{x.kind === 'project' ? 'مشروع' : 'إنجاز'}}</span>
                    <h3>{{x.titleAr}}</h3>
                    <p>{{newsExcerpt(x.descriptionAr)}}</p>
                    <a class="read-more-link" [routerLink]="['/achievements', x.kind, x.id]">قراءة المزيد ←</a>
                  </div>
                </article>
              } @empty {
                <p class="news-empty">لا توجد مشروعات أو إنجازات تطابق البحث.</p>
              }
            </div>
          }
          @case ('events') { <div class="list">@for (x of events; track $index) { <article class="list-item"><h3>{{x.titleAr}}</h3><p>{{x.descriptionAr}}</p>@if (x.url) { <a class="more" [href]="x.url" target="_blank" rel="noopener">الموقع المرتبط ←</a> }</article> }</div> }
          @case ('tenders') { <h2>المناقصات النشطة</h2><div class="list">@for (x of activeTenders; track $index) { <article class="list-item"><h3>{{x.titleAr}}</h3><p>{{x.descriptionAr}}</p></article> } @empty { <p class="muted">لا توجد مناقصات نشطة في الاستجابة المسجلة.</p> }</div><h2 class="subheading">المناقصات المنتهية</h2><div class="list">@for (x of finishedTenders; track $index) { <article class="list-item"><h3>{{x.titleAr}}</h3><p>{{x.descriptionAr}}</p></article> }</div> }
          @case ('structure') { <div class="list">@for (x of boardItems; track $index) { <article class="list-item"><h3>{{x.titleAr || x.nameAr || 'بيان مجلس الإدارة'}}</h3><p>{{x.descriptionAr}}</p></article> } @empty { <p class="muted">لم تتضمن الاستجابة المسجلة تفاصيل قابلة للعرض عن الهيكل التنظيمي.</p> } @for (x of boardMembers; track $index) { <article class="list-item"><h3>{{x.titleAr || x.nameAr || 'عضو مجلس الإدارة'}}</h3><p>{{x.descriptionAr}}</p></article> }</div> }
          @case ('contact') { <div class="split"><div class="contact-box"><div class="contact-line"><b>العنوان</b><div>{{contact.address || 'غير متاح'}}</div></div><div class="contact-line"><b>البريد الإلكتروني</b><div><a [href]="'mailto:' + contact.email">{{contact.email || 'غير متاح'}}</a></div></div><div class="contact-line"><b>الهاتف</b><div><a [href]="'tel:' + contact.phone">{{contact.phone || 'غير متاح'}}</a></div></div></div><div><h2>تواصل مع الجهاز</h2><p class="muted">هذه بيانات الاتصال كما وردت في ملف التصدير المرسل، يرجى مراجعتها قبل اعتماد النشر.</p></div></div> }
        }
      </main>
    }
    <ng-template #newsMedia let-item>
      @if (newsVideoEmbedUrl(item); as videoUrl) {
        <div class="news-media"><iframe [src]="trustedVideoUrl(videoUrl)" [title]="item.titleAr" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>
        @if (newsVideoOriginalUrl(item); as originalUrl) { <a class="news-video-link" [href]="originalUrl" target="_blank" rel="noopener noreferrer">فتح الفيديو في نافذة جديدة ↗</a> }
      } @else if (directVideoUrl(item); as videoUrl) {
        <div class="news-media"><video controls [src]="videoUrl">المتصفح لا يدعم تشغيل الفيديو.</video></div>
      } @else if (newsImage(item); as image) {
        <div class="news-media"><img [src]="image" [alt]="item.titleAr" (error)="useImageFallback($event)"></div>
      } @else {
        <div class="news-media news-media-empty" aria-label="لا توجد صورة مرفقة">📰</div>
      }
    </ng-template>
    <ng-template #serviceList let-items><div class="grid">@for (x of items; track $index) { <article class="card"><div class="card-icon">{{x.titleAr?.includes('ركاب') ? '🚌' : '🚛'}}</div><h3>{{x.titleAr}}</h3><p>{{x.descriptionAr || 'لا يوجد وصف تفصيلي في بيانات التصدير.'}}</p></article> }</div></ng-template>
  `
})
export class PageComponent implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private http = inject(HttpClient);
  private sanitizer = inject(DomSanitizer);
  private trustedVideoUrls = new Map<string, SafeResourceUrl>();
  page = 'home'; loading = true; error = false; searchText = ''; achievementSearchText = '';
  currentNewsPage = 1;
  readonly newsPageSize = 6;
  activeNewsIndex = 0;
  private newsTimer: ReturnType<typeof setInterval> | undefined;
  data: AnyRecord = {};
  titles: Record<string,[string,string]> = {
    about:['عن الجهاز','المقدمة والرؤية والرسالة والأهداف'],
    structure:['الهيكل التنظيمي','بيانات مجلس الإدارة والهيكل المتاحة في التصدير'],
    specializations:['اختصاصات الجهاز','الاختصاصات المسجلة في الموقع'],
    laws:['القوانين والتشريعات','القوانين واللوائح المنشورة'],
    services:['الخدمات','تصنيفات خدمات الجهاز'],
    passengers:['خدمات نقل الركاب','خدمات النقل البري للركاب'],
    cargo:['خدمات نقل البضائع','خدمات النقل البري للبضائع'],
    faq:['الأسئلة الشائعة','إجابات الأسئلة المنشورة'],
    news:['الأخبار','آخر الأخبار المسجلة'],
    events:['الفعاليات','الفعاليات المسجلة في نسخة الموقع'],
    tenders:['المناقصات','المناقصات النشطة والمنتهية حسب البيانات المتاحة'],
    achievements:['الإنجازات والمشروعات','الإنجازات والمشروعات المسجلة'],
    'achievement-detail':['تفاصيل الإنجاز أو المشروع','تفاصيل الإنجاز أو المشروع'],
    contact:['تواصل معنا','بيانات الاتصال المنشورة']
  };
  constructor() {}
  ngOnInit(): void {
    this.page = this.route.snapshot.data['page'] ?? 'home';
    this.http.get<AnyRecord>('/data/site-data.json').subscribe({
      next: d => {
        this.data = d;
        this.loading = false;
        if (this.page === 'home') this.startNewsSlider();
        const fragment = this.route.snapshot.fragment;
        if (fragment) setTimeout(() => document.getElementById(fragment)?.scrollIntoView({behavior:'smooth'}), 100);
      },
      error: () => { this.error = true; this.loading = false; }
    });
  }
  ngOnDestroy(): void {
    if (this.newsTimer) clearInterval(this.newsTimer);
  }
  startNewsSlider(): void {
    if (this.newsTimer) clearInterval(this.newsTimer);
    this.newsTimer = setInterval(() => this.nextNews(), 5500);
  }
  setNewsSlide(index: number): void {
    this.activeNewsIndex = index;
  }
  nextNews(): void {
    if (!this.topNews.length) return;
    this.activeNewsIndex = (this.activeNewsIndex + 1) % this.topNews.length;
  }
  previousNews(): void {
    if (!this.topNews.length) return;
    this.activeNewsIndex = (this.activeNewsIndex - 1 + this.topNews.length) % this.topNews.length;
  }
  newsSlideBackground(item: AnyRecord): string {
    const image = this.newsImage(item) ?? '/images/hero-placeholder.svg';
    return `linear-gradient(90deg, rgba(6,40,77,.92) 0%, rgba(8,124,80,.78) 58%, rgba(18,59,43,.18) 100%), url("${image}")`;
  }
  get selectedNews(): AnyRecord | undefined {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    return this.news.find(item => Number(item['id']) === id);
  }
  get selectedAchievementKind(): string {
    return this.route.snapshot.paramMap.get('type') ?? '';
  }
  get selectedAchievement(): AnyRecord | undefined {
    const records = this.selectedAchievementKind === 'project'
      ? this.projects
      : this.selectedAchievementKind === 'achievement'
        ? this.achievements
        : [];
    const id = Number(this.route.snapshot.paramMap.get('id'));
    return records.find(item => Number(item['id']) === id);
  }
  newsVideoEmbedUrl(item: AnyRecord): string | null {
    const raw = item['videoUrl'];
    if (typeof raw !== 'string' || !raw.trim() || raw === 'null') return null;
    try {
      const url = new URL(raw);
      if (url.hostname === 'youtu.be') return `https://www.youtube-nocookie.com/embed/${url.pathname.slice(1)}`;
      if (url.hostname === 'www.youtube.com' || url.hostname === 'youtube.com') {
        const videoId = url.searchParams.get('v');
        return videoId ? `https://www.youtube-nocookie.com/embed/${videoId}` : null;
      }
      if (url.hostname === 'drive.google.com') {
        const fileId = url.pathname.match(/^\/file\/d\/([a-zA-Z0-9_-]+)(?:\/|$)/)?.[1]
          ?? url.searchParams.get('id');
        return fileId && /^[a-zA-Z0-9_-]+$/.test(fileId)
          ? `https://drive.google.com/file/d/${fileId}/preview`
          : null;
      }
    } catch {
      return null;
    }
    return null;
  }
  newsVideoOriginalUrl(item: AnyRecord): string | null {
    const raw = item['videoUrl'];
    if (typeof raw !== 'string' || !raw.trim()) return null;
    try {
      const url = new URL(raw);
      return url.protocol === 'https:' && ['drive.google.com', 'www.youtube.com', 'youtube.com', 'youtu.be'].includes(url.hostname)
        ? url.href
        : null;
    } catch {
      return null;
    }
  }
  trustedVideoUrl(url: string): SafeResourceUrl {
    let trustedUrl = this.trustedVideoUrls.get(url);
    if (!trustedUrl) {
      trustedUrl = this.sanitizer.bypassSecurityTrustResourceUrl(url);
      this.trustedVideoUrls.set(url, trustedUrl);
    }
    return trustedUrl;
  }
  directVideoUrl(item: AnyRecord): string | null {
    const raw = item['videoUrl'];
    if (typeof raw !== 'string' || !/^https:\/\//i.test(raw)) return null;
    return /\.(mp4|webm|ogg)(\?.*)?$/i.test(raw) ? raw : null;
  }
  newsImage(item: AnyRecord): string | null {
    const images = Array.isArray(item['getImage']) ? item['getImage'] : [];
    const image = item['image'] || images.find((entry: AnyRecord) => entry['image'])?.['image'];
    if (typeof image !== 'string' || !image.trim()) return null;
    if (image.toLowerCase().includes('clzd22w4')) return '/images/news-1.jpg';
    if (image.toLowerCase().includes('tyzuu2kr')) return '/images/news-2.jpg';
    return this.resolveImagePath(image);
  }
  recordImage(item: AnyRecord): string | null {
    const images = Array.isArray(item['getImage']) ? item['getImage'] :
      Array.isArray(item['getImages']) ? item['getImages'] : [];
    const image = item['image'] || images.find((entry: AnyRecord) => entry['image'])?.['image'];
    return typeof image === 'string' && image.trim() ? this.resolveImagePath(image) : null;
  }
  private resolveImagePath(image: string): string {
    if (/^https:\/\//i.test(image)) return image;
    const path = image.replace(/\\/g, '/').replace(/^\/+/, '');
    return `https://ltra.gov.eg:442/${encodeURI(path)}`;
  }
  useImageFallback(event: Event): void {
    const image = event.target;
    if (!(image instanceof HTMLImageElement) || image.dataset['fallback']) return;
    image.dataset['fallback'] = 'true';
    image.src = '/images/hero-placeholder.svg';
  }
  get title(): string { return this.titles[this.page]?.[0] ?? ''; }
  get description(): string { return this.titles[this.page]?.[1] ?? ''; }
get introText(): string {
  return this.introduction?.['descriptionAr'] ?? '';
}  get introduction(): AnyRecord | undefined { return this.arr('/api/Introduction')[0]; }
  arr(path: string): AnyRecord[] { const v = this.data[path]?.data; return Array.isArray(v) ? v : []; }
  get contact(): AnyRecord { return this.data['/api/ContactUs']?.data ?? {}; }
  get serviceCategories(): AnyRecord[] { return this.arr('/api/ServiceCategory'); }
get passengerCategories(): AnyRecord[] {
  return this.serviceCategories.filter(
    x => /ركاب/.test(x['titleAr'] ?? '')
  );
}  
get cargoCategories(): AnyRecord[] {
  return this.serviceCategories.filter(
    x => /بضائع/.test(x['titleAr'] ?? '')
  );
}
  passengerServices = [
    'الموافقة علي الترخيص',
    'تجديد ترخيص بتسيير أحد مركبات النقل البري للركاب',
    'اصدار ترخيص فرع لمزاولة نشاط النقل البري للركاب',
    'اصدار بطاقة تشغيل لوسيلة نقل تعمل في النقل البري للركاب',
    'اصدار ترخيص مزاولة نشاط النقل البري للركاب'
  ];
  cargoServices = [
    'الموافقة علي تأسيس شركة لمزاولة نشاط النقل البري',
    'الموافقة علي اضافة أحد أنشطة النقل البري بالسجل التجاري لشركات نشاطها الرئيسي غير النقل البري',
    'ترخيص مزاولة نشاط النقل البري للبضائع الداخلي والدولي',
    'اصدار ترخيص فرع لمزاولة نشاط النقل البري للبضائع',
    'اصدار بطاقة تشغيل لوسيلة نقل تعمل في النقل البري للبضائع',
    'الموافقة علي الترخيص',
    'تجديد ترخيص بتسيير أحد مركبات النقل البري للبضائع سنويا'
  ];
  get aboutItems(): AnyRecord[] { return this.arr('/api/AboutUs'); }
  get ceoItems(): AnyRecord[] { return this.arr('/api/CEO'); }
  get specialists(): AnyRecord[] { return this.arr('/api/Specialist'); }
  get rules(): AnyRecord[] { return this.arr('/api/Rules/GetAllRules'); }
  get faqs(): AnyRecord[] { return this.arr('/api/FAQ/GetAllFAQ').map(x => ({...x, open:false})); }
get filteredFaqs(): AnyRecord[] {
  return this.faqs.filter(x =>
    `${x['titleAr'] ?? ''} ${x['descriptionAr'] ?? ''}`
      .includes(this.searchText)
  );
}  get news(): AnyRecord[] { return this.arr('/api/News/GetAll/1'); }
get topNews(): AnyRecord[] {
  const top = this.arr('/api/News/GetTopLTRANews');
return (top.length ? top : this.news).slice(0, 5);
}
get filteredNews(): AnyRecord[] {
  const search = this.searchText.trim().toLocaleLowerCase();
  return this.news.filter(item =>
    `${item['titleAr'] ?? ''} ${item['descriptionAr'] ?? ''}`.toLocaleLowerCase().includes(search)
  );
}
get paginatedNews(): AnyRecord[] {
  const start = (this.currentNewsPage - 1) * this.newsPageSize;
  return this.filteredNews.slice(start, start + this.newsPageSize);
}
get newsPageCount(): number {
  return Math.ceil(this.filteredNews.length / this.newsPageSize);
}
get newsPages(): number[] {
  return Array.from({length: this.newsPageCount}, (_, index) => index + 1);
}
get newsPageStart(): number {
  return this.filteredNews.length ? (this.currentNewsPage - 1) * this.newsPageSize + 1 : 0;
}
get newsPageEnd(): number {
  return Math.min(this.currentNewsPage * this.newsPageSize, this.filteredNews.length);
}
resetNewsPage(): void {
  this.currentNewsPage = 1;
}
goToNewsPage(page: number): void {
  this.currentNewsPage = Math.max(1, Math.min(page, this.newsPageCount));
}
newsExcerpt(value: unknown): string {
  if (typeof value !== 'string') return '';
  const text = value.trim();
  return text.length > 180 ? `${text.slice(0, 180)}…` : text;
}
get events(): AnyRecord[] { return this.arr('/api/Events/GetAll/1'); }
  get activeTenders(): AnyRecord[] { return this.arr('/api/Tenders/GetAllActiveTenders'); }
  get finishedTenders(): AnyRecord[] { return this.arr('/api/Tenders/GetAllFinishedTenders'); }
  get achievements(): AnyRecord[] { return this.arr('/api/Achievements'); }
  get projects(): AnyRecord[] { return this.arr('/api/Projects'); }
    get achievementItems(): AnyRecord[] {
      return [
        ...this.achievements.map(item => ({...item, kind:'achievement'})),
        ...this.projects.map(item => ({...item, kind:'project'}))
      ];
    }
    get filteredAchievementItems(): AnyRecord[] {
      const search = this.achievementSearchText.trim().toLocaleLowerCase();
      return this.achievementItems.filter(item =>
        `${item['titleAr'] ?? ''} ${item['descriptionAr'] ?? ''}`.toLocaleLowerCase().includes(search)
      );
    }
  get boardItems(): AnyRecord[] { return this.arr('/api/Board'); }
  get boardMembers(): AnyRecord[] { return this.arr('/api/BoardMember'); }
}