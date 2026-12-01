import { Routes } from '@angular/router';
import { AboutPage } from './pages/about';
import { CollectionsPage } from './pages/collections';
import { FeedbackPage } from './pages/feedback';
import { HomePage } from './pages/home';
// import { InsightsPage } from './pages/insights';
import { policyRoutes } from './pages/policy';
import { ProductDetailPage } from './pages/product-detail';
import { StoreLocatorPage } from './pages/store-locator';

export const routes: Routes = [
  { path: '', component: HomePage, title: 'Anand Jewels | Live Gold & Silver Rates' },
  { path: 'about', component: AboutPage, title: 'About Us | Anand Jewels' },
  { path: 'collections/:category/:subcategory', component: CollectionsPage, title: 'Jewellery | Anand Jewels' },
  { path: 'collections/:category', component: CollectionsPage, title: 'Jewellery | Anand Jewels' },
  { path: 'collections', component: CollectionsPage, title: 'Our Collection | Anand Jewels' },
  { path: 'collection', redirectTo: 'collections', pathMatch: 'full' },
  { path: 'product/:slug', component: ProductDetailPage, title: 'Product Details | Anand Jewels' },
  { path: 'contact', component: FeedbackPage, title: 'Contact Us | Anand Jewels' },
  { path: 'feedback.html', component: FeedbackPage, title: 'Customer Feedback | Anand Jewels', data: { feedbackOnly: true } },
  { path: 'store-locator', component: StoreLocatorPage, title: 'Showrooms | Anand Jewels' },
  // { path: 'insights', component: InsightsPage, title: 'The Anand Insights | Anand Jewels' },
  // { path: 'insights/:slug', component: InsightsPage, title: 'The Anand Insights | Anand Jewels' },
  {
    path: 'diamond',
    component: CollectionsPage,
    title: 'Diamond Jewellery | Anand Jewels',
    data: {
      category: {
        name: 'Diamond'
      }
    }
  },
  {
    path: 'polki',
    component: CollectionsPage,
    title: 'Polki Jewellery | Anand Jewels',
    data: {
      category: {
        name: 'Polki'
      }
    }
  },
  {
    path: 'gold',
    component: CollectionsPage,
    title: 'Gold Jewellery | Anand Jewels',
    data: {
      category: {
        name: 'Gold'
      }
    }
  },
  ...policyRoutes,
  { path: '**', redirectTo: '' }
];
