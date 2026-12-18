import { Component, OnInit, OnDestroy, HostListener, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, NavigationStart, Router, RouterLink } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { LangTextDirective } from './lang-text.directive';
import { isEnglish, langLink, langPath, t } from './lang';

type AnyRecord = Record<string, any>;
@Component({
  standalone: true,
  selector: 'app-page',
  imports: [CommonModule, RouterLink, FormsModule, LangTextDirective],
  template: `
    @if (loading) { <main class="container page-container"><p class="loading" appT>جارٍ تحميل محتوى الموقع...</p></main> }
    @else if (error) { <main class="container page-container"><p appT>تعذر تحميل بيانات الموقع. تحقق من وجود الملف data/site-data.json.</p></main> }
    @else if (page === 'home') {
      <section class="hero app-news-slider" (touchstart)="onSliderTouchStart($event)" (touchmove)="onSliderTouchMove($event)" (touchend)="onSliderTouchEnd()" (touchcancel)="onSliderTouchEnd()">
        @for (x of sliderNews; track x.id ?? $index) {
          @if ($index === activeNewsIndex) {
            <div class="hero-slide" [style.backgroundImage]="newsSlideBackground(x)">
              <div class="container hero-inner">
                <div class="hero-copy">
                  <span class="eyebrow" appT>آخر أخبار الجهاز</span>
                  <h1>{{x.titleAr}}</h1>
                  <div class="actions"><a class="btn light" [routerLink]="langLinkArr(['/news', x.id])" (click)="$event.stopPropagation()" appT>قراءة الخبر</a></div>
                </div>
              </div>
            </div>
          }
        }
        @if (sliderNews.length) {
          <button class="slider-arrow slider-prev" type="button" [attr.aria-label]="t('السابق')" (click)="manualPrevious()">{{t('‹')}}</button>
          <button class="slider-arrow slider-next" type="button" [attr.aria-label]="t('التالي')" (click)="manualNext()">{{t('›')}}</button>
          <div class="slider-dots">
            @for (x of sliderNews; track x.id ?? $index) {
              <button type="button" [class.active]="$index === activeNewsIndex" [attr.aria-label]="t('شريحة ') + ($index + 1)" (click)="setNewsSlide($index)"></button>
            }
          </div>
        }
      </section>
      <section class="section home-news-section">
        <div class="container">
          <div class="section-head"><span class="kicker" appT>المركز الإعلامي</span><h2 appT>آخر الأخبار</h2></div>
          <div class="news-cards uniform-news-grid">
            @for (x of homeNews; track x.id ?? $index) {
              <ng-container *ngTemplateOutlet="newsCard; context: {$implicit: x}"></ng-container>
            }
          </div>
          <a class="all-news-link" [routerLink]="langLink('/news')" appT>عرض كل الأخبار ←</a>
        </div>
      </section>
      <section class="authority-history-section">
        <div class="container">
          <div class="history-header">
            <span class="kicker" appT>عن الجهاز</span>
            <h2 appT>تاريخ إنشاء الجهاز</h2>
          </div>
          <div class="history-grid">
            <div class="history-image">
              <img src="/images/President.jpg" [attr.alt]="t('صورة الرئيس عند تأسيس جهاز تنظيم النقل البري')">
            </div>
            <div class="history-content">
              <span class="history-date" appT>القانون رقم 73 لسنة 2019</span>
              <h3 appT>جهاز تنظيم النقل البري الداخلي والدولي</h3>
              <p appT>أنشئت جمهورية مصر العربية جهاز تنظيم النقل البري بموجب القانون رقم 73 لسنة 2019، ليكون جهة التنظيم والإشراف على خدمات النقل البري للركاب والبضائع داخل مصر وعلى المستوى الدولي، بما يضمن جودة الخدمة وسلامة المستخدمين وانسيابية حركة النقل والتجارة.</p>
              <a class="btn" [routerLink]="langLink('/about')" appT>المزيد عن الجهاز</a>
            </div>
          </div>
        </div>
      </section>
      <section class="section"><div class="container split"><div><span class="kicker" appT>عن الجهاز</span><h2 appT>تنظيم وتطوير منظومة النقل البري</h2><p class="content-text">{{introText | slice:0:900}}</p><a class="btn" [routerLink]="langLink('/about')" appT>المزيد عن الجهاز</a></div><div class="visual"><div><div class="visual-arrow">↗</div><strong appT>نحو منظومة نقل أكثر كفاءة</strong><p appT>تنظيم · تطوير · سلامة · استدامة</p></div></div></div></section>
      <section class="section alt"><div class="container">
        <div class="section-head"><span class="kicker" appT>خدمات الجهاز</span><h2 appT>خدمات النقل البري</h2></div>
        <div class="services-grid">
          <article class="service-panel">
            <div class="service-panel-head"><span class="card-icon">🚌</span><h3 appT>خدمات النقل البري للركاب</h3></div>
            <ul>
              @for (s of passengerDetails; track s.title; let i = $index) { <li><a [routerLink]="langLinkArr(['/passengers'])" [fragment]="'s' + i">{{s.title}}</a></li> }
            </ul>
            <a class="more" [routerLink]="langLink('/passengers')" appT>جميع خدمات الركاب ←</a>
          </article>
          <article class="service-panel">
            <div class="service-panel-head"><span class="card-icon">🚛</span><h3 appT>خدمات النقل البري للبضائع</h3></div>
            <ul>
              @for (s of cargoDetails; track s.title; let i = $index) { <li><a [routerLink]="langLinkArr(['/cargo'])" [fragment]="'s' + i">{{s.title}}</a></li> }
            </ul>
            <a class="more" [routerLink]="langLink('/cargo')" appT>جميع خدمات البضائع ←</a>
          </article>
        </div>
        <div class="service-access">
          <div class="section-head"><span class="kicker" appT>الوصول إلى خدماتنا</span><h2 appT>المنصة الإلكترونية وتطبيق الهاتف</h2></div>
          <div class="access-grid">
            <a class="access-card" href="https://ltra.gov.eg/Services/" target="_blank" rel="noopener">
              <div class="access-icon portal-icon">▦</div>
              <div><span appT>المنصة الإلكترونية</span><strong appT>الدخول إلى المنصة</strong></div>
            </a>
            <a class="access-card google-play-card" href="https://play.google.com/store/apps/details?id=com.transIt.ltra_services&hl=en_GB" target="_blank" rel="noopener">
              <svg class="google-play-logo" viewBox="0 0 48 48" role="img" aria-label="Google Play">
                <path fill="#00d6ff" d="M7 4.7c-.6.7-1 1.7-1 3v32.6c0 1.3.4 2.3 1 3L25 25 7 4.7z"/>
                <path fill="#00f076" d="M7 4.7 29.5 18l-4.5 7L7 4.7z"/>
                <path fill="#ffca28" d="m29.5 18 11.1 6.5c1.9 1.1 1.9 2.9 0 4L29.5 35l-8-10 8-7z"/>
                <path fill="#f44336" d="m7 43.3 22.5-13.2-4.5-5L7 43.3z"/>
              </svg>
              <div class="play-copy"><small appT>متوفر على</small><strong>Google Play</strong></div>
            </a>
          </div>
        </div>
      </div></section>
      <section class="section achievement-section">
        <div class="container">
          <div class="section-head"><span class="kicker" appT>إنجازات الجهاز</span><h2 appT>مشروعات وإنجازات الجهاز</h2></div>
          <div class="achievement-project-grid">
            @for (x of achievementItems; track x.kind + '-' + (x.id ?? $index)) {
              <article class="project-card">
                @if (recordImage(x); as image) { <img [src]="image" [alt]="x.titleAr" (error)="useImageFallback($event)"> }
                <div>
                  <span class="project-type">{{t(x.kind === 'project' ? 'مشروع' : 'إنجاز')}}</span>
                  <h3>{{x.titleAr}}</h3>
                  <p>{{newsExcerpt(x.descriptionAr)}}</p>
                  <a class="read-more-link stretched" [routerLink]="langLinkArr(['/achievements', x.kind, x.id])" appT>قراءة المزيد ←</a>
                </div>
              </article>
            }
          </div>
          <a class="all-news-link" [routerLink]="langLink('/achievements')" appT>عرض جميع المشروعات والإنجازات ←</a>
        </div>
      </section>
      <section class="section officials-section">
        <div class="container">
          <div class="section-head"><span class="kicker" appT>قيادات الجهاز</span><h2 appT>كلمات المسؤولين</h2></div>
          <div class="officials-grid">
            <article class="official-card">
              <div class="official-photo"><img src="/images/minister.jpg" [attr.alt]="t('معالي الفريق مهندس كامل الوزير')"></div>
              <h3 appT>معالي الفريق مهندس / كامل الوزير</h3>
              <span class="official-role" appT>وزير النقل</span>
              <p>{{ceoItems[0]?.descriptionAr | slice:0:260}}{{ceoItems[0]?.descriptionAr?.length > 260 ? '…' : ''}}</p>
              <a class="official-more" [routerLink]="langLink('/about')" fragment="minister-speech" appT>قراءة المزيد ←</a>
            </article>
            <article class="official-card">
              <div class="official-photo"><img src="/images/ceo.jpg" [attr.alt]="t('السيد المهندس ضياء الدين مصطفى يوسف')"></div>
              <h3 appT>السيد المهندس / ضياء الدين مصطفى يوسف</h3>
              <span class="official-role" appT>الرئيس التنفيذي للجهاز</span>
              <p>{{ceoItems[1]?.descriptionAr | slice:0:260}}{{ceoItems[1]?.descriptionAr?.length > 260 ? '…' : ''}}</p>
              <a class="official-more" [routerLink]="langLink('/about')" fragment="ceo-speech" appT>قراءة المزيد ←</a>
            </article>
          </div>
        </div>
      </section>
      <section class="section stats-section">
        <div class="container">
          <div class="section-head"><span class="kicker" appT>أرقام الجهاز</span><h2 appT>أرقام وإحصائيات</h2></div>
          <div class="stats-grid">
            @for (s of statItems; track s.label) {
              <article class="stat-card">
                <strong>{{s.value}}</strong>
                <span>{{s.label}}</span>
                <small>{{s.source}}</small>
              </article>
            }
          </div>
          <p class="muted stats-note">{{statsNoteText}}</p>
        </div>
      </section>
      <section class="section alt suggest-teaser">
        <div class="container split">
          <div>
            <span class="kicker" appT>المقترحات والشكاوى</span>
            <h2 appT>رأيك يهمنا</h2>
            <p appT>يمكنك إرسال مقترح أو شكوى إلى الجهاز مباشرة، أو تقديم شكوى عبر منظومة الشكاوى الحكومية الموحدة.</p>
            <a class="btn" [routerLink]="langLink('/suggestions')" appT>إرسال مقترح أو شكوى</a>
          </div>
          <div class="visual"><div><div class="visual-arrow">✉</div><strong appT>قناة مباشرة للتواصل</strong><p appT>مقترح · شكوى · استفسار</p></div></div>
        </div>
      </section>
    } @else if (page === 'news-detail') {
      <main class="container page-container">
        @if (selectedNews; as item) {
          <div class="page-hero"><div class="breadcrumb"><a [routerLink]="langLink('/')" appT>الرئيسية</a> / <a [routerLink]="langLink('/news')" appT>الأخبار</a></div><h1 class="page-title">{{item.titleAr}}</h1></div>
          <article class="news-detail">
            @if (accountSetupVideo(item); as videoUrl) {
              <div class="news-detail-media"><ng-container *ngTemplateOutlet="accountSetupPoster; context: {$implicit: videoUrl}"></ng-container></div>
            } @else if (newsVideoEmbedUrl(item); as videoUrl) {
              <div class="news-detail-media"><iframe [src]="trustedVideoUrl(videoUrl)" [title]="item.titleAr" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>
              @if (newsVideoOriginalUrl(item); as originalUrl) { <a class="news-video-link" [href]="originalUrl" target="_blank" rel="noopener noreferrer" appT>فتح الفيديو في نافذة جديدة ↗</a> }
            } @else if (directVideoUrl(item); as videoUrl) {
              <div class="news-detail-media"><video controls [src]="videoUrl" appT>المتصفح لا يدعم تشغيل الفيديو.</video></div>
            } @else if (newsImage(item); as image) {
              <div class="news-detail-media"><img [src]="image" [alt]="item.titleAr" [attr.data-icon]="newsIcon(item)" (error)="useImageFallback($event)"></div>
            } @else if (newsIcon(item); as icon) {
              <div class="news-detail-media news-media-empty"><img class="news-icon" [src]="'/images/news-icons/' + icon + '.svg'" [alt]="item.titleAr"></div>
            }
            <div class="news-detail-content">
              @for (block of formatBody(item.descriptionAr || item.titleAr); track $index) {
                @if (block.bullet) { <p class="body-bullet">• {{block.text}}</p> } @else { <p>{{block.text}}</p> }
              }
            </div>
            @if (item.dateLabel || item.sourceUrl) {
              <div class="news-meta">
                @if (item.dateLabel) { <span class="news-date">{{item.dateLabel}}</span> }
                @if (item.sourceUrl) { <a class="news-source" [href]="item.sourceUrl" target="_blank" rel="noopener noreferrer">{{t('المصدر')}}: {{item.sourceLabel}} ↗</a> }
              </div>
            }
            <div class="article-tools">
              @if (speechSupported) {
                <div class="article-listen">
                  <button type="button" class="btn listen-btn" [class.playing]="speechState === 'playing'" (click)="toggleListen(item)" [attr.aria-label]="listenLabel">
                    <span class="listen-mark" aria-hidden="true">{{speechState === 'playing' ? '❙❙' : '▶'}}</span>
                    <span>{{listenLabel}}</span>
                  </button>
                  @if (speechState !== 'idle') {
                    <button type="button" class="listen-stop" (click)="stopListen()" [attr.aria-label]="t('إيقاف القراءة')" [title]="t('إيقاف القراءة')">■</button>
                    <span class="listen-status" role="status">{{speechState === 'paused' ? t('القراءة متوقفة مؤقتًا') : t('جارٍ قراءة الخبر…')}}</span>
                  }
                </div>
              }
              <div class="article-share">
                <span class="share-label" appT>مشاركة الخبر</span>
                <div class="share-buttons">
                  @if (nativeShareAvailable) {
                    <button type="button" class="share-btn share-native" (click)="nativeShare(item)" [attr.aria-label]="t('مشاركة')" [title]="t('مشاركة')">↗</button>
                  }
                  <a class="share-btn" [href]="shareHref('facebook', item)" target="_blank" rel="noopener noreferrer" aria-label="Facebook" title="Facebook">f</a>
                  <a class="share-btn" [href]="shareHref('x', item)" target="_blank" rel="noopener noreferrer" aria-label="X" title="X">𝕏</a>
                  <a class="share-btn" [href]="shareHref('whatsapp', item)" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" title="WhatsApp">WA</a>
                  <a class="share-btn" [href]="shareHref('telegram', item)" target="_blank" rel="noopener noreferrer" aria-label="Telegram" title="Telegram">TG</a>
                  <a class="share-btn" [href]="shareHref('linkedin', item)" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" title="LinkedIn">in</a>
                  <button type="button" class="share-btn share-copy" (click)="copyArticleLink(item)" [attr.aria-label]="t('نسخ الرابط')" [title]="t('نسخ الرابط')">⧉</button>
                </div>
                @if (copiedLink) { <span class="copy-note" role="status" appT>تم نسخ الرابط</span> }
              </div>
            </div>
          </article>
          <a class="btn news-back" [routerLink]="langLink('/news')" appT>العودة إلى الأخبار</a>
        } @else {
          <div class="page-hero"><h1 class="page-title" appT>الخبر غير موجود</h1><a class="more" [routerLink]="langLink('/news')" appT>العودة إلى الأخبار ←</a></div>
        }
      </main>
    } @else if (page === 'achievement-detail') {
      <main class="container page-container">
        @if (selectedAchievement; as item) {
          <div class="page-hero">
            <div class="breadcrumb"><a [routerLink]="langLink('/')" appT>الرئيسية</a> / <a [routerLink]="langLink('/achievements')" appT>الإنجازات والمشروعات</a></div>
            <h1 class="page-title">{{item.titleAr}}</h1>
          </div>
          <article class="news-detail">
            @if (recordImage(item); as image) {
              <div class="news-detail-media"><img [src]="image" [alt]="item.titleAr" (error)="useImageFallback($event)"></div>
            }
            <div class="news-detail-content">
              <span class="project-type">{{t(selectedAchievementKind === 'project' ? 'مشروع' : 'إنجاز')}}</span>
              @for (block of formatBody(item.descriptionAr || item.titleAr); track $index) {
                @if (block.bullet) { <p class="body-bullet">• {{block.text}}</p> } @else { <p>{{block.text}}</p> }
              }
            </div>
          </article>
          <a class="btn news-back" [routerLink]="langLink('/achievements')" appT>العودة إلى الإنجازات والمشروعات</a>
        } @else {
          <div class="page-hero"><h1 class="page-title" appT>العنصر غير موجود</h1><a class="more" [routerLink]="langLink('/achievements')" appT>العودة إلى الإنجازات والمشروعات ←</a></div>
        }
      </main>
    } @else if (page === 'event-detail') {
      <main class="container page-container">
        @if (selectedEvent; as item) {
          <div class="page-hero">
            <div class="breadcrumb"><a [routerLink]="langLink('/')" appT>الرئيسية</a> / <a [routerLink]="langLink('/events')" appT>الفعاليات</a></div>
            <h1 class="page-title">{{cleanText(item.titleAr)}}</h1>
          </div>
          <article class="news-detail">
            @if (recordImage(item); as image) {
              <div class="news-detail-media"><img [src]="image" [alt]="item.titleAr" (error)="useImageFallback($event)"></div>
            }
            <div class="news-detail-content">
              @for (block of formatBody(item.descriptionAr || item.titleAr); track $index) {
                @if (block.bullet) { <p class="body-bullet">• {{block.text}}</p> } @else { <p>{{block.text}}</p> }
              }
            </div>
          </article>
          @if (item.url) {
            <a class="btn news-back event-site" [href]="item.url" target="_blank" rel="noopener noreferrer" appT>الموقع المرتبط ↗</a>
          }
          <a class="btn news-back" [routerLink]="langLink('/events')" appT>العودة إلى الفعاليات</a>
        } @else {
          <div class="page-hero"><h1 class="page-title" appT>الفعالية غير موجودة</h1><a class="more" [routerLink]="langLink('/events')" appT>العودة إلى الفعاليات ←</a></div>
        }
      </main>
    } @else {
      <main class="container page-container">
        <div class="page-hero"><div class="breadcrumb"><a [routerLink]="langLink('/')" appT>الرئيسية</a> / {{title}}</div><h1 class="page-title">{{title}}</h1><div class="muted">{{description}}</div></div>
        @switch (page) {
          @case ('about') {
            @if (introduction) { <article class="list-item"><h3>{{introduction.titleAr}}</h3><p class="content-text">{{introduction.descriptionAr}}</p></article> }
            <div class="grid section-gap">@for (x of aboutItems; track $index) { <article class="card"><h3>{{x.titleAr}}</h3><p>{{x.descriptionAr}}</p></article> }</div>
            <section class="section"><h2 appT>كلمات المسؤولين</h2><div class="list">@for (x of ceoItems; track $index) { <article class="list-item" [id]="$index === 0 ? 'minister-speech' : 'ceo-speech'"><h3>{{x.titleAr}}</h3><p>{{x.descriptionAr}}</p></article> }</div></section>
          }
          @case ('specializations') { <div class="list">@for (x of specialists; track $index) { <article class="list-item"><h3>{{x.titleAr}}</h3><p>{{x.descriptionAr}}</p></article> }</div> }
          @case ('laws') {
            <p class="muted page-note" appT>الملفات أدناه هي نصوص التشريعات كما نُشرت في الجريدة الرسمية أو الوقائع المصرية، ومتاحة للتحميل بصيغة PDF. لكل ملف المصدر الذي رُوجع منه.</p>
            @if (isEnglish()) { <p class="muted page-note">Each file is the Arabic text of the law as published, and the Arabic text is the authoritative version. The English titles and references above are a translation for the reader; where they differ, the Arabic original governs.</p> }
            <div class="laws-grid">
              @for (x of lawCards; track x.id) {
                <article class="law-card" [id]="'law-' + x.id">
                  <span class="law-kind">{{x.instrument}}</span>
                  <h3>{{x.title}}</h3>
                  <p class="law-ref">{{x.reference}}</p>
                  @if (lawFileUrl(x); as fileUrl) {
                    <a class="btn law-download" [href]="fileUrl" target="_blank" rel="noopener" download appT>تحميل الملف (PDF)</a>
                  } @else {
                    <span class="pending-badge" appT>قيد التحديث</span>
                  }
                  @if (x.sourceUrl) {
                    <a class="law-source" [href]="x.sourceUrl" target="_blank" rel="noopener noreferrer" appT>المصدر ↗</a>
                  }
                </article>
              }
            </div>
          }
          @case ('faq') {
            <input class="search" [attr.placeholder]="t('ابحث في الأسئلة الشائعة...')" [(ngModel)]="searchText">
            <div class="list">@for (x of filteredFaqs; track $index) { <div class="faq-item"><button class="faq-q" (click)="x.open = !x.open" [attr.aria-expanded]="!!x.open">{{x.titleAr}}</button>@if (x.open) { <div class="faq-a">{{x.descriptionAr}}</div> }</div> }</div>
          }
          @case ('services') {
            <p class="muted page-note" appT>اختر الخدمة لعرض وصفها ومستنداتها ومقابلها المالي.</p>
            <h2 class="subheading" appT>خدمات نقل الركاب</h2>
            <div class="service-index-grid">
              @for (s of passengerDetails; track s.title; let i = $index) {
                <a class="service-index-card" [routerLink]="langLinkArr(['/passengers'])" [fragment]="'s' + i">
                  <span class="si-icon">🚌</span>
                  <span class="si-text"><b>{{s.title}}</b><small>{{s.summary}}</small></span>
                  <span class="si-go">←</span>
                </a>
              }
            </div>
            <h2 class="subheading" appT>خدمات نقل البضائع</h2>
            <div class="service-index-grid">
              @for (s of cargoDetails; track s.title; let i = $index) {
                <a class="service-index-card" [routerLink]="langLinkArr(['/cargo'])" [fragment]="'s' + i">
                  <span class="si-icon">🚛</span>
                  <span class="si-text"><b>{{s.title}}</b><small>{{s.summary}}</small></span>
                  <span class="si-go">←</span>
                </a>
              }
            </div>
          }
          @case ('passengers') {
            <p class="muted page-note">{{t('الوصف والاشتراطات مأخوذة من اللائحة التنفيذية لقانون الجهاز (قرار وزير النقل رقم 90 لسنة 2021).')}} {{feeSourceText}}</p>
            <nav class="service-quicknav" [attr.aria-label]="t('خدمات نقل الركاب')">
              <a class="quicknav-back" [routerLink]="langLink('/services')" appT>كل الخدمات</a>
              @for (s of passengerDetails; track s.title; let i = $index) {
                <button type="button" (click)="scrollToService(i)">{{s.title}}</button>
              }
            </nav>
            <div class="service-detail-grid">
              @for (s of passengerDetails; track s.title; let i = $index) {
                <article class="service-detail" [id]="'s' + i">
                  <h3>{{s.title}}</h3>
                  <p class="service-summary">{{s.summary}}</p>
                  @if (s.requirements?.length) {
                    <h4 appT>المستندات والاشتراطات</h4>
                    <ul class="req-list">@for (r of s.requirements; track $index) { <li>{{r}}</li> }</ul>
                  }
                  <h4 appT>المقابل المالي</h4>
                  @if (s.feePending) {
                    <p class="pending-line"><b appT>قيد التحديث</b> — {{s.feeNote}}</p>
                  } @else {
                    <ul class="fee-list">@for (f of s.fees; track $index) { <li><span>{{f.label}}</span><b>{{f.amount}}</b></li> }</ul>
                    @if (s.feeNote) { <p class="fee-note">{{s.feeNote}}</p> }
                  }
                  <p class="service-basis">{{t('الأساس')}}: {{s.basis}}</p>
                </article>
              }
            </div>
            <a class="btn news-back" [routerLink]="langLink('/services')" appT>العودة إلى كل الخدمات</a>
          }
          @case ('cargo') {
            <p class="muted page-note">{{t('الوصف والاشتراطات مأخوذة من اللائحة التنفيذية لقانون الجهاز (قرار وزير النقل رقم 90 لسنة 2021).')}} {{feeSourceText}}</p>
            <nav class="service-quicknav" [attr.aria-label]="t('خدمات نقل البضائع')">
              <a class="quicknav-back" [routerLink]="langLink('/services')" appT>كل الخدمات</a>
              @for (s of cargoDetails; track s.title; let i = $index) {
                <button type="button" (click)="scrollToService(i)">{{s.title}}</button>
              }
            </nav>
            <div class="service-detail-grid">
              @for (s of cargoDetails; track s.title; let i = $index) {
                <article class="service-detail" [id]="'s' + i">
                  <h3>{{s.title}}</h3>
                  <p class="service-summary">{{s.summary}}</p>
                  @if (s.requirements?.length) {
                    <h4 appT>المستندات والاشتراطات</h4>
                    <ul class="req-list">@for (r of s.requirements; track $index) { <li>{{r}}</li> }</ul>
                  }
                  <h4 appT>المقابل المالي</h4>
                  @if (s.feePending) {
                    <p class="pending-line"><b appT>قيد التحديث</b> — {{s.feeNote}}</p>
                  } @else {
                    <ul class="fee-list">@for (f of s.fees; track $index) { <li><span>{{f.label}}</span><b>{{f.amount}}</b></li> }</ul>
                    @if (s.feeNote) { <p class="fee-note">{{s.feeNote}}</p> }
                  }
                  <p class="service-basis">{{t('الأساس')}}: {{s.basis}}</p>
                </article>
              }
            </div>
            <a class="btn news-back" [routerLink]="langLink('/services')" appT>العودة إلى كل الخدمات</a>
          }
          @case ('news') {
            <div class="news-filters">
              <input class="search" type="search" [attr.placeholder]="t('ابحث في الأخبار...')" [(ngModel)]="searchText" (ngModelChange)="resetNewsPage()">
            </div>
            <div class="news-cards uniform-news-grid">
              @for (x of paginatedNews; track x.id ?? $index) {
                <ng-container *ngTemplateOutlet="newsCard; context: {$implicit: x}"></ng-container>
              } @empty {
                <p class="news-empty" appT>لا توجد أخبار تطابق البحث المحدد.</p>
              }
            </div>
            @if (filteredNews.length > 0) {
              <div class="news-results" aria-live="polite">{{t('عرض')}} {{newsPageStart}}–{{newsPageEnd}} {{t('من')}} {{filteredNews.length}} {{t('خبر')}}</div>
            }
            @if (newsPageCount > 1) {
              <nav class="news-pagination" [attr.aria-label]="t('صفحات الأخبار')">
                <button type="button" [disabled]="currentNewsPage === 1" (click)="goToNewsPage(currentNewsPage - 1)" appT>السابق</button>
                @for (pageNumber of newsPages; track pageNumber) {
                  <button type="button" [class.active]="pageNumber === currentNewsPage" [attr.aria-current]="pageNumber === currentNewsPage ? 'page' : null" (click)="goToNewsPage(pageNumber)">{{pageNumber}}</button>
                }
                <button type="button" [disabled]="currentNewsPage === newsPageCount" (click)="goToNewsPage(currentNewsPage + 1)" appT>التالي</button>
              </nav>
            }
          }
          @case ('achievements') {
            <div class="news-filters">
              <input class="search" type="search" [attr.placeholder]="t('ابحث في المشروعات والإنجازات...')" [(ngModel)]="achievementSearchText">
            </div>
            <div class="news-cards">
              @for (x of filteredAchievementItems; track x.kind + '-' + (x.id ?? $index)) {
                <article class="news-card">
                  @if (recordImage(x); as image) {
                    <div class="news-media"><img [src]="image" [alt]="x.titleAr" (error)="useImageFallback($event)"></div>
                  }
                  <div class="news-card-content">
                    <span class="project-type">{{t(x.kind === 'project' ? 'مشروع' : 'إنجاز')}}</span>
                    <h3>{{x.titleAr}}</h3>
                    <p>{{newsExcerpt(x.descriptionAr)}}</p>
                    <a class="read-more-link stretched" [routerLink]="langLinkArr(['/achievements', x.kind, x.id])" appT>قراءة المزيد ←</a>
                  </div>
                </article>
              } @empty {
                <p class="news-empty" appT>لا توجد مشروعات أو إنجازات تطابق البحث.</p>
              }
            </div>
          }
          @case ('events') {
            <div class="news-cards">
              @for (x of events; track x.id) {
                <article class="news-card">
                  @if (recordImage(x); as image) { <div class="news-media"><img [src]="image" [alt]="x.titleAr" (error)="useImageFallback($event)"></div> }
                  <div class="news-card-content">
                    <h3>{{cleanText(x.titleAr)}}</h3>
                    <p>{{newsExcerpt(x.descriptionAr)}}</p>
                    <a class="read-more-link stretched" [routerLink]="langLinkArr(['/events', x.id])" appT>التفاصيل ←</a>
                  </div>
                </article>
              } @empty {
                <p class="news-empty" appT>لا توجد فعاليات منشورة حالياً.</p>
              }
            </div>
          }
          @case ('library') {
            <p class="muted page-note" appT>إصدارات ومطبوعات الجهاز المتاحة إلكترونيًا.</p>
            <div class="laws-grid">
              @for (b of ebooks; track $index) {
                <article class="law-card">
                  <span class="law-kind" appT>كتاب إلكتروني</span>
                  <h3>{{b.title}}</h3>
                  @if (b.author) { <p class="law-ref">{{b.author}}</p> }
                  <p class="law-ref">{{b.note}}</p>
                  @if (b.link) {
                    <a class="btn law-download" [href]="b.link" target="_blank" rel="noopener noreferrer" appT>فتح الكتاب (نسخة مصورة)</a>
                    @if (b.source) { <a class="law-source" [href]="b.link" target="_blank" rel="noopener noreferrer">{{t('المصدر')}}: {{b.source}} ↗</a> }
                  } @else {
                    <span class="pending-badge" appT>لا يوجد رابط تحميل</span>
                  }
                </article>
              } @empty {
                <p class="news-empty" appT>لا توجد إصدارات منشورة.</p>
              }
            </div>
          }
          @case ('gallery') {
            <p class="muted page-note" appT>صور من الأنشطة الرسمية المتعلقة بالجهاز، وبيان مصدر كل صورة أسفلها.</p>
            <div class="gallery-grid">
              @for (g of galleryItems; track g.src) {
                <figure class="gallery-item">
                  <div class="gallery-media"><img [src]="g.src" [alt]="g.caption" loading="lazy" (error)="useImageFallback($event)"></div>
                  <figcaption>
                    <p class="gallery-caption">{{g.caption}}</p>
                    @if (g.sourceUrl) { <a class="gallery-source" [href]="g.sourceUrl" target="_blank" rel="noopener noreferrer">{{t('المصدر')}}: {{g.sourceLabel}} ↗</a> }
                  </figcaption>
                </figure>
              } @empty {
                <p class="news-empty" appT>لا توجد صور منشورة حالياً.</p>
              }
            </div>
          }
          @case ('tenders') { <h2 appT>المناقصات النشطة</h2><div class="list">@for (x of activeTenders; track $index) { <article class="list-item"><h3>{{x.titleAr}}</h3><p>{{x.descriptionAr}}</p></article> } @empty { <p class="muted" appT>لا توجد مناقصات نشطة في الاستجابة المسجلة.</p> }</div><h2 class="subheading" appT>المناقصات المنتهية</h2><div class="list">@for (x of finishedTenders; track $index) { <article class="list-item"><h3>{{x.titleAr}}</h3><p>{{x.descriptionAr}}</p></article> }</div> }
          @case ('structure') { <div class="list">@for (x of boardItems; track $index) { <article class="list-item"><h3>{{x.titleAr || x.nameAr || t('بيان مجلس الإدارة')}}</h3><p>{{x.descriptionAr}}</p></article> } @empty { <p class="muted" appT>لم تتضمن الاستجابة المسجلة تفاصيل قابلة للعرض عن الهيكل التنظيمي.</p> } @for (x of boardMembers; track $index) { <article class="list-item"><h3>{{x.titleAr || x.nameAr || t('عضو مجلس الإدارة')}}</h3><p>{{x.descriptionAr}}</p></article> }</div> }
          @case ('contact') { <div class="split"><div class="contact-box"><div class="contact-line"><b appT>العنوان</b><div>{{contact.address || t('غير متاح')}}</div></div><div class="contact-line"><b appT>البريد الإلكتروني</b><div><a [href]="'mailto:' + contact.email">{{contact.email || t('غير متاح')}}</a></div></div><div class="contact-line"><b appT>الهاتف</b><div><a [href]="'tel:' + contact.phone">{{contact.phone || t('غير متاح')}}</a></div></div></div><div><h2 appT>تواصل مع الجهاز</h2><p class="muted">{{t('لإرسال مقترح أو شكوى يمكنك استخدام')}} <a [routerLink]="langLink('/suggestions')">{{t('صفحة المقترحات والشكاوى')}}</a>.</p></div></div> }
          @case ('suggestions') {
            <div class="suggest-grid">
              <div class="suggest-form">
                <h2 appT>إرسال مقترح أو شكوى</h2>
                <p class="muted small" appT>اكتب بياناتك ورسالتك، ثم اضغط زر الإرسال لفتح برنامج البريد على جهازك وإرسال الرسالة إلى البريد الرسمي للجهاز. لا يُرسل النموذج أي بيانات إلى خادم.</p>
                <label class="field"><span appT>نوع الرسالة</span>
                  <select [(ngModel)]="suggestionKind"><option [value]="t('مقترح')" appT>مقترح</option><option [value]="t('شكوى')" appT>شكوى</option><option [value]="t('استفسار')" appT>استفسار</option></select>
                </label>
                <label class="field"><span appT>الاسم</span><input type="text" [(ngModel)]="suggestionName" [attr.placeholder]="t('الاسم بالكامل')"></label>
                <label class="field"><span appT>البريد الإلكتروني أو رقم الهاتف</span><input type="text" [(ngModel)]="suggestionContact" [attr.placeholder]="t('للتواصل بشأن الرسالة')"></label>
                <label class="field"><span appT>الموضوع</span><input type="text" [(ngModel)]="suggestionSubject" [attr.placeholder]="t('موضوع الرسالة')"></label>
                <label class="field"><span appT>نص الرسالة</span><textarea rows="7" [(ngModel)]="suggestionBody" [attr.placeholder]="t('اكتب تفاصيل المقترح أو الشكوى')"></textarea></label>
                <a class="btn" [href]="suggestionMailto()" appT>إرسال بالبريد</a>
              </div>
              <aside class="suggest-side">
                <h3 appT>قنوات رسمية</h3>
                <p><b appT>البريد الإلكتروني:</b><br><a [href]="'mailto:' + suggestions.email">{{suggestions.email}}</a></p>
                <p><b appT>الهاتف:</b><br><a [href]="'tel:' + suggestions.phone">{{suggestions.phone}}</a></p>
                <p><b appT>العنوان:</b><br>{{suggestions.address}}</p>
                <div class="portal-box">
                  <h4>{{suggestions.portalName}}</h4>
                  <p class="muted small">{{suggestions.portalNote}}</p>
                  <a class="btn portal-btn" [href]="suggestions.portalUrl" target="_blank" rel="noopener noreferrer" appT>تقديم شكوى عبر المنظومة الحكومية ↗</a>
                </div>
              </aside>
            </div>
          }
        }
      </main>
    }
    <ng-template #accountSetupPoster let-url>
      <a class="news-video-poster" [href]="url" target="_blank" rel="noopener noreferrer" [attr.aria-label]="t('شاهد فيديو طريقة عمل حساب على المنصة على Google Drive (يفتح في نافذة جديدة)')">
        <img src="/images/news/account-setup-video.jpg" alt="" width="800" height="450">
        <span class="news-video-play" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" focusable="false"><path d="M8 5v14l11-7z"/></svg>
          {{t('شاهد الفيديو')}} ↗
        </span>
      </a>
    </ng-template>
    <ng-template #newsCard let-item>
      <article class="news-card uniform-news-card">
        <ng-container *ngTemplateOutlet="newsMedia; context: {$implicit: item}"></ng-container>
        <div class="news-card-content">
          <div class="news-card-date">
            @if (item.dateLabel) { <span class="news-date">{{item.dateLabel}}</span> }
          </div>
          <h3 [title]="item.titleAr">{{item.titleAr}}</h3>
          <p>{{newsExcerpt(item.descriptionAr)}}</p>
          <a class="read-more-link stretched" [routerLink]="langLinkArr(['/news', item.id])" appT>قراءة المزيد ←</a>
        </div>
      </article>
    </ng-template>
    <ng-template #newsMedia let-item>
      @if (accountSetupVideo(item); as videoUrl) {
        <div class="news-media"><ng-container *ngTemplateOutlet="accountSetupPoster; context: {$implicit: videoUrl}"></ng-container></div>
      } @else if (newsVideoEmbedUrl(item); as videoUrl) {
        <div class="news-media">
          <iframe [src]="trustedVideoUrl(videoUrl)" [title]="item.titleAr" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>
          @if (newsVideoOriginalUrl(item); as originalUrl) { <a class="news-video-link media-external-link" [href]="originalUrl" target="_blank" rel="noopener noreferrer" appT>فتح الفيديو ↗</a> }
        </div>
      } @else if (directVideoUrl(item); as videoUrl) {
        <div class="news-media"><video controls [src]="videoUrl" appT>المتصفح لا يدعم تشغيل الفيديو.</video></div>
      } @else if (newsImage(item); as image) {
        <div class="news-media"><img [src]="image" [alt]="item.titleAr" [attr.data-icon]="newsIcon(item)" (error)="useImageFallback($event)"></div>
      } @else {
        <div class="news-media news-media-empty"><img class="news-icon" [src]="'/images/news-icons/' + (newsIcon(item) || 'document') + '.svg'" alt=""></div>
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
  contentData: AnyRecord = {};
  readonly t = t;
  readonly isEnglish = isEnglish;
  readonly langLink = langLink;
  /** Array-style router commands, with the first segment carrying the current language. */
  langLinkArr(commands: readonly unknown[]): unknown[] {
    if (!commands.length) return [...commands];
    return [langLink(String(commands[0])), ...commands.slice(1)];
  }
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
    events:['الفعاليات','فعاليات وأنشطة الجهاز'],
    gallery:['معرض الصور','صور من أنشطة الجهاز والفعاليات الرسمية'],
    'event-detail':['تفاصيل الفعالية','فعاليات وأنشطة الجهاز'],
    library:['المكتبة','إصدارات ومطبوعات الجهاز'],
    tenders:['المناقصات','المناقصات النشطة والمنتهية حسب البيانات المتاحة'],
    achievements:['الإنجازات والمشروعات','الإنجازات والمشروعات المسجلة'],
    'achievement-detail':['تفاصيل الإنجاز أو المشروع','تفاصيل الإنجاز أو المشروع'],
    contact:['تواصل معنا','بيانات الاتصال المنشورة'],
    suggestions:['المقترحات والشكاوى','إرسال مقترح أو شكوى إلى الجهاز']
  };
  private readonly router = inject(Router);
  private readonly synth: SpeechSynthesis | null = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;
  private speechChunks: string[] = [];
  private speechIndex = 0;
  private speechToken = 0;
  private speechVoice: SpeechSynthesisVoice | null = null;
  private voiceTimer: any = null;
  private copyTimer: any = null;
  speechSupported = false;
  speechState: 'idle' | 'playing' | 'paused' = 'idle';
  copiedLink = false;
  constructor() {}
  ngOnInit(): void {
    this.initSpeech();
    this.router.events.subscribe(event => { if (event instanceof NavigationStart) this.stopListen(); });
    this.page = this.route.snapshot.data['page'] ?? 'home';
    this.applyTabTitle();
    this.http.get<AnyRecord>(isEnglish() ? '/data/content.en.json' : '/data/content.json').subscribe({
      next: c => { this.contentData = c ?? {}; },
      error: () => { this.contentData = {}; }
    });
    this.http.get<AnyRecord>(isEnglish() ? '/data/site-data.en.json' : '/data/site-data.json').subscribe({
      next: d => {
        this.data = d;
        this.faqItems = this.arr('/api/FAQ/GetAllFAQ').map(x => ({ ...x, open: false }));
        this.loading = false;
        this.applyTabTitle();
        if (this.page === 'home') this.startNewsSlider();
        const fragment = this.route.snapshot.fragment;
        if (fragment) setTimeout(() => document.getElementById(fragment)?.scrollIntoView({behavior:'smooth'}), 100);
      },
      error: () => { this.error = true; this.loading = false; }
    });
  }
  ngOnDestroy(): void {
    if (this.newsTimer) clearInterval(this.newsTimer);
    if (this.voiceTimer) clearTimeout(this.voiceTimer);
    if (this.copyTimer) clearTimeout(this.copyTimer);
    this.stopListen();
  }
  // ---- Share the article ----
  /** The article's own absolute address, in the language being read. */
  articleUrl(item: AnyRecord): string {
    const origin = typeof location !== 'undefined' ? location.origin : '';
    return origin + langLink('/news/' + encodeURIComponent(String(item?.['id'] ?? '')));
  }
  shareHref(network: 'facebook' | 'x' | 'whatsapp' | 'telegram' | 'linkedin', item: AnyRecord): string {
    const url = encodeURIComponent(this.articleUrl(item));
    const title = encodeURIComponent(this.cleanText(item?.['titleAr'] ?? ''));
    switch (network) {
      case 'facebook': return 'https://www.facebook.com/sharer/sharer.php?u=' + url;
      case 'x': return 'https://twitter.com/intent/tweet?url=' + url + '&text=' + title;
      case 'whatsapp': return 'https://wa.me/?text=' + encodeURIComponent(this.articleUrl(item) + ' ' + this.cleanText(item?.['titleAr'] ?? ''));
      case 'telegram': return 'https://t.me/share/url?url=' + url + '&text=' + title;
      case 'linkedin': return 'https://www.linkedin.com/sharing/share-offsite/?url=' + url;
      default: return this.articleUrl(item);
    }
  }
  get nativeShareAvailable(): boolean {
    return typeof navigator !== 'undefined' && typeof (navigator as any).share === 'function';
  }
  nativeShare(item: AnyRecord): void {
    const data = { title: this.cleanText(item?.['titleAr'] ?? ''), text: this.cleanText(item?.['titleAr'] ?? ''), url: this.articleUrl(item) };
    (navigator as any).share(data).catch(() => { /* the visitor closed the sheet */ });
  }
  copyArticleLink(item: AnyRecord): void {
    const url = this.articleUrl(item);
    const done = () => {
      this.copiedLink = true;
      if (this.copyTimer) clearTimeout(this.copyTimer);
      this.copyTimer = setTimeout(() => { this.copiedLink = false; }, 2500);
    };
    const fallback = () => {
      const area = document.createElement('textarea');
      area.value = url;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      try { document.execCommand('copy'); done(); } catch { /* nothing copied */ }
      document.body.removeChild(area);
    };
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(url).then(done, fallback);
    else fallback();
  }

  // ---- Listen to the article, with the browser's own speech synthesis ----
  private initSpeech(): void {
    if (!this.synth) { this.speechSupported = false; return; }
    const check = () => {
      const lang = isEnglish() ? 'en' : 'ar';
      const voices = this.synth ? this.synth.getVoices() || [] : [];
      this.speechVoice = voices.find(v => (v.lang || '').toLowerCase().replace('_', '-').startsWith(lang)) ?? null;
      // An empty list means the browser has not loaded its voices yet: keep the button and let the
      // browser pick, then hide it if speaking turns out to be impossible.
      this.speechSupported = !!this.speechVoice || voices.length === 0;
    };
    check();
    if (typeof this.synth.addEventListener === 'function') this.synth.addEventListener('voiceschanged', check);
    else (this.synth as any).onvoiceschanged = check;
    this.voiceTimer = setTimeout(check, 1500);
  }
  get listenLabel(): string {
    if (this.speechState === 'playing') return t('إيقاف مؤقت');
    if (this.speechState === 'paused') return t('متابعة القراءة');
    return t('استمع للخبر');
  }
  /** The published text only: the title and the article body, never the labels or the share row. */
  articleSpeechText(item: AnyRecord): string {
    const title = this.cleanText(item?.['titleAr'] ?? '');
    const body = this.formatBody(item?.['descriptionAr'] || item?.['titleAr']).map(block => block.text).join('. ');
    return [title, body].filter(Boolean).join('. ');
  }
  toggleListen(item: AnyRecord): void {
    if (!this.synth) return;
    if (this.speechState === 'playing') { this.synth.pause(); this.speechState = 'paused'; return; }
    if (this.speechState === 'paused') { this.synth.resume(); this.speechState = 'playing'; return; }
    const text = this.articleSpeechText(item);
    if (!text) return;
    this.speechChunks = this.splitForSpeech(text);
    this.speechIndex = 0;
    this.speechToken++;
    this.speechState = 'playing';
    this.speakNext(this.speechToken);
  }
  stopListen(): void {
    this.speechToken++;
    this.speechChunks = [];
    this.speechIndex = 0;
    this.speechState = 'idle';
    try { this.synth?.cancel(); } catch { /* nothing to cancel */ }
  }
  /** Long texts are spoken sentence by sentence: browsers cut off a single very long utterance. */
  private splitForSpeech(text: string): string[] {
    const parts = text.split(/(?<=[.!?؟।])\s+/).map(part => part.trim()).filter(Boolean);
    const chunks: string[] = [];
    let current = '';
    for (const part of parts) {
      if (current && (current.length + part.length) > 220) { chunks.push(current); current = part; }
      else current = current ? current + ' ' + part : part;
    }
    if (current) chunks.push(current);
    return chunks;
  }
  private speakNext(token: number): void {
    if (!this.synth || token !== this.speechToken) return;
    const chunk = this.speechChunks[this.speechIndex];
    if (!chunk) { this.speechState = 'idle'; return; }
    const utterance = new SpeechSynthesisUtterance(chunk);
    if (this.speechVoice) { utterance.voice = this.speechVoice; utterance.lang = this.speechVoice.lang; }
    else utterance.lang = isEnglish() ? 'en-US' : 'ar-EG';
    utterance.rate = 1;
    utterance.pitch = 1;
    utterance.onend = () => {
      if (token !== this.speechToken) return;
      this.speechIndex++;
      if (this.speechIndex < this.speechChunks.length) this.speakNext(token);
      else this.speechState = 'idle';
    };
    utterance.onerror = (event: SpeechSynthesisErrorEvent) => {
      if (token !== this.speechToken) return;
      // The device cannot read this language: hide the button instead of leaving a dead one.
      if (event?.error === 'language-unavailable' || event?.error === 'voice-unavailable' || event?.error === 'synthesis-failed') {
        this.speechSupported = false;
      }
      this.speechState = 'idle';
    };
    this.synth.speak(utterance);
  }

  startNewsSlider(): void {
    if (this.newsTimer) clearInterval(this.newsTimer);
    this.newsTimer = setInterval(() => this.nextNews(), 5500);
  }
  setNewsSlide(index: number): void {
    this.activeNewsIndex = index;
  }
  nextNews(): void {
    if (!this.sliderNews.length) return;
    this.activeNewsIndex = (this.activeNewsIndex + 1) % this.sliderNews.length;
  }
  manualNext(): void {
    this.nextNews();
    this.startNewsSlider();
  }
  manualPrevious(): void {
    this.previousNews();
    this.startNewsSlider();
  }
  private sliderTouch: { x: number; y: number; dx: number; dy: number; axis: 'h' | 'v' | null } | null = null;
  onSliderTouchStart(event: TouchEvent): void {
    const touch = event.touches[0];
    if (!touch) return;
    this.sliderTouch = { x: touch.clientX, y: touch.clientY, dx: 0, dy: 0, axis: null };
  }
  onSliderTouchMove(event: TouchEvent): void {
    const state = this.sliderTouch;
    const touch = event.touches[0];
    if (!state || !touch) return;
    state.dx = touch.clientX - state.x;
    state.dy = touch.clientY - state.y;
    if (!state.axis && (Math.abs(state.dx) > 8 || Math.abs(state.dy) > 8)) {
      state.axis = Math.abs(state.dx) > Math.abs(state.dy) ? 'h' : 'v';
    }
    // A sideways drag belongs to the slider; a vertical one keeps scrolling the page.
    if (state.axis === 'h' && event.cancelable) event.preventDefault();
  }
  onSliderTouchEnd(): void {
    const state = this.sliderTouch;
    this.sliderTouch = null;
    if (!state || state.axis !== 'h') return;
    const width = document.querySelector('.app-news-slider')?.getBoundingClientRect().width ?? 320;
    const threshold = Math.min(120, Math.max(40, width * 0.15));
    if (Math.abs(state.dx) < threshold) return;
    // Right-to-left layout: dragging towards the right brings the previous slide back.
    if (state.dx > 0) this.manualPrevious();
    else this.manualNext();
  }
  @HostListener('window:keydown', ['$event'])
  onSliderKeydown(event: KeyboardEvent): void {
    if (this.page !== 'home') return;
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    const target = event.target as HTMLElement | null;
    if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
    const slider = document.querySelector('.app-news-slider');
    if (!slider) return;
    const rect = slider.getBoundingClientRect();
    const viewport = window.innerHeight || document.documentElement.clientHeight;
    if (rect.bottom <= 0 || rect.top >= viewport) return;
    event.preventDefault();
    if (event.key === 'ArrowLeft') this.manualNext();
    else this.manualPrevious();
  }
  previousNews(): void {
    if (!this.sliderNews.length) return;
    this.activeNewsIndex = (this.activeNewsIndex - 1 + this.sliderNews.length) % this.sliderNews.length;
  }
  newsSlideBackground(item: AnyRecord): string {
    const gradient = 'linear-gradient(90deg, rgba(22,40,21,.92) 0%, rgba(70,137,66,.78) 58%, rgba(33,55,31,.18) 100%)';
    const image = this.newsImage(item);
    return image ? `${gradient}, url("${image}")` : gradient;
  }
  get selectedNews(): AnyRecord | undefined {
    const raw = this.route.snapshot.paramMap.get('id') ?? '';
    const id = Number(raw);
    return this.news.find(item => String(item['id']) === raw || Number(item['id']) === id);
  }
  get selectedAchievementKind(): string {
    return this.route.snapshot.paramMap.get('type') ?? '';
  }
  get selectedAchievement(): AnyRecord | undefined {    const records = this.selectedAchievementKind === 'project'
      ? this.projects
      : this.selectedAchievementKind === 'achievement'
        ? this.achievements
        : [];
    const id = Number(this.route.snapshot.paramMap.get('id'));
    return records.find(item => Number(item['id']) === id);
  }
  get selectedEvent(): AnyRecord | undefined {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    return this.events.find(item => Number(item['id']) === id);
  }
  scrollToService(index: number): void {
    const target = document.getElementById('s' + index);
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  accountSetupVideo(item: AnyRecord): string | null {
    // This Drive video does not reliably render in an embedded viewer.
    return String(item['id']) === '1114' ? this.newsVideoOriginalUrl(item) : null;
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
    return typeof image === 'string' && image.trim() ? this.resolveImagePath(image) : null;
  }
  recordImage(item: AnyRecord): string | null {
    const images = Array.isArray(item['getImage']) ? item['getImage'] :
      Array.isArray(item['getImages']) ? item['getImages'] : [];
    const image = item['image'] || images.find((entry: AnyRecord) => entry['image'])?.['image'];
    return typeof image === 'string' && image.trim() ? this.resolveImagePath(image) : null;
  }
  /** Only files that ship inside public/images/ belong in this map. Anything else returns null
   *  so the template shows its placeholder instead of requesting the dead ltra.gov.eg:442 host. */
  private readonly localImages: Record<string, string> = {
    'clzd22w4.5qq285.jpg': '/images/news-1.jpg',
    'tyzuu2kr.5tn195.jpg': '/images/news-2.jpg'
  };
  private resolveImagePath(image: string): string | null {
    if (/^https:\/\//i.test(image)) return image;
    if (image.startsWith('/images/')) return image;
    const fileName = (image.replace(/\\/g, '/').split('/').pop() ?? '').trim();
    return this.localImages[fileName] ?? null;
  }
  useImageFallback(event: Event): void {
    const image = event.target;
    if (!(image instanceof HTMLImageElement) || image.dataset['fallback']) return;
    image.dataset['fallback'] = 'true';
    const icon = image.dataset['icon'];
    if (icon) {
      image.src = '/images/news-icons/' + icon + '.svg';
      image.classList.add('icon-fallback');
      return;
    }
    image.src = '/images/hero-placeholder.svg';
  }
  /** Icon shown when a news item has no image and no video. Chosen per item by subject. */
  private readonly newsIconById: Record<string, string> = {
    // mic is reserved for announcements (بيان اعلامي); truck stays available for cargo items.
    '1115': 'mic',
    '1114': 'platform',
    '1113': 'bus',
    '1109': 'ev'
  };
  newsIcon(item: AnyRecord): string | null {
    const own = item['icon'];
    if (typeof own === 'string' && own.trim()) return own.trim();
    const mapped = this.newsIconById[String(item['id'] ?? '')];
    return mapped ?? null;
  }
  get title(): string { return t(this.titles[this.page]?.[0] ?? ''); }
  /** The browser tab: the Authority name in the displayed language, then the page's own name. */
  private applyTabTitle(): void {
    if (typeof document === 'undefined') return;
    const authority = t('جهاز تنظيم النقل البري الداخلي والدولي');
    const record = this.page === 'news-detail' ? this.selectedNews
      : this.page === 'event-detail' ? this.selectedEvent
      : this.page === 'achievement-detail' ? this.selectedAchievement
      : undefined;
    const own = String(record?.['titleAr'] ?? '').trim() || this.title;
    document.title = own && own !== authority ? `${own} — ${authority}` : authority;
  }
  get description(): string { return t(this.titles[this.page]?.[1] ?? ''); }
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
  faqItems: AnyRecord[] = [];
  get faqs(): AnyRecord[] { return this.faqItems; }
  get filteredFaqs(): AnyRecord[] {
    const search = this.searchText.trim();
    return this.faqItems.filter(x =>
      `${x['titleAr'] ?? ''} ${x['descriptionAr'] ?? ''}`.includes(search)
    );
  }
  get contentNews(): AnyRecord[] { return Array.isArray(this.contentData['news']) ? this.contentData['news'] : []; }
  get news(): AnyRecord[] { return [...this.contentNews, ...this.arr('/api/News/GetAll/1').map(x => this.cleanNewsItem(x))]; }
/** Home page slider and cards: the site-managed news entries first, then the newest exported news. */
get sliderNews(): AnyRecord[] {
  const top = this.arr('/api/News/GetTopLTRANews').map(x => this.cleanNewsItem(x));
  const base = top.length ? top : this.arr('/api/News/GetAll/1').map(x => this.cleanNewsItem(x));
  const seen = new Set(this.contentNews.map(c => String(c['id'])));
  const rest = base.filter(x => !seen.has(String(x['id'])));
  return [...this.contentNews, ...rest];
}
get homeNews(): AnyRecord[] {
  return this.sliderNews.slice(0, 6);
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
  rulesFileUrl(item: AnyRecord): string | null {
    const raw = item?.['rulesFile'];
    if (typeof raw !== 'string' || !raw.trim() || raw.trim().toLowerCase() === 'none') return null;
    const fileName = (raw.replace(/\\/g, '/').split('/').pop() ?? '').trim();
    return fileName ? `/files/${encodeURIComponent(fileName)}` : null;
  }
  private bodyCache = new Map<string, { text: string; bullet: boolean }[]>();
  formatBody(value: unknown): { text: string; bullet: boolean }[] {
    if (typeof value !== 'string' || !value.trim()) return [];
    const cached = this.bodyCache.get(value);
    if (cached) return cached;
    const blocks: { text: string; bullet: boolean }[] = [];
    const normalized = value
      .replace(/\r\n?/g, '\n')
      .replace(/[=\u2013\u2014_-]{3,}/g, '\n')
      .replace(/[ \t]+/g, ' ')
      .replace(/ ?\* ?/g, '\n* ')
      .replace(/\n{2,}/g, '\n');
    for (const raw of normalized.split('\n')) {
      const line = raw.trim();
      if (!line) continue;
      const bullet = /^[-*\u2022]\s+/.test(line);
      blocks.push({ text: bullet ? line.replace(/^[-*\u2022]\s+/, '') : line, bullet });
    }
    this.bodyCache.set(value, blocks);
    return blocks;
  }
  newsExcerpt(value: unknown): string {
    const text = this.cleanText(value);
    return text.length > 180 ? `${text.slice(0, 180)}…` : text;
  }
  cleanText(value: unknown): string {
    if (typeof value !== 'string') return '';
    return value.replace(/={3,}/g, ' ').replace(/[\u2013\u2014_-]{3,}/g, ' ').replace(/\s+/g, ' ').trim();
  }
  private cleanedNews = new Map<number, AnyRecord>();
  private cleanNewsItem(item: AnyRecord): AnyRecord {
    const id = Number(item['id'] ?? 0);
    const cached = this.cleanedNews.get(id);
    if (cached) return cached;
    const cleaned = { ...item, titleAr: this.cleanText(item['titleAr']) };
    this.cleanedNews.set(id, cleaned);
    return cleaned;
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

  /* محتوى محرَّر من public/data/content.json — كل نص فيه موسوم بمصدره */
  get lawCards(): AnyRecord[] { return Array.isArray(this.contentData['laws']) ? this.contentData['laws'] : []; }
  get passengerDetails(): AnyRecord[] { return Array.isArray(this.contentData['passengers']) ? this.contentData['passengers'] : []; }
  get cargoDetails(): AnyRecord[] { return Array.isArray(this.contentData['cargo']) ? this.contentData['cargo'] : []; }
  get galleryItems(): AnyRecord[] { return Array.isArray(this.contentData['gallery']) ? this.contentData['gallery'] : []; }
  get ebooks(): AnyRecord[] { return Array.isArray(this.contentData['ebooks']) ? this.contentData['ebooks'] : []; }
  get statItems(): AnyRecord[] { return Array.isArray(this.contentData['stats']) ? this.contentData['stats'] : []; }
  get statsNoteText(): string { return typeof this.contentData['statsNote'] === 'string' ? this.contentData['statsNote'] : ''; }
  get feeSourceText(): string { return typeof this.contentData['feeSource'] === 'string' ? this.contentData['feeSource'] : ''; }
  get suggestions(): AnyRecord { return (this.contentData['suggestions'] ?? {}) as AnyRecord; }
  lawFileUrl(item: AnyRecord): string | null {
    if (!item || item['ready'] === false) return null;
    const file = typeof item['file'] === 'string' ? item['file'].trim() : '';
    return file ? `/files/${encodeURIComponent(file)}` : null;
  }
  suggestionKind = t('مقترح');
  suggestionName = '';
  suggestionContact = '';
  suggestionSubject = '';
  suggestionBody = '';
  suggestionMailto(): string {
    const to = typeof this.suggestions['email'] === 'string' ? this.suggestions['email'] : '';
    const kind = t(this.suggestionKind);
    const subject = `${kind}: ${this.suggestionSubject || t('بدون موضوع')}`;
    const body = [
      `${t('نوع الرسالة')}: ${kind}`,
      `${t('الاسم')}: ${this.suggestionName}`,
      `${t('بيانات التواصل')}: ${this.suggestionContact}`,
      '',
      this.suggestionBody
    ].join('\n');
    return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }
}