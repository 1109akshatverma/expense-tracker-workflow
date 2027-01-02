const MONTH_MAP = {
  jan: 0, january: 0,
  feb: 1, february: 1,
  mar: 2, march: 2,
  apr: 3, april: 3,
  may: 4,
  jun: 5, june: 5,
  jul: 6, july: 6,
  aug: 7, august: 7,
  sep: 8, sept: 8, september: 8,
  oct: 9, october: 9,
  nov: 10, november: 10,
  dec: 11, december: 11
};

const CATEGORY_RULES = [
  {
    category: 'Food & Groceries',
    keywords: [
      'swiggy', 'zomato', 'blinkit', 'zepto', 'instamart', 'bigbasket', 'dmart',
      'grocery', 'groceries', 'vegetable', 'vegetables', 'veggies', 'fruit', 'fruits',
      'milk', 'bread', 'egg', 'eggs', 'paneer', 'chicken', 'mutton', 'fish', 'rice',
      'coffee', 'tea', 'chai', 'starbucks', 'cafe', 'dinner', 'lunch', 'breakfast',
      'brunch', 'snack', 'snacks', 'pizza', 'burger', 'biryani', 'restaurant', 'food',
      'kfc', 'mcdonald', 'mcdonalds', 'domino', 'dominos', 'subway', 'eat', 'meal',
      'sweets', 'bakery', 'cake', 'ice cream', 'icecream', 'juice', 'tiffin', 'mess',
      'canteen', 'kirana', 'ration', 'supermarket'
    ]
  },
  {
    category: 'Travel & Fuel',
    keywords: [
      'uber', 'ola', 'rapido', 'namma yatri', 'auto', 'rickshaw', 'cab', 'taxi',
      'metro', 'bus', 'train', 'irctc', 'flight', 'indigo', 'vistara', 'air india',
      'petrol', 'diesel', 'fuel', 'cng', 'hpcl', 'iocl', 'bpcl', 'indianoil', 'shell',
      'parking', 'toll', 'fastag', 'bike', 'car', 'service', 'puncture', 'tyre',
      'travel', 'trip', 'hotel', 'booking', 'makemytrip', 'goibibo', 'commute', 'fare'
    ]
  },
  {
    category: 'Bills & Utilities',
    keywords: [
      'electricity', 'electric', 'power', 'bescom', 'mseb', 'bill', 'bills',
      'wifi', 'broadband', 'fiber', 'internet', 'jio', 'airtel', 'vodafone', 'bsnl',
      'recharge', 'mobile', 'phone', 'gas', 'lpg', 'indane', 'hp gas', 'cylinder',
      'water', 'dth', 'tatasky', 'tata play', 'netflix', 'spotify', 'prime', 'hotstar',
      'youtube', 'icloud', 'google one', 'subscription', 'insurance', 'utility', 'utilities'
    ]
  },
  {
    category: 'Housing & Rent',
    keywords: [
      'rent', 'landlord', 'flat', 'apartment', 'society', 'maintenance', 'brokerage',
      'deposit', 'pg', 'hostel', 'maid', 'cook', 'househelp', 'plumber', 'electrician',
      'carpenter', 'painter', 'repair', 'cleaning', 'furniture', 'housing'
    ]
  },
  {
    category: 'Shopping',
    keywords: [
      'amazon', 'flipkart', 'myntra', 'ajio', 'meesho', 'nykaa', 'decathlon', 'ikea',
      'zara', 'uniqlo', 'croma', 'reliance', 'clothes', 'clothing', 'shirt', 'tshirt',
      'shoes', 'sneakers', 'jeans', 'jacket', 'watch', 'charger', 'earphones',
      'headphones', 'laptop', 'gadget', 'electronics', 'shopping', 'mall', 'gift',
      'perfume', 'cosmetics', 'skincare', 'bag', 'wallet', 'sunglasses', 'book', 'books'
    ]
  },
  {
    category: 'Health',
    keywords: [
      'doctor', 'hospital', 'clinic', 'pharmacy', 'medical', 'medicine', 'medicines',
      'tablet', 'tablets', 'apollo', '1mg', 'pharmeasy', 'netmeds', 'medplus', 'lab',
      'blood test', 'test', 'dentist', 'dental', 'gym', 'cult', 'cultfit', 'fitness',
      'health', 'checkup', 'eye', 'glasses', 'lens', 'protein', 'supplement', 'physio'
    ]
  },
  {
    category: 'EMI / Loans',
    keywords: [
      'emi', 'loan', 'credit card', 'interest', 'repayment', 'mortgage',
      'home loan', 'car loan', 'personal loan', 'education loan', 'installment', 'bnpl'
    ]
  }
];

