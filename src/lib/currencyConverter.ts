/**
 * Currency Converter
 * 
 * Converts prices from various currencies to Malaysian Ringgit (RM)
 * Uses approximate exchange rates (as of 2024)
 */

// Exchange rates to Malaysian Ringgit (RM) - approximate rates (as of 2024)
const EXCHANGE_RATES: Record<string, number> = {
  // Base currency
  'RM': 1,           // Malaysian Ringgit (base)
  'MYR': 1,          // Malaysian Ringgit (alternative)
  
  // Major currencies
  'USD': 4.7,        // US Dollar
  '$': 4.7,
  'EUR': 5.1,        // Euro
  '€': 5.1,
  'GBP': 5.9,        // British Pound
  '£': 5.9,
  'JPY': 0.031,      // Japanese Yen
  '¥': 0.031,
  'CNY': 0.66,       // Chinese Yuan
  'CHF': 5.3,        // Swiss Franc
  'Fr': 5.3,
  
  // Southeast Asia
  'IDR': 0.00029,    // Indonesian Rupiah
  'Rp': 0.00029,
  'THB': 0.13,       // Thai Baht
  '฿': 0.13,
  'SGD': 3.5,        // Singapore Dollar
  'S$': 3.5,
  'PHP': 0.084,      // Philippine Peso
  '₱': 0.084,
  'VND': 0.00019,    // Vietnamese Dong
  '₫': 0.00019,
  'BND': 3.5,        // Brunei Dollar
  'B$': 3.5,
  'MMK': 0.0022,     // Myanmar Kyat
  'K': 0.0022,
  'LAK': 0.00023,    // Lao Kip
  '₭': 0.00023,
  'KHR': 0.0011,     // Cambodian Riel
  '៛': 0.0011,
  
  // South Asia
  'INR': 0.057,      // Indian Rupee
  '₹': 0.057,
  'PKR': 0.017,      // Pakistani Rupee
  'BDT': 0.043,      // Bangladeshi Taka
  '৳': 0.043,
  'LKR': 0.015,      // Sri Lankan Rupee
  'NPR': 0.036,      // Nepalese Rupee
  'AFN': 0.064,      // Afghan Afghani
  '؋': 0.064,
  'MVR': 0.31,       // Maldivian Rufiyaa
  'Rf': 0.31,
  'BTN': 0.057,      // Bhutanese Ngultrum
  
  // East Asia
  'KRW': 0.0035,     // South Korean Won
  '₩': 0.0035,
  'TWD': 0.15,       // Taiwan Dollar
  'NT$': 0.15,
  'HKD': 0.6,        // Hong Kong Dollar
  'HK$': 0.6,
  'MOP': 0.58,       // Macanese Pataca
  'P': 0.58,
  'MNT': 0.0014,     // Mongolian Tugrik
  '₮': 0.0014,
  
  // Middle East
  'AED': 1.28,       // UAE Dirham
  'د.إ': 1.28,
  'SAR': 1.25,       // Saudi Riyal
  'ر.س': 1.25,
  'QAR': 1.29,       // Qatari Riyal
  'ر.ق': 1.29,
  'KWD': 15.3,       // Kuwaiti Dinar
  'د.ك': 15.3,
  'BHD': 12.5,       // Bahraini Dinar
  '.د.ب': 12.5,
  'OMR': 12.2,       // Omani Rial
  'ر.ع.': 12.2,
  'JOD': 6.6,        // Jordanian Dinar
  'د.ا': 6.6,
  'ILS': 1.28,       // Israeli Shekel
  '₪': 1.28,
  'LBP': 0.0031,     // Lebanese Pound
  'ل.ل': 0.0031,
  'IRR': 0.00011,    // Iranian Rial
  'IQD': 0.0036,     // Iraqi Dinar
  'ع.د': 0.0036,
  'YER': 0.019,      // Yemeni Rial
  'TRY': 0.16,       // Turkish Lira
  '₺': 0.16,
  'EGP': 0.15,       // Egyptian Pound
  'E£': 0.15,
  
  // Europe (non-Euro)
  'RUB': 0.05,       // Russian Ruble
  '₽': 0.05,
  'PLN': 1.18,       // Polish Zloty
  'zł': 1.18,
  'CZK': 0.21,       // Czech Koruna
  'Kč': 0.21,
  'HUF': 0.013,      // Hungarian Forint
  'Ft': 0.013,
  'RON': 1.03,       // Romanian Leu
  'lei': 1.03,
  'BGN': 2.61,       // Bulgarian Lev
  'лв': 2.61,
  'HRK': 0.69,       // Croatian Kuna
  'kn': 0.69,
  'SEK': 0.45,       // Swedish Krona
  'NOK': 0.44,       // Norwegian Krone
  'DKK': 0.68,       // Danish Krone
  'ISK': 0.034,      // Icelandic Krona
  'UAH': 0.12,       // Ukrainian Hryvnia
  '₴': 0.12,
  'BYN': 1.43,       // Belarusian Ruble
  'RSD': 0.044,      // Serbian Dinar
  'дин': 0.044,
  'BAM': 2.61,       // Bosnia-Herzegovina Mark
  'КМ': 2.61,
  'MKD': 0.083,      // Macedonian Denar
  'ден': 0.083,
  'ALL': 0.048,      // Albanian Lek
  'L': 0.048,
  
  // Americas
  'CAD': 3.5,        // Canadian Dollar
  'C$': 3.5,
  'MXN': 0.27,       // Mexican Peso
  'BRL': 0.91,       // Brazilian Real
  'R$': 0.91,
  'ARS': 0.005,      // Argentine Peso
  'CLP': 0.005,      // Chilean Peso
  'COP': 0.0012,     // Colombian Peso
  'PEN': 1.24,       // Peruvian Sol
  'S/': 1.24,
  'UYU': 0.12,       // Uruguayan Peso
  '$U': 0.12,
  'VES': 0.00013,    // Venezuelan Bolivar
  'Bs': 0.00013,
  
  // Africa
  'ZAR': 0.25,       // South African Rand
  'NGN': 0.0031,     // Nigerian Naira
  '₦': 0.0031,
  'KES': 0.036,      // Kenyan Shilling
  'KSh': 0.036,
  'ETB': 0.083,      // Ethiopian Birr
  'GHS': 0.36,       // Ghanaian Cedi
  '₵': 0.36,
  'TZS': 0.0019,     // Tanzanian Shilling
  'TSh': 0.0019,
  'UGX': 0.0012,     // Ugandan Shilling
  'USh': 0.0012,
  'MAD': 0.47,       // Moroccan Dirham
  'د.م.': 0.47,
  'TND': 1.51,       // Tunisian Dinar
  'د.ت': 1.51,
  'DZD': 0.035,      // Algerian Dinar
  'د.ج': 0.035,
  'XOF': 0.0078,     // West African CFA Franc
  'XAF': 0.0078,     // Central African CFA Franc
  
  // Oceania
  'AUD': 3.1,        // Australian Dollar
  'A$': 3.1,
  'NZD': 2.9,        // New Zealand Dollar
  'NZ$': 2.9,
  'FJD': 2.1,        // Fijian Dollar
  'FJ$': 2.1,
  'PGK': 1.26,       // Papua New Guinean Kina
  'TOP': 2.0,        // Tongan Pa'anga
  'T$': 2.0,
  
  // Central Asia
  'KZT': 0.010,      // Kazakhstani Tenge
  '₸': 0.010,
  'UZS': 0.00038,    // Uzbekistani Som
  'so\'m': 0.00038,
  'KGS': 0.053,      // Kyrgyzstani Som
  'сом': 0.053,
  'TJS': 0.43,       // Tajikistani Somoni
  'ЅМ': 0.43,
  'TMT': 1.34,       // Turkmenistani Manat
  
  // Other
  'XPF': 0.042,      // CFP Franc
};

