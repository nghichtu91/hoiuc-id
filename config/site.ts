export interface NavItem {
  title: string;
  href?: string;
  external?: boolean;
  children?: NavItem[];
  role?: string[];
}

export interface SiteConfig {
  name: string;
  url: string;
  ogImage: string;
  description: string;
  links: {
    privacy: string;
    twitter: string;
    github: string;
    suggestions: string;
  };
  nav: NavItem[];
}

export const siteConfig = {
  name: 'GHM Games',
  url: 'http://localhost:3000',
  ogImage: 'https://reui.io/og.jpg',
  description: '',
  links: {
    twitter: 'https://x.com/reui_io',
    github: 'https://github.com/keenthemes/reui',
    suggestions:
      'https://github.com/keenthemes/reui/discussions/categories/suggestions',
  },
  nav: [
    {
      title: 'Thông Tin tài khoản',
      href: '/dashboard/users',
      external: false,
    },
    // {
    //   title: 'Thanh Toán',
    //   href: '/dashboard/napthe',
    //   external: false,
    // },
  ],
  projectBy: 'GHM Games',
};

export const META_THEME_COLORS = {
  light: '#ffffff',
  dark: '#09090b',
};
