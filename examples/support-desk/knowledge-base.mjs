// Public sample help articles and the read-only MCP search tool for the Northstar Workspace demo.

export const ARTICLES = [
  {
    id: 'account-password-reset',
    title: 'Reset your password',
    category: 'Account access',
    keywords: ['password', 'reset', 'forgot', 'sign in', 'login', 'locked out'],
    answer: 'On the sign-in page, choose “Forgot password”, enter the email address on your account, and follow the reset link. If the email does not arrive within a few minutes, check your spam folder and confirm that you entered the right address. Never share your password or reset link with anyone.',
  },
  {
    id: 'account-email-change',
    title: 'Change the email address on your account',
    category: 'Account access',
    keywords: ['email', 'change', 'update', 'address', 'profile'],
    answer: 'Open Settings, choose Profile, and update the email address. Follow the verification message sent to the new address. The change is not complete until the new address has been verified.',
  },
  {
    id: 'account-locked',
    title: 'What to do when you cannot access your account',
    category: 'Account access',
    keywords: ['locked', 'cannot access', 'cant login', 'sign in', 'login', 'account'],
    answer: 'First try the password-reset flow. If the page says the account is temporarily locked, stop retrying and contact the service team through the support channel configured by the site owner. This demo cannot inspect or unlock accounts.',
  },
  {
    id: 'billing-invoice',
    title: 'Find and download an invoice',
    category: 'Billing',
    keywords: ['invoice', 'receipt', 'download', 'billing', 'payment', 'tax'],
    answer: 'Open Settings, choose Billing, and select Invoice history. Choose the relevant billing period to view or download its invoice. If a period is missing, the billing team would need to review the account in a real deployment.',
  },
  {
    id: 'billing-payment-failed',
    title: 'Troubleshoot a failed payment',
    category: 'Billing',
    keywords: ['payment', 'failed', 'declined', 'card', 'charge', 'billing'],
    answer: 'Check that the payment method has not expired and that the billing details are current. Your bank may also have declined the transaction. Update the payment method in Settings → Billing and retry once. Do not send card numbers or security codes in chat.',
  },
  {
    id: 'subscription-cancel',
    title: 'Cancel a subscription',
    category: 'Subscriptions',
    keywords: ['cancel', 'subscription', 'renewal', 'stop', 'plan'],
    answer: 'Open Settings, choose Billing, then select Manage subscription. Review the cancellation date and any terms shown before confirming. This sample cannot access a real subscription or make changes on your behalf.',
  },
  {
    id: 'subscription-change',
    title: 'Change your subscription plan',
    category: 'Subscriptions',
    keywords: ['upgrade', 'downgrade', 'change plan', 'subscription', 'seat', 'plan'],
    answer: 'Open Settings → Billing → Manage subscription and review the available plan options. Check the displayed effective date and any prorated amount before confirming. Plan availability and pricing should be verified in the live billing screen.',
  },
  {
    id: 'security-two-factor',
    title: 'Protect your account with two-step verification',
    category: 'Security',
    keywords: ['security', 'two factor', '2fa', 'verification', 'authenticator', 'code'],
    answer: 'Open Settings, choose Security, and follow the instructions to enable two-step verification. Save any recovery codes in a secure place. Never share a one-time verification code with a support agent or anyone contacting you.',
  },
  {
    id: 'privacy-data',
    title: 'How the demo handles your information',
    category: 'Privacy',
    keywords: ['privacy', 'data', 'personal information', 'conversation', 'account', 'storage'],
    answer: 'This is a fictional demonstration. Its MCP tool searches a small set of public sample articles and does not connect to customer accounts, payment systems, or a ticket database. Do not enter personal, financial, or confidential information.',
  },
  {
    id: 'integrations-api',
    title: 'Where to find integration setup guidance',
    category: 'Integrations',
    keywords: ['integration', 'api', 'connect', 'webhook', 'setup'],
    answer: 'For this fictional product, integration setup would be managed from Settings → Integrations. Review the instructions shown for each integration and keep API tokens private. This demo contains no live integrations or credentials.',
  },
];

export const CATEGORIES = [...new Set(ARTICLES.map((article) => article.category))];

export const SEARCH_HELP_ARTICLES = 'search_help_articles';

export const HELP_TOOLS = [
  {
    name: SEARCH_HELP_ARTICLES,
    description: 'Search the public sample help centre for support articles. Always call this tool before answering product-support questions. Returns article titles, categories and approved sample answers. It does not access customer accounts or tickets.',
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'The visitor’s question or a short description of the problem.',
        },
        category: {
          type: 'string',
          enum: CATEGORIES,
          description: 'Optional category filter. Leave it out when unsure.',
        },
      },
      required: ['query'],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true },
  },
];

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'i', 'me', 'my', 'you', 'your', 'we', 'our',
  'is', 'are', 'do', 'does', 'did', 'to', 'for', 'of', 'in', 'on',
  'at', 'from', 'what', 'how', 'where', 'when', 'why', 'can',
  'could', 'would', 'should', 'please', 'help', 'with', 'about',
  'and', 'or', 'it', 'this', 'that', 'there', 'have', 'has', 'had',
  'be', 'get', 'want', 'need', 'not', 'no', 'cannot', 'cant',
]);

function normalize(value) {
  return String(value ?? '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function words(value) {
  return new Set(
    normalize(value)
      .split(' ')
      .filter((term) => term.length > 1 && !STOP_WORDS.has(term)),
  );
}

export function searchHelpArticles({ query, category } = {}) {
  if (typeof query !== 'string' || query.trim().length < 2) {
    return { error: 'Enter at least two characters so the help centre can search for an article.' };
  }

  const terms = [...words(query)];
  if (terms.length === 0) {
    return { query, count: 0, articles: [] };
  }

  const matches = ARTICLES
    .filter((article) => !category || article.category === category)
    .map((article) => {
      const searchableTerms = words([
        article.title,
        article.category,
        ...article.keywords,
        article.answer,
      ].join(' '));
      const score = terms.reduce((total, term) => total + (searchableTerms.has(term) ? 1 : 0), 0);
      return { article, score };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.article.title.localeCompare(b.article.title))
    .slice(0, 4)
    .map(({ article }) => ({
      id: article.id,
      title: article.title,
      category: article.category,
      answer: article.answer,
    }));

  return { query, count: matches.length, articles: matches };
}