/**
 * Get currency symbol from price string
 */
export function extractCurrency(priceString: string): { symbol: string; amount: number; currency: string } {
  // Remove whitespace and try to extract currency symbol and amount
  const cleaned = priceString.trim();
  
  // Map of currency codes to symbols for display
  const currencySymbolMap: Record<string, string> = {
    'AED': 'د.إ', 'EUR': '€', 'USD': '$', 'GBP': '£', 'JPY': '¥',
    'INR': '₹', 'PHP': '₱', 'KRW': '₩', 'VND': '₫', 'THB': '฿',
    'SGD': 'S$', 'AUD': 'A$', 'CAD': 'C$', 'NZD': 'NZ$', 'HKD': 'HK$',
    'RM': 'RM', 'MYR': 'RM', 'CNY': '¥', 'IDR': 'Rp', 'Rp': 'Rp',
    'RUB': '₽', '₽': '₽',
  };
  
  // Try to find currency at the start (most common format)
  // Include all major currency symbols and codes
  const currencyPattern = '(د\\.إ|AED|€|EUR|\\$|USD|£|GBP|¥|JPY|₹|INR|₱|PHP|₩|KRW|₫|VND|฿|THB|₽|RUB|₸|KZT|₴|UAH|₺|TRY|₦|NGN|₵|GHS|zł|PLN|Kč|CZK|Ft|HUF|lei|RON|лв|BGN|kn|HRK|kr|SEK|NOK|DKK|ISK|Br|BYN|дин|RSD|КМ|BAM|ден|MKD|L|ALL|R\\$|BRL|NT\\$|TWD|FJ\\$|FJD|T\\$|TOP|S\\$|SGD|A\\$|AUD|C\\$|CAD|NZ\\$|NZD|HK\\$|HKD|B\\$|BND|P|MOP|Rf|MVR|؋|AFN|৳|BDT|Rs|PKR|LKR|NPR|сом|KGS|ЅМ|TJS|m|TMT|Fr|CHF|XOF|XAF|XPF|K|MMK|PGK|₭|LAK|៛|KHR|E£|EGP|ر\\.س|SAR|ر\\.ق|QAR|د\\.ك|KWD|\\.د\\.ب|BHD|ر\\.ع\\.|OMR|د\\.ا|JOD|₪|ILS|ل\\.ل|LBP|﷼|IRR|YER|ع\\.د|IQD|د\\.م\\.|MAD|د\\.ت|TND|د\\.ج|DZD|S/|PEN|\\$U|UYU|Bs|VES|R|ZAR|KSh|KES|Br|ETB|TSh|TZS|USh|UGX|so\'m|UZS|RM|MYR|Rp|IDR|CNY|CHF)';
  const startPatterns = [
    new RegExp(`^${currencyPattern}\\s*([\\d,]+(?:\\.\\d+)?)`, 'i'),
    new RegExp(`^${currencyPattern}([\\d,]+(?:\\.\\d+)?)`, 'i'),
  ];
  
  for (const pattern of startPatterns) {
    const match = cleaned.match(pattern);
    if (match) {
      let symbol = match[1];
      // Convert currency code to symbol if needed
      if (currencySymbolMap[symbol.toUpperCase()]) {
        symbol = currencySymbolMap[symbol.toUpperCase()];
      }
      const amount = parseFloat(match[2].replace(/,/g, ''));
      return { symbol, amount, currency: match[1].toUpperCase() };
    }
  }
  
  // Try to find currency at the end
  const endPatterns = [
    new RegExp(`([\\d,]+(?:\\.\\d+)?)\\s*${currencyPattern}`, 'i'),
    new RegExp(`([\\d,]+(?:\\.\\d+)?)${currencyPattern}`, 'i'),
  ];
  
  for (const pattern of endPatterns) {
    const match = cleaned.match(pattern);
    if (match) {
      let symbol = match[2];
      if (currencySymbolMap[symbol.toUpperCase()]) {
        symbol = currencySymbolMap[symbol.toUpperCase()];
      }
      const amount = parseFloat(match[1].replace(/,/g, ''));
      return { symbol, amount, currency: match[2].toUpperCase() };
    }
  }
  
  // Try to extract number if no currency symbol found
  const numberMatch = cleaned.match(/[\d,]+(?:\.\d+)?/);
  const amount = numberMatch ? parseFloat(numberMatch[0].replace(/,/g, '')) : 0;
  
  // Default to USD if no currency found
  return { symbol: '$', amount, currency: 'USD' };
}

