export interface ResourceLink {
  label: string;
  url: string;
  primary?: boolean;
}

export interface Resource {
  name: string;
  tag?: string;
  quote?: string[];
  about: string[];
  links: ResourceLink[];
}

export const RESOURCES: Resource[] = [
  {
    name: 'The Inkk Advocates of Oklahoma',
    tag: 'Partner organization',
    about: [
      'Founded in 2023, Inkk is a grassroots, Black, queer and female-owned organization working through service, education and advocacy to end Oklahoma’s tax on period products.',
      'Period poverty is when someone can’t afford the period products they need. Oklahoma is one of 18 states that still taxes these products, and they aren’t required to be free in public schools.',
      'Inkk collects and distributes free period products to people affected by period poverty in Oklahoma. Donations are always welcome.',
    ],
    links: [
      { label: 'Website', url: 'https://msha.ke/inkkadvocatesoklahoma', primary: true },
      { label: 'Instagram', url: 'https://www.instagram.com/inkk.advocates/' },
      { label: 'Donate', url: 'https://msha.ke/inkkadvocatesoklahoma#links' },
    ],
  },
];
