/** Same order and labels as the phone menu. Desktop header and footer use this list. */
export const pageLinks = [
  { href: '/stay/', label: 'Stay' },
  { href: '/eat/', label: 'Eat' },
  { href: '/grounds/', label: 'Grounds' },
  { href: '/day/', label: 'Day packages' },
  { href: '/gallery/', label: 'Gallery' },
  { href: '/location/', label: 'Directions' },
  { href: '/policies/', label: 'Policies' },
  { href: '/contact/', label: 'Book' },
] as const;

/** Bangla pages where they exist; Eat, Grounds, Gallery and Policies are English only for now. */
export const pageLinksBn = [
  { href: '/bn/stay/', label: 'কটেজ' },
  { href: '/eat/', label: 'খাবার' },
  { href: '/grounds/', label: 'মাঠ ও পুল' },
  { href: '/bn/day/', label: 'ডে-লং প্যাকেজ' },
  { href: '/gallery/', label: 'ছবি' },
  { href: '/bn/location/', label: 'পথনির্দেশ' },
  { href: '/policies/', label: 'নিয়মাবলি' },
  { href: '/bn/contact/', label: 'বুকিং' },
] as const;
