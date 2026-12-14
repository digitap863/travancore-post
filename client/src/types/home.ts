export interface NewsItem {
  id: string | number;
  slug?: string;
  title: string;
  description?: string;
  image: string;
  category?: string;
}

export interface CategoryArticle {
  id: string | number;
  slug?: string;
  title: string;
  image: string;
  category: string;
  time: string;
}

export interface CategoryNews {
  featured: CategoryArticle;
  list: CategoryArticle[];
}

export interface LocalNewsItem {
  id: string | number;
  slug?: string;
  category: string;
  title: string;
  image: string;
  time: string;
}

export interface ImageGridItem {
  id: string | number;
  slug?: string;
  category: string;
  title: string;
  image: string;
  time: string;
}

export interface ListGridItem {
  id: string | number;
  slug?: string;
  category: string;
  subCategory?: string;
  title: string;
  description?: string;
  image: string;
  time: string;
}

export interface PodcastItem {
  id: string | number;
  slug?: string;
  name?: string;
  title: string;
  image: string;
  duration: string;
  author: string;
}