function getIstParts(now = new Date()) {
  // Always compute date relative to Asia/Kolkata (+05:30)
  const istMs = now.getTime() + (5.5 * 60 * 60 * 1000);
  const d = new Date(istMs);
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth(), // 0-11
    day: d.getUTCDate()
  };
}

function toIsoDate(year, monthIndex, day) {
  const d = new Date(Date.UTC(year, monthIndex, day));
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const dayStr = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${dayStr}`;
}

export function getTodayIstIso(now = new Date()) {
  const { year, month, day } = getIstParts(now);
  return toIsoDate(year, month, day);
}

function extractDate(text, now = new Date()) {
  const { year, month, day } = getIstParts(now);
  let remaining = text;
  let dateIso = toIsoDate(year, month, day);

  // Explicit YYYY-MM-DD
  let m = remaining.match(/\b(\d{4})-(\d{1,2})-(\d{1,2})\b/);
  if (m) {
    dateIso = toIsoDate(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    remaining = remaining.replace(m[0], ' ');
    return { dateIso, remaining };
  }

  // Day before yesterday / parso
  m = remaining.match(/\b(day\s+before\s+yesterday|parso)\b/i);
  if (m) {
    dateIso = toIsoDate(year, month, day - 2);
    remaining = remaining.replace(m[0], ' ');
    return { dateIso, remaining };
  }

  // Yesterday / kal
  m = remaining.match(/\b(yesterday|kal)\b/i);
  if (m) {
    dateIso = toIsoDate(year, month, day - 1);
    remaining = remaining.replace(m[0], ' ');
    return { dateIso, remaining };
  }

  // Today / aaj
  m = remaining.match(/\b(today|aaj)\b/i);
  if (m) {
    dateIso = toIsoDate(year, month, day);
    remaining = remaining.replace(m[0], ' ');
    return { dateIso, remaining };
  }

  // DD/MM/YYYY or DD-MM-YYYY
  m = remaining.match(/\b(\d{1,2})[\/\-](\d{1,2})(?:[\/\-](\d{2,4}))?\b/);
  if (m) {
    const dNum = Number(m[1]);
    const moNum = Number(m[2]);
    if (dNum >= 1 && dNum <= 31 && moNum >= 1 && moNum <= 12) {
      let yNum = m[3] ? Number(m[3]) : year;
      if (yNum < 100) yNum += 2000;
      dateIso = toIsoDate(yNum, moNum - 1, dNum);
      remaining = remaining.replace(m[0], ' ');
      return { dateIso, remaining };
    }
  }

  // "2 Jan", "2nd January 2027"
  m = remaining.match(/\b(\d{1,2})(?:st|nd|rd|th)?\s+(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)(?:\s+(\d{4}))?\b/i);
  if (m) {
    const dNum = Number(m[1]);
    const moIdx = MONTH_MAP[m[2].toLowerCase()];
    const yNum = m[3] ? Number(m[3]) : year;
    if (dNum >= 1 && dNum <= 31 && moIdx !== undefined) {
      dateIso = toIsoDate(yNum, moIdx, dNum);
      remaining = remaining.replace(m[0], ' ');
      return { dateIso, remaining };
    }
  }

  // "Jan 2", "January 2, 2027"
  m = remaining.match(/\b(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+(\d{1,2})(?:st|nd|rd|th)?(?:,?\s+(\d{4}))?\b/i);
  if (m) {
    const moIdx = MONTH_MAP[m[1].toLowerCase()];
    const dNum = Number(m[2]);
    const yNum = m[3] ? Number(m[3]) : year;
    if (dNum >= 1 && dNum <= 31 && moIdx !== undefined) {
      dateIso = toIsoDate(yNum, moIdx, dNum);
      remaining = remaining.replace(m[0], ' ');
      return { dateIso, remaining };
    }
  }

  return { dateIso, remaining };
}

function parseNumericToken(rawNum, suffix = '') {
  const cleaned = String(rawNum || '').replace(/,/g, '');
  let value = parseFloat(cleaned);
  if (!Number.isFinite(value) || value <= 0) return null;
  const s = String(suffix || '').toLowerCase();
  if (s === 'k' || s === 'thousand') value *= 1000;
  else if (s === 'l' || s === 'lakh' || s === 'lac') value *= 100000;
  return Math.round(value * 100) / 100;
}

function extractAmount(text) {
  // 1. Explicit currency prefix: ₹450, Rs. 1,200, INR 1.5k
  let m = text.match(/(?:₹|rs\.?|inr|rupees?)\s*(\d[\d,]*(?:\.\d+)?)\s*(k|thousand|lakh|lac|l)?\b/i);
  if (m) {
    const amount = parseNumericToken(m[1], m[2]);
    if (amount) return { amount, remaining: text.replace(m[0], ' ') };
  }

  // 2. Explicit currency/multiplier suffix: 450 rupees, 1.2k, 500 rs, 300 bucks
  m = text.match(/\b(\d[\d,]*(?:\.\d+)?)\s*(k|thousand|lakh|lac|rs\.?|inr|rupees?|bucks?)\b/i);
  if (m) {
    const amount = parseNumericToken(m[1], m[2]);
    if (amount) return { amount, remaining: text.replace(m[0], ' ') };
  }

  // 3. First plain number (avoiding clock times like "9:30")
  const candidates = [...text.matchAll(/\b(\d[\d,]*(?:\.\d+)?)\b/g)];
  for (const c of candidates) {
    const idx = c.index || 0;
    const prev = text[idx - 1] || '';
    const next = text[idx + c[0].length] || '';
    if (prev === ':' || next === ':') continue;
    const amount = parseNumericToken(c[1]);
    if (amount && amount > 0) {
      return {
        amount,
        remaining: text.slice(0, idx) + ' ' + text.slice(idx + c[0].length)
      };
    }
  }

  return { amount: null, remaining: text };
}

function detectCategory(text) {
  const lower = ` ${String(text || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ')} `;
  for (const rule of CATEGORY_RULES) {
    for (const kw of rule.keywords) {
      const pattern = new RegExp(`\\b${kw.replace(/\s+/g, '\\s+')}\\b`, 'i');
      if (pattern.test(lower)) {
        return rule.category;
      }
    }
  }
  return 'Other';
}

function cleanTitle(rawRemaining, fallbackCategory) {
  let s = String(rawRemaining || '')
    .replace(/[\u20B9$]/g, ' ')
    .replace(/[.,;:!?()[\]{}"']+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  // Drop common leading/trailing filler words
  const stopWords = /^(?:i|we|just|spent|spend|paid|pay|bought|buy|purchased|purchase|got|gave|sent|add|added|log|logged|expense|expenses|of|for|on|at|to|in|from|via|by|using|with|towards|worth|around|about|approx|rupees?|rs|inr|bucks?|upi|gpay|phonepe|paytm|cash|card|today|yesterday|aaj|kal|parso|this|morning|afternoon|evening|night|please|my|the|a|an)$/i;

  const words = s.split(/\s+/).filter(Boolean);
  while (words.length > 0 && stopWords.test(words[0])) words.shift();
  while (words.length > 0 && stopWords.test(words[words.length - 1])) words.pop();

  // Also strip lingering payment prepositions inside short phrases like "swiggy via upi"
  const filtered = words.filter(w => !/^(?:upi|gpay|phonepe|paytm|via|please|spent|paid|expense|rupees?|rs|inr)$/i.test(w));
  const result = (filtered.length > 0 ? filtered : words).join(' ').trim();

  if (!result) {
    return fallbackCategory && fallbackCategory !== 'Other' ? fallbackCategory : 'Quick Expense';
  }

  // Friendly title casing
  const smallWords = new Set(['of', 'on', 'in', 'at', 'to', 'by', 'or', 'for', 'and', 'the', 'a', 'an', 'with']);
  return result
    .split(' ')
    .map((w, idx) => {
      const lw = w.toLowerCase();
      if (idx > 0 && smallWords.has(lw)) return lw;
      if (/^(emi|upi|lpg|dth|cng|pg|kfc|tv|ac|wifi)$/i.test(lw)) return lw.toUpperCase();
      return lw.charAt(0).toUpperCase() + lw.slice(1);
    })
    .join(' ')
    .slice(0, 80);
}

export function parseExpenseText(rawText, now = new Date()) {
  const original = String(rawText || '').trim();
  if (!original) return null;

  const { dateIso, remaining: afterDate } = extractDate(original, now);
  const { amount, remaining: afterAmount } = extractAmount(afterDate);
  if (!amount || amount <= 0) {
    return { ok: false, error: "I didn't catch an amount. Try saying: spent 450 on Swiggy." };
  }

  const category = detectCategory(original);
  const title = cleanTitle(afterAmount, category);

  return {
    ok: true,
    title,
    amount,
    category,
    date: dateIso,
    rawText: original
  };
}
