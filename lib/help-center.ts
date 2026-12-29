export type HelpCategory = {
  id: string;
  title: string;
  description: string;
  topics: string[];
};

export type HelpFaq = {
  question: string;
  answer: string;
  categoryId: string;
};

export const helpCategories: HelpCategory[] = [
  {
    id: 'getting-started',
    title: 'Getting Started',
    description: 'Learn what StrongHaul is and how to get started with the marketplace.',
    topics: ['What StrongHaul is', 'Create an account', 'Sign in', 'How the marketplace works'],
  },
  {
    id: 'finding-equipment',
    title: 'Finding Equipment',
    description: 'Browse listings, compare equipment details and connect with owners.',
    topics: ['Search for equipment', 'Filter listings', 'View equipment details', 'Contact an owner'],
  },
  {
    id: 'listing-equipment',
    title: 'Listing Equipment',
    description: 'Understand what owners will need to prepare when creating a listing.',
    topics: ['Create an owner account', 'Listing information', 'Equipment photographs', 'Rental pricing', 'Manage listings'],
  },
  {
    id: 'rentals-bookings',
    title: 'Direct Contact and Safety',
    description: 'Contact owners directly and take care when discussing rental arrangements.',
    topics: ['Call an owner', 'Contact on WhatsApp', 'Confirm rental terms', 'Report a listing'],
  },
  {
    id: 'equipment-owners',
    title: 'For Equipment Owners',
    description: 'Keep your equipment details and rental information clear and current.',
    topics: ['Manage listings', 'Update equipment information', 'Respond to renters', 'Keep listings accurate'],
  },
  {
    id: 'renters',
    title: 'For Renters',
    description: 'Find suitable equipment and discuss arrangements with its owner.',
    topics: ['Find suitable equipment', 'Contact owners', 'Confirm rental arrangements', 'Understand responsibilities'],
  },
  {
    id: 'account-security',
    title: 'Account and Security',
    description: 'Find guidance on account details, passwords and suspicious activity.',
    topics: ['Manage account information', 'Update passwords', 'Account security', 'Report suspicious activity'],
  },
  {
    id: 'technical-support',
    title: 'Technical Support',
    description: 'Get guidance for website problems, errors and account questions.',
    topics: ['Report a website problem', 'Report an error', 'Account-related assistance'],
  },
];

export const helpFaqs: HelpFaq[] = [
  {
    question: 'What is StrongHaul?',
    answer: 'StrongHaul is an equipment rental marketplace that helps equipment owners showcase construction equipment, heavy machinery and trucks, and helps people looking for equipment discover listings and connect with owners. The marketplace is initially focused on Ghana.',
    categoryId: 'getting-started',
  },
  {
    question: 'Is StrongHaul an equipment rental company?',
    answer: 'No. StrongHaul connects equipment owners with potential renters. StrongHaul does not own or operate the equipment listed on the marketplace.',
    categoryId: 'getting-started',
  },
  {
    question: 'How do I create an account or sign in?',
    answer: 'Only equipment owners can create accounts. Visitors can browse listings and contact owners without signing in.',
    categoryId: 'getting-started',
  },
  {
    question: 'Can I browse equipment without creating an account?',
    answer: 'Yes. Visitors can browse equipment listings and view the details available on each listing without registering.',
    categoryId: 'finding-equipment',
  },
  {
    question: 'How do I rent equipment?',
    answer: 'Browse available listings, then use Call or, when offered, Contact on WhatsApp to discuss availability and terms directly with the owner. StrongHaul does not arrange bookings or process rental payments.',
    categoryId: 'renters',
  },
  {
    question: 'How do I search, filter and view equipment details?',
    answer: 'Use Browse Equipment to search and apply the available category, status and price filters. Open a listing to review its description, specifications, location and rental information provided by the owner.',
    categoryId: 'finding-equipment',
  },
  {
    question: 'How do I contact equipment owners directly?',
    answer: 'Every public listing has a Call link. Contact on WhatsApp appears only when the owner has provided a WhatsApp number. You do not need an account to browse or contact an owner.',
    categoryId: 'finding-equipment',
  },
  {
    question: 'How do I list my equipment?',
    answer: 'Sign in to an equipment owner account and use Add Equipment. To make active listings public, add a phone number and explicitly consent to displaying your contact details in Owner Profile.',
    categoryId: 'listing-equipment',
  },
  {
    question: 'What information should an equipment listing include?',
    answer: 'Provide a clear title, category, description, location and hourly or daily price. Photographs are not currently supported. Keep listing information accurate and current.',
    categoryId: 'listing-equipment',
  },
  {
    question: 'Who determines rental prices?',
    answer: 'Equipment owners set their own rental prices. Renters should confirm the rate, rental duration and any additional arrangements directly with the owner before proceeding.',
    categoryId: 'equipment-owners',
  },
  {
    question: 'Does StrongHaul own the equipment listed?',
    answer: 'No. Equipment is listed by its owners. StrongHaul provides a marketplace for discovery and connection; owners remain responsible for their equipment and rental arrangements.',
    categoryId: 'equipment-owners',
  },
  {
    question: 'Does StrongHaul handle rental payments or bookings?',
    answer: 'No. StrongHaul does not process rental payments or manage bookings. Owners and potential renters discuss availability, duration, payment and other terms directly.',
    categoryId: 'rentals-bookings',
  },
  {
    question: 'What happens if an equipment owner does not respond?',
    answer: 'StrongHaul cannot guarantee a response time. You may follow up using the listing’s Call or WhatsApp link, if available, or consider another listing.',
    categoryId: 'renters',
  },
  {
    question: 'How can I report a problem or suspicious activity?',
    answer: 'Use Report listing on the equipment detail page. Reports are rate-limited and sent to StrongHaul for review. The separate support form is not connected to a support system.',
    categoryId: 'technical-support',
  },
  {
    question: 'How do I update account details or a password?',
    answer: 'Use Owner Profile to update your required phone number, optional WhatsApp number and public-contact consent. Password changes are not currently available in the owner workspace.',
    categoryId: 'account-security',
  },
];