/**
 * Convert price to Malaysian Ringgit (RM)
 */
export function convertToRM(priceString: string): number {
  const { symbol, amount, currency } = extractCurrency(priceString);
  
  // Try to get exchange rate by symbol first, then by currency code
  let rate = EXCHANGE_RATES[symbol];
  if (!rate && currency) {
    rate = EXCHANGE_RATES[currency.toUpperCase()];
  }
  
  // If still not found, try common variations
  if (!rate) {
    // Try lowercase currency code
    if (currency) {
      rate = EXCHANGE_RATES[currency.toLowerCase()];
    }
    // Try symbol variations (e.g., "Rp" vs "IDR")
    if (!rate) {
      const symbolVariations: Record<string, string[]> = {
        'Rp': ['IDR', 'Rp'],
        '₹': ['INR', '₹'],
        '¥': ['JPY', 'CNY'],
        '$': ['USD', '$'],
        '€': ['EUR', '€'],
        '£': ['GBP', '£'],
        '฿': ['THB', '฿'],
        '₱': ['PHP', '₱'],
        '₩': ['KRW', '₩'],
        '₫': ['VND', '₫'],
        '₽': ['RUB', '₽'],
      };
      
      if (symbolVariations[symbol]) {
        for (const variant of symbolVariations[symbol]) {
          if (EXCHANGE_RATES[variant]) {
            rate = EXCHANGE_RATES[variant];
            break;
          }
        }
      }
    }
  }
  
  // Default to USD if not found (conservative default) - but warn
  if (!rate) {
    console.warn(`Unknown currency: ${symbol} (${currency}). Using USD rate.`);
    rate = EXCHANGE_RATES['$'] || 4.7;
  }
  
  return amount * rate;
}

