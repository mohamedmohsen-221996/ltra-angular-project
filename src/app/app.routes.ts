import { Routes } from '@angular/router';
import { PageComponent } from './page.component';

export const routes: Routes = [
  { path: '', component: PageComponent, data: { page: 'home' } },
  { path: 'about', component: PageComponent, data: { page: 'about' } },
  { path: 'structure', component: PageComponent, data: { page: 'structure' } },
  { path: 'specializations', component: PageComponent, data: { page: 'specializations' } },
  { path: 'laws', component: PageComponent, data: { page: 'laws' } },
  { path: 'services', component: PageComponent, data: { page: 'services' } },
  { path: 'passengers', component: PageComponent, data: { page: 'passengers' } },
  { path: 'cargo', component: PageComponent, data: { page: 'cargo' } },
  { path: 'faq', component: PageComponent, data: { page: 'faq' } },
  { path: 'news/:id', component: PageComponent, data: { page: 'news-detail' } },
  { path: 'news', component: PageComponent, data: { page: 'news' } },
  { path: 'events', component: PageComponent, data: { page: 'events' } },
  { path: 'gallery', component: PageComponent, data: { page: 'gallery' } },
  { path: 'events/:id', component: PageComponent, data: { page: 'event-detail' } },
  { path: 'library', component: PageComponent, data: { page: 'library' } },
  { path: 'tenders', component: PageComponent, data: { page: 'tenders' } },
  { path: 'achievements/:type/:id', component: PageComponent, data: { page: 'achievement-detail' } },
  { path: 'achievements', component: PageComponent, data: { page: 'achievements' } },
  { path: 'contact', component: PageComponent, data: { page: 'contact' } },
  { path: 'suggestions', component: PageComponent, data: { page: 'suggestions' } },
  { path: '**', redirectTo: '' }
];