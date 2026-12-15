// ---------------------------------------------------------------------------
// Site settings. Everything you might want to change lives here.
// ---------------------------------------------------------------------------

export default {
  url: 'https://abdomostafa211.github.io',
  title: 'LIAM',
  author: 'Abdelrahman Mostafa',
  handle: 'LIAM',
  role: { en: 'Security researcher', ar: 'باحث أمن معلومات' },
  location: { en: 'Cairo, Egypt', ar: 'القاهرة، مصر' },
  tagline: {
    en: 'Penetration testing, bug bounty, SOC & DFIR, OSINT.',
    ar: 'اختبار اختراق، صيد ثغرات، SOC وتحليل جنائي رقمي، OSINT.',
  },
  focus: ['Penetration Testing', 'Bug Bounty', 'SOC & DFIR', 'OSINT'],
  email: 'abdomostafardwan@gmail.com',

  // Links shown in the footer and on the About page.
  links: [
    { label: 'GitHub', url: 'https://github.com/abdomostafa211' },
    { label: 'TryHackMe', url: 'https://tryhackme.com/p/ThatsLiam' },
    { label: 'X / Twitter', url: 'https://twitter.com/abdo_mostafa17' },
  ],

  // Categories, in the order they appear in the filter bar.
  categories: [
    { slug: 'writeups', name: 'Writeups', nameAr: 'حلول' },
    { slug: 'lab-solutions', name: 'Lab Solutions', nameAr: 'معامل' },
    { slug: 'articles', name: 'Articles', nameAr: 'مقالات' },
  ],


  // ---- portfolio page (/portfolio/) -----------------------------------
  // Swap the photo by replacing assets/img/portrait.jpg with your own file
  // (jpg, png or webp, same name). Nothing else needs to change.
  portfolio: {
    photo: '/assets/img/portrait.jpg',
    kicker: { en: 'Portfolio · 2026', ar: 'أعمالي · 2026' },
    intro: {
      en: 'I find the cracks in web applications, then write down exactly how I found them.',
      ar: 'بدوّر على الشقوق في تطبيقات الويب، وبكتب بالظبط إزاي لقيتها.',
    },
    caption: { en: 'Cairo, Egypt', ar: 'القاهرة، مصر' },
    groups: [
      {
        name: { en: 'TryHackMe', ar: 'TryHackMe' },
        note: {
          en: 'Rooms I have worked through, and the profile behind the rank.',
          ar: 'الغرف اللي اشتغلت عليها، والبروفايل اللي ورا التصنيف.',
        },
        items: [
          {
            title: { en: 'Cache Me Outside — OSINT', ar: 'Cache Me Outside — OSINT' },
            detail: {
              en: 'A full walkthrough, from one screenshot to a phone number.',
              ar: 'حل كامل، من صورة واحدة لرقم تليفون.',
            },
            href: '/posts/cache-me-outside-osint-writeup/',
            tag: { en: 'writeup', ar: 'حل' },
          },
          {
            title: { en: 'Profile — Top 5% worldwide', ar: 'البروفايل — أعلى 5% عالمياً' },
            detail: { en: 'ThatsLiam on TryHackMe.', ar: 'ThatsLiam على TryHackMe.' },
            href: 'https://tryhackme.com/p/ThatsLiam',
            tag: { en: 'profile', ar: 'بروفايل' },
          },
        ],
      },
      {
        name: { en: 'PortSwigger Web Security Academy', ar: 'PortSwigger Web Security Academy' },
        note: {
          en: 'Working through the OWASP Top 10, lab by lab.',
          ar: 'شغال على OWASP Top 10، لاب لاب.',
        },
        items: [
          {
            title: { en: 'Web Security Academy — OWASP Top 10', ar: 'Web Security Academy — OWASP Top 10' },
            detail: {
              en: 'In progress. Lab notes land here as I finish them.',
              ar: 'شغال عليه. الملاحظات هتنزل هنا أول ما أخلصها.',
            },
            href: 'https://portswigger.net/web-security',
            tag: { en: 'in progress', ar: 'شغال' },
          },
        ],
      },
      {
        name: { en: 'Writeups & CTFs', ar: 'حلول و CTFs' },
        note: {
          en: 'Long form, in Arabic and English, written twice by hand.',
          ar: 'مقالات طويلة، بالعربي والإنجليزي، مكتوبة مرتين بإيدي.',
        },
        items: [
          {
            title: { en: 'Writeups people actually finish', ar: 'إزاي تكتب Writeup الناس تخلصه' },
            detail: {
              en: 'The structure I use for every walkthrough.',
              ar: 'الهيكل اللي بستخدمه في كل حل.',
            },
            href: '/posts/writeups-people-finish/',
            tag: { en: 'article', ar: 'مقال' },
          },
          {
            title: { en: 'Cache Me Outside — OSINT', ar: 'Cache Me Outside — OSINT' },
            detail: {
              en: 'TryHackMe room, solved and documented.',
              ar: 'غرفة TryHackMe، محلولة وموثقة.',
            },
            href: '/posts/cache-me-outside-osint-writeup/',
            tag: { en: 'writeup', ar: 'حل' },
          },
        ],
      },
      {
        name: { en: 'Tools & projects', ar: 'أدوات ومشاريع' },
        note: {
          en: 'Things I build for myself and keep.',
          ar: 'حاجات ببنيها لنفسي وبسيبها.',
        },
        items: [
          {
            title: { en: 'This site — custom static build', ar: 'الموقع ده — بناء ساكن مخصص' },
            detail: {
              en: 'Bilingual, no framework, one build script, deployed on Pages.',
              ar: 'بلغتين، من غير فريمورك، سكريبت واحد، ومنشور على Pages.',
            },
            href: 'https://github.com/abdomostafa211/abdomostafa211.github.io',
            tag: { en: 'project', ar: 'مشروع' },
          },
        ],
      },
    ],
  },

  // Google Fonts, all in one request.
  fonts:
    'https://fonts.googleapis.com/css2?family=Anton&family=Space+Grotesk:wght@300..700&family=JetBrains+Mono:wght@400;500&family=IBM+Plex+Sans+Arabic:wght@300;400;500;600&family=Noto+Kufi+Arabic:wght@600;700;800&display=swap',
};