/**
 * Format price in Malaysian Ringgit
 */
export function formatRM(amount: number): string {
  return `RM ${Math.round(amount).toLocaleString('en-MY')}`;
}

/**
 * Convert and format price to RM
 */
export function convertAndFormatToRM(priceString: string): string {
  const amount = convertToRM(priceString);
  return formatRM(amount);
}

/**
 * Get currency symbol for a country/city
 */
export function getCurrencyForCity(cityName: string): string {
  const city = cityName.toLowerCase();
  
  // Map cities/countries to their currencies (comprehensive global coverage)
  const cityCurrencyMap: Record<string, string> = {
    // US cities
    'new york': 'USD', 'los angeles': 'USD', 'san francisco': 'USD', 'chicago': 'USD',
    'miami': 'USD', 'boston': 'USD', 'seattle': 'USD', 'usa': 'USD', 'united states': 'USD',
    
    // European cities (Eurozone)
    'paris': 'EUR', 'barcelona': 'EUR', 'madrid': 'EUR', 'rome': 'EUR', 'amsterdam': 'EUR',
    'berlin': 'EUR', 'vienna': 'EUR', 'lisbon': 'EUR', 'athens': 'EUR',
    'brussels': 'EUR', 'munich': 'EUR', 'frankfurt': 'EUR', 'milan': 'EUR', 'naples': 'EUR',
    'france': 'EUR', 'spain': 'EUR', 'italy': 'EUR', 'germany': 'EUR', 'netherlands': 'EUR',
    'belgium': 'EUR', 'greece': 'EUR', 'portugal': 'EUR', 'austria': 'EUR', 'finland': 'EUR',
    'ireland': 'EUR',
    
    // European cities (non-Euro)
    'london': 'GBP', 'edinburgh': 'GBP', 'glasgow': 'GBP', 'united kingdom': 'GBP', 'uk': 'GBP',
    'zurich': 'CHF', 'geneva': 'CHF', 'basel': 'CHF', 'switzerland': 'CHF',
    'warsaw': 'PLN', 'krakow': 'PLN', 'poland': 'PLN',
    'copenhagen': 'DKK', 'denmark': 'DKK',
    'stockholm': 'SEK', 'gothenburg': 'SEK', 'sweden': 'SEK',
    'oslo': 'NOK', 'norway': 'NOK',
    'budapest': 'HUF', 'hungary': 'HUF',
    'prague': 'CZK', 'czech republic': 'CZK',
    'bucharest': 'RON', 'romania': 'RON',
    'sofia': 'BGN', 'bulgaria': 'BGN',
    'zagreb': 'HRK', 'croatia': 'HRK',
    'kyiv': 'UAH', 'kiev': 'UAH', 'ukraine': 'UAH',
    'minsk': 'BYN', 'belarus': 'BYN',
    'reykjavik': 'ISK', 'iceland': 'ISK',
    
    // Asian cities
    'tokyo': 'JPY', 'osaka': 'JPY', 'kyoto': 'JPY', 'yokohama': 'JPY', 'japan': 'JPY',
    'seoul': 'KRW', 'busan': 'KRW', 'incheon': 'KRW', 'korea': 'KRW', 'south korea': 'KRW',
    'beijing': 'CNY', 'shanghai': 'CNY', 'guangzhou': 'CNY', 'shenzhen': 'CNY', 'hong kong': 'HKD',
    'macau': 'MOP', 'taipei': 'TWD', 'taiwan': 'TWD', 'china': 'CNY', 'singapore': 'SGD',
    'bangkok': 'THB', 'phuket': 'THB', 'chiang mai': 'THB', 'thailand': 'THB',
    'jakarta': 'IDR', 'medan': 'IDR', 'bali': 'IDR', 'yogyakarta': 'IDR', 'bandung': 'IDR',
    'surabaya': 'IDR', 'indonesia': 'IDR',
    'manila': 'PHP', 'cebu': 'PHP', 'philippines': 'PHP',
    'ho chi minh': 'VND', 'hanoi': 'VND', 'sa pa': 'VND', 'da nang': 'VND', 'vietnam': 'VND',
    'mumbai': 'INR', 'delhi': 'INR', 'bangalore': 'INR', 'chennai': 'INR', 'kolkata': 'INR',
    'hyderabad': 'INR', 'pune': 'INR', 'ahmedabad': 'INR', 'india': 'INR',
    'karachi': 'PKR', 'lahore': 'PKR', 'islamabad': 'PKR', 'pakistan': 'PKR',
    'dhaka': 'BDT', 'chittagong': 'BDT', 'bangladesh': 'BDT',
    'colombo': 'LKR', 'sri lanka': 'LKR',
    'kathmandu': 'NPR', 'nepal': 'NPR',
    'kabul': 'AFN', 'afghanistan': 'AFN',
    'male': 'MVR', 'maldives': 'MVR',
    'ulaanbaatar': 'MNT', 'mongolia': 'MNT',
    
    // Russia & Central Asia
    'moscow': 'RUB', 'st petersburg': 'RUB', 'sochi': 'RUB', 'kazan': 'RUB', 'novosibirsk': 'RUB',
    'yekaterinburg': 'RUB', 'russia': 'RUB',
    'almaty': 'KZT', 'astana': 'KZT', 'nur-sultan': 'KZT', 'kazakhstan': 'KZT',
    'tashkent': 'UZS', 'uzbekistan': 'UZS',
    'bishkek': 'KGS', 'kyrgyzstan': 'KGS',
    'dushanbe': 'TJS', 'tajikistan': 'TJS',
    'ashgabat': 'TMT', 'turkmenistan': 'TMT',
    
    // Middle East
    'dubai': 'AED', 'abu dhabi': 'AED', 'sharjah': 'AED', 'uae': 'AED', 'united arab emirates': 'AED',
    'riyadh': 'SAR', 'jeddah': 'SAR', 'mecca': 'SAR', 'medina': 'SAR', 'saudi arabia': 'SAR',
    'doha': 'QAR', 'qatar': 'QAR',
    'kuwait city': 'KWD', 'kuwait': 'KWD',
    'manama': 'BHD', 'bahrain': 'BHD',
    'muscat': 'OMR', 'oman': 'OMR',
    'amman': 'JOD', 'jordan': 'JOD',
    'tel aviv': 'ILS', 'jerusalem': 'ILS', 'israel': 'ILS',
    'beirut': 'LBP', 'lebanon': 'LBP',
    'tehran': 'IRR', 'iran': 'IRR',
    'baghdad': 'IQD', 'iraq': 'IQD',
    'sanaa': 'YER', 'yemen': 'YER',
    'istanbul': 'TRY', 'ankara': 'TRY', 'turkey': 'TRY',
    'cairo': 'EGP', 'alexandria': 'EGP', 'egypt': 'EGP',
    
    // Americas
    'toronto': 'CAD', 'vancouver': 'CAD', 'montreal': 'CAD', 'calgary': 'CAD', 'canada': 'CAD',
    'mexico city': 'MXN', 'cancun': 'MXN', 'guadalajara': 'MXN', 'mexico': 'MXN',
    'sao paulo': 'BRL', 'rio de janeiro': 'BRL', 'brasilia': 'BRL', 'brazil': 'BRL',
    'buenos aires': 'ARS', 'argentina': 'ARS',
    'santiago': 'CLP', 'chile': 'CLP',
    'bogota': 'COP', 'medellin': 'COP', 'colombia': 'COP',
    'lima': 'PEN', 'peru': 'PEN',
    'montevideo': 'UYU', 'uruguay': 'UYU',
    'caracas': 'VES', 'venezuela': 'VES',
    
    // Africa
    'cape town': 'ZAR', 'johannesburg': 'ZAR', 'durban': 'ZAR', 'south africa': 'ZAR',
    'lagos': 'NGN', 'abuja': 'NGN', 'nigeria': 'NGN',
    'nairobi': 'KES', 'kenya': 'KES',
    'addis ababa': 'ETB', 'ethiopia': 'ETB',
    'accra': 'GHS', 'ghana': 'GHS',
    'dar es salaam': 'TZS', 'tanzania': 'TZS',
    'kampala': 'UGX', 'uganda': 'UGX',
    'casablanca': 'MAD', 'rabat': 'MAD', 'morocco': 'MAD',
    'tunis': 'TND', 'tunisia': 'TND',
    'algiers': 'DZD', 'algeria': 'DZD',
    'dakar': 'XOF', 'senegal': 'XOF', 'ivory coast': 'XOF', 'mali': 'XOF', 'burkina faso': 'XOF',
    'yaounde': 'XAF', 'cameroon': 'XAF', 'gabon': 'XAF', 'congo': 'XAF', 'chad': 'XAF',
    
    // Oceania
    'sydney': 'AUD', 'melbourne': 'AUD', 'brisbane': 'AUD', 'perth': 'AUD', 'adelaide': 'AUD',
    'australia': 'AUD',
    'auckland': 'NZD', 'wellington': 'NZD', 'christchurch': 'NZD', 'new zealand': 'NZD',
    'suva': 'FJD', 'fiji': 'FJD',
    'port moresby': 'PGK', 'papua new guinea': 'PGK',
    'nuku\'alofa': 'TOP', 'tonga': 'TOP',
  };
  
  // Check for exact match or partial match
  for (const [key, currency] of Object.entries(cityCurrencyMap)) {
    if (city.includes(key) || key.includes(city)) {
      return currency;
    }
  }
  
  // Default to USD
  return 'USD';
}

