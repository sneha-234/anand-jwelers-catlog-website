import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';

interface InsightSection {
  heading: string;
  paragraphs: string[];
}

interface InsightArticle {
  slug: string;
  title: string;
  category: string;
  summary: string;
  image: string;
  imageAlt: string;
  author: string;
  date: string;
  sections: InsightSection[];
}

const INSIGHT_ARTICLES: InsightArticle[] = [
  {
    slug: 'choosing-jewellery-with-confidence',
    title: 'A thoughtful guide to choosing jewellery',
    category: 'Buying Guides',
    summary: 'A few useful questions can make choosing a meaningful piece feel personal, considered and effortless.',
    image: '/assets/links/diamond-naclace.jpg',
    imageAlt: 'Diamond necklace displayed on a deep red background',
    author: 'Anand Jewels Editorial',
    date: '24 November 2026',
    sections: [
      {
        heading: 'Begin with the moment',
        paragraphs: [
          'Think about when the piece will be worn and how it should feel. An everyday favourite may call for a versatile silhouette, while a celebration piece can make a more expressive statement.',
          'If the jewellery is a gift, consider the recipient’s style and the pieces they already reach for.'
        ]
      },
      {
        heading: 'Look closely at the details',
        paragraphs: [
          'Notice the finish, setting and comfort as well as the design. Ask the showroom team to explain the materials, care needs and any product documentation before you decide.',
          'Take time to compare options in person. The right piece is one you feel happy wearing and confident choosing.'
        ]
      }
    ]
  },
  {
    slug: 'caring-for-fine-jewellery',
    title: 'Simple habits for caring for fine jewellery',
    category: 'Care & Craft',
    summary: 'Thoughtful everyday care helps your favourite jewellery stay ready for the moments that matter.',
    image: '/assets/links/3-99-gold-jewllery.jpg',
    imageAlt: 'Gold jewellery arranged for a close-up view',
    author: 'Anand Jewels Editorial',
    date: '24 November 2026',
    sections: [
      {
        heading: 'Make care part of your routine',
        paragraphs: [
          'Put jewellery on after applying perfume, cosmetics and hair products, and remove it before bathing, swimming or exercising.',
          'After wearing, gently wipe each piece with a clean, soft cloth. For detailed cleaning advice, follow the care instructions provided with the jewellery or ask a jeweller.'
        ]
      },
      {
        heading: 'Store pieces separately',
        paragraphs: [
          'Keep jewellery dry and store pieces in separate soft pouches or compartments to reduce tangling and contact between items.',
          'Clasps and settings can benefit from occasional professional checks. If a piece catches, feels loose or needs cleaning, have it examined by a qualified jeweller.'
        ]
      }
    ]
  },
  {
    slug: 'finding-your-personal-jewellery-style',
    title: 'Finding a jewellery style that feels like you',
    category: 'Style Notes',
    summary: 'Build a collection around the shapes, colours and details you love, then make it your own.',
    image: '/assets/links/visual-polki.jpg',
    imageAlt: 'Polki jewellery with pearl details and green stones',
    author: 'Anand Jewels Editorial',
    date: '24 November 2026',
    sections: [
      {
        heading: 'Start with what you already wear',
        paragraphs: [
          'Notice whether you gravitate towards delicate details, bold shapes, warm tones or a mix. Your existing wardrobe can offer clues about the pieces you will reach for most.',
          'Choose one focal piece and let the rest of your look complement it. A small change in scale or colour can make familiar outfits feel new.'
        ]
      },
      {
        heading: 'Make room for personal touches',
        paragraphs: [
          'Jewellery does not need to follow a single formula. Pair pieces in a way that feels comfortable, and try combinations at home before a special day.',
          'The most enduring style is the one that reflects you, not just a moment in the season.'
        ]
      }
    ]
  },
  {
    slug: 'choosing-jewellery-for-festive-moments',
    title: 'Choosing jewellery for festive moments',
    category: 'Festive Edit',
    summary: 'A considered festive look balances the occasion, your outfit and the piece you want to remember.',
    image: '/assets/links/diamond-image-copy.jpg',
    imageAlt: 'Emerald and diamond necklace styled for a celebration',
    author: 'Anand Jewels Editorial',
    date: '24 November 2026',
    sections: [
      {
        heading: 'Let the occasion guide you',
        paragraphs: [
          'Think about the setting, how long you will wear the jewellery and whether you want one standout piece or a softer combination.',
          'Try your chosen jewellery with the outfit in advance. This makes it easier to find a comfortable balance of colour, detail and proportion.'
        ]
      },
      {
        heading: 'Choose pieces you will enjoy again',
        paragraphs: [
          'A festive purchase can still become part of your personal collection. Consider whether the piece can be styled in more than one way or worn for future celebrations.',
          'If you are choosing for someone else, ask about fit, preferences and care so the gift feels as thoughtful as the occasion.'
        ]
      }
    ]
  }
];

const INSIGHT_CATEGORIES = ['All', ...INSIGHT_ARTICLES.map((article) => article.category)];

@Component({
  selector: 'aj-insights-page',
  imports: [RouterLink],
  templateUrl: './insights.html'
})
export class InsightsPage implements OnInit {
  protected readonly categories = INSIGHT_CATEGORIES;
  protected readonly articles = INSIGHT_ARTICLES;
  protected readonly activeCategory = signal('All');
  protected readonly isArticleRoute = signal(false);
  protected readonly currentArticle = signal<InsightArticle | null>(null);
  protected readonly visibleArticles = computed(() => {
    const category = this.activeCategory();
    return category === 'All' ? this.articles : this.articles.filter((article) => article.category === category);
  });

  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const slug = params.get('slug');
      this.isArticleRoute.set(slug !== null);
      this.currentArticle.set(this.articles.find((article) => article.slug === slug) ?? null);
    });
  }

  protected setCategory(category: string): void {
    this.activeCategory.set(category);
  }

  protected relatedArticles(article: InsightArticle): InsightArticle[] {
    return this.articles
      .filter((candidate) => candidate.slug !== article.slug)
      .sort((first, second) => Number(second.category === article.category) - Number(first.category === article.category))
      .slice(0, 2);
  }

  protected articleUrl(article: InsightArticle): string {
    const path = `/insights/${article.slug}`;
    return typeof window === 'undefined' ? path : `${window.location.origin}${path}`;
  }

  protected facebookShareUrl(article: InsightArticle): string {
    return `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(this.articleUrl(article))}`;
  }

  protected whatsappShareUrl(article: InsightArticle): string {
    const message = `${article.title} — ${this.articleUrl(article)}`;
    return `https://wa.me/?text=${encodeURIComponent(message)}`;
  }

  protected pinterestShareUrl(article: InsightArticle): string {
    const parameters = new URLSearchParams({
      url: this.articleUrl(article),
      media: typeof window === 'undefined' ? article.image : new URL(article.image, window.location.origin).href,
      description: article.title
    });
    return `https://www.pinterest.com/pin/create/button/?${parameters.toString()}`;
  }
}
