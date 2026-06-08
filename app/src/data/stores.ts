import type { PickupStore } from '../state/AppState'

/**
 * Real our grocery store data scraped from www.[removed] (2026-05).
 * Names + addresses are real. Opening hours are typical Grocery trading times — the locator
 * page does not expose hours, so these are representative defaults (not guaranteed accurate).
 */
export const STORES: PickupStore[] = [
  // === Hong Kong Island ===
  // Central & Western
  { id: 'hk-cen-1', name: '中環', nameEn: 'Central', region: 'Hong Kong Island', district: 'Central & Western', address: '香港皇后大道中84-90號華光勵精中心地庫', hours: '07:30 - 22:00' },
  { id: 'hk-cen-2', name: '上環', nameEn: 'Sheung Wan', region: 'Hong Kong Island', district: 'Central & Western', address: '香港皇后大道西2-12號地下', hours: '07:30 - 22:00' },
  { id: 'hk-cen-3', name: '寶翠園 (西寶城)', nameEn: 'Bel-air (Island West)', region: 'Hong Kong Island', district: 'Central & Western', address: '香港卑路乍街8號西寶城3樓', hours: '09:00 - 22:30' },
  { id: 'hk-cen-4', name: '西營盤', nameEn: 'Sai Ying Pun', region: 'Hong Kong Island', district: 'Central & Western', address: '香港西營盤第一街63-65號地下', hours: '07:30 - 22:00' },

  // Wan Chai
  { id: 'hk-wc-1', name: '銅鑼灣', nameEn: 'Causeway Bay', region: 'Hong Kong Island', district: 'Wan Chai', address: '香港銅鑼灣記利佐治街25-29號', hours: '08:00 - 22:30' },
  { id: 'hk-wc-2', name: '灣仔', nameEn: 'Wan Chai', region: 'Hong Kong Island', district: 'Wan Chai', address: '香港灣仔莊士敦道194-204號地庫', hours: '07:30 - 22:00' },
  { id: 'hk-wc-3', name: '跑馬地', nameEn: 'Happy Valley', region: 'Hong Kong Island', district: 'Wan Chai', address: '香港跑馬地載德街雅怡閣2-4號地下', hours: '07:30 - 22:00' },

  // Eastern
  { id: 'hk-e-1', name: '北角', nameEn: 'North Point', region: 'Hong Kong Island', district: 'Eastern', address: '香港北角英皇道338號華懋交易廣場二期地下', hours: '07:30 - 22:00' },
  { id: 'hk-e-2', name: '太古城', nameEn: 'Taikoo Shing', region: 'Hong Kong Island', district: 'Eastern', address: '香港太古城太古城道25號富山閣地下G15-G16及怡山閣地下G18號舖', hours: '08:00 - 22:30' },
  { id: 'hk-e-3', name: '康怡花園', nameEn: 'Kornhill', region: 'Hong Kong Island', district: 'Eastern', address: '香港鰂魚涌康怡花園第1期1室', hours: '07:30 - 22:00' },
  { id: 'hk-e-4', name: '小西灣', nameEn: 'Siu Sai Wan', region: 'Hong Kong Island', district: 'Eastern', address: '香港柴灣小西灣路小西灣邨小西灣廣場2樓211A', hours: '07:00 - 22:00' },
  { id: 'hk-e-5', name: '太安樓', nameEn: 'Tai On Building', region: 'Hong Kong Island', district: 'Eastern', address: '香港筲箕灣道57-87號太安樓地下G26-G31號舖', hours: '07:30 - 22:00' },

  // Southern
  { id: 'hk-s-1', name: '香港仔', nameEn: 'Aberdeen', region: 'Hong Kong Island', district: 'Southern', address: '香港香港仔成都道38號利港中心地庫A號舖', hours: '07:30 - 22:00' },
  { id: 'hk-s-2', name: '鴨脷洲', nameEn: 'Ap Lei Chau', region: 'Hong Kong Island', district: 'Southern', address: '香港鴨脷洲大街127-139號高寶閣地下', hours: '07:30 - 22:00' },
  { id: 'hk-s-3', name: '華富', nameEn: 'Wah Fu', region: 'Hong Kong Island', district: 'Southern', address: '香港華富村商場第一期120-140號', hours: '07:00 - 22:00' },

  // === Kowloon ===
  // Yau Tsim Mong
  { id: 'kln-ytm-1', name: '尖沙咀 (其士大廈)', nameEn: 'Tsim Sha Tsui (Chevalier House)', region: 'Kowloon', district: 'Yau Tsim Mong', address: '九龍尖沙咀漆咸道南45-51號其士大廈地下C號舖及部份D號舖', hours: '08:00 - 22:30' },
  { id: 'kln-ytm-2', name: '佐敦', nameEn: 'Jordan', region: 'Kowloon', district: 'Yau Tsim Mong', address: '九龍佐敦道26E號寶輝閣地下', hours: '07:30 - 22:00' },
  { id: 'kln-ytm-3', name: '太子', nameEn: 'Prince Edward', region: 'Kowloon', district: 'Yau Tsim Mong', address: '九龍太子道西388-390號地下', hours: '07:30 - 22:00' },
  { id: 'kln-ytm-4', name: '油麻地 (金漢大廈)', nameEn: 'Yau Ma Tei (Goldfield Building)', region: 'Kowloon', district: 'Yau Tsim Mong', address: '九龍彌敦道319號金漢大廈地庫', hours: '07:30 - 22:00' },
  { id: 'kln-ytm-5', name: '旺角 (柏宜中心)', nameEn: 'Mong Kok (Park-in Centre)', region: 'Kowloon', district: 'Yau Tsim Mong', address: '九龍旺角彌敦道771-775柏宜中心2號地舖及地庫', hours: '07:30 - 22:30' },
  { id: 'kln-ytm-6', name: '大角咀', nameEn: 'Tai Kok Tsui', region: 'Kowloon', district: 'Yau Tsim Mong', address: '九龍大角咀塘尾道52號地下', hours: '07:30 - 22:00' },

  // Sham Shui Po
  { id: 'kln-ssp-1', name: '深水埗', nameEn: 'Sham Shui Po', region: 'Kowloon', district: 'Sham Shui Po', address: '九龍深水埗福榮街520-530號地下', hours: '07:30 - 22:00' },
  { id: 'kln-ssp-2', name: '長沙灣 (昇悅居)', nameEn: 'Cheung Sha Wan (Serenade)', region: 'Kowloon', district: 'Sham Shui Po', address: '九龍長沙灣荔枝角道833號昇悅居購物商場1樓', hours: '07:30 - 22:00' },
  { id: 'kln-ssp-3', name: '美孚', nameEn: 'Mei Foo', region: 'Kowloon', district: 'Sham Shui Po', address: '九龍美孚新村第二期吉利徑39-45號7A舖', hours: '07:30 - 22:00' },
  { id: 'kln-ssp-4', name: '荔枝角', nameEn: 'Lai Chi Kok', region: 'Kowloon', district: 'Sham Shui Po', address: '九龍荔枝角道324-330號地下', hours: '07:30 - 22:00' },

  // Kowloon City
  { id: 'kln-kc-1', name: '九龍城 (獅子石道)', nameEn: 'Kowloon City (Lion Rock Road)', region: 'Kowloon', district: 'Kowloon City', address: '九龍九龍城獅子石道45 & 47號地下', hours: '07:30 - 22:00' },
  { id: 'kln-kc-2', name: '紅磡', nameEn: 'Hung Hom', region: 'Kowloon', district: 'Kowloon City', address: '九龍紅磡湖光街1-7號聯盛大廈地下10C-10G', hours: '07:30 - 22:00' },
  { id: 'kln-kc-3', name: '土瓜灣', nameEn: 'To Kwa Wan', region: 'Kowloon', district: 'Kowloon City', address: '九龍土瓜灣道331-361號昌景閣地下3, 4 及22 號舖', hours: '07:30 - 22:00' },

  // Wong Tai Sin
  { id: 'kln-wts-1', name: '黃大仙 (竹園廣場)', nameEn: 'Wong Tai Sin (Chuk Yuen Plaza)', region: 'Kowloon', district: 'Wong Tai Sin', address: '九龍竹園廣場1樓S101號', hours: '07:30 - 22:00' },
  { id: 'kln-wts-2', name: '彩虹邨', nameEn: 'Choi Hung Estate', region: 'Kowloon', district: 'Wong Tai Sin', address: '九龍彩虹村金碧樓地下5-9號', hours: '07:00 - 22:00' },
  { id: 'kln-wts-3', name: '慈雲山', nameEn: 'Tsz Wan Shan', region: 'Kowloon', district: 'Wong Tai Sin', address: '九龍慈雲山永發大廈地下', hours: '07:30 - 22:00' },

  // Kwun Tong
  { id: 'kln-kt-1', name: '觀塘 (宜安街)', nameEn: 'Kwun Tong (Yee On Street)', region: 'Kowloon', district: 'Kwun Tong', address: '九龍觀塘宜安街22-26號地下', hours: '07:30 - 22:00' },
  { id: 'kln-kt-2', name: '九龍灣 (麗晶花園)', nameEn: 'Kowloon Bay (Laguna City)', region: 'Kowloon', district: 'Kwun Tong', address: '九龍九龍灣麗晶花園21座地下C1號', hours: '07:00 - 22:00' },
  { id: 'kln-kt-3', name: '藍田 (匯景廣場)', nameEn: 'Lam Tin (Sceneway Garden)', region: 'Kowloon', district: 'Kwun Tong', address: '九龍藍田匯景道8號匯景廣場4樓2F號舖', hours: '07:30 - 22:00' },
  { id: 'kln-kt-4', name: '油塘 (鯉魚門廣場)', nameEn: 'Yau Tong (Lei Yue Mun Plaza)', region: 'Kowloon', district: 'Kwun Tong', address: '九龍油塘鯉魚門道鯉魚門廣場1樓123 & 124舖', hours: '07:30 - 22:00' },
  { id: 'kln-kt-5', name: '秀茂坪', nameEn: 'Sau Mau Ping', region: 'Kowloon', district: 'Kwun Tong', address: '九龍觀塘秀茂坪村秀茂坪購物商場1樓102舖', hours: '07:00 - 22:00' },

  // === New Territories ===
  // Sha Tin
  { id: 'nt-st-1', name: '沙田 (瑞峰花園)', nameEn: 'Sha Tin (Sui Fung Garden)', region: 'New Territories', district: 'Sha Tin', address: '新界沙田大圍瑞峰花園旭達商場13, 15-19號舖', hours: '07:30 - 22:00' },
  { id: 'nt-st-2', name: '禾輋', nameEn: 'Wo Che', region: 'New Territories', district: 'Sha Tin', address: '新界沙田禾輋村禾輋廣場二樓206B號舖', hours: '07:00 - 22:00' },
  { id: 'nt-st-3', name: '馬鞍山 (恒安村)', nameEn: 'Ma On Shan (Heng On Estate)', region: 'New Territories', district: 'Sha Tin', address: '新界馬鞍山恒安村恆安商場2號227-231舖', hours: '07:00 - 22:00' },
  { id: 'nt-st-4', name: '火炭', nameEn: 'Fo Tan', region: 'New Territories', district: 'Sha Tin', address: '新界沙田火炭山尾街18-24號沙田商業中心6-7號舖', hours: '07:30 - 22:00' },
  { id: 'nt-st-5', name: '大圍 (悅安)', nameEn: 'Tai Wai (Yuet On)', region: 'New Territories', district: 'Sha Tin', address: '新界大圍大圍道49-53號悅安大厦地下及地下1號舖', hours: '07:30 - 22:00' },

  // Tai Po
  { id: 'nt-tp-1', name: '大埔 (廣福道)', nameEn: 'Tai Po (Kwong Fuk Road)', region: 'New Territories', district: 'Tai Po', address: '新界大埔廣福道26-50號大埔大廈地下4-6號舖', hours: '07:30 - 22:00' },
  { id: 'nt-tp-2', name: '大埔廣場', nameEn: 'Tai Po Mega Mall', region: 'New Territories', district: 'Tai Po', address: '新界大埔安泰路1號大埔廣場二樓32號舖', hours: '09:00 - 22:30' },
  { id: 'nt-tp-3', name: '富善邨', nameEn: 'Fu Shin Estate', region: 'New Territories', district: 'Tai Po', address: '新界大埔富善邨富善商場2樓201號舖', hours: '07:00 - 22:00' },

  // Sai Kung
  { id: 'nt-sk-1', name: '將軍澳 (新都城三期)', nameEn: 'Tseung Kwan O (Metro City Phase 3)', region: 'New Territories', district: 'Sai Kung', address: '新界將軍澳新都城中心三期1樓132D, OSA 132D, 132E, 134A & 134B 舖', hours: '09:00 - 22:30' },
  { id: 'nt-sk-2', name: '將軍澳 (天晉滙)', nameEn: 'Tseung Kwan O (The Parkside Hub)', region: 'New Territories', district: 'Sai Kung', address: '新界將軍澳至善街19號天晉滙三期1樓103號', hours: '07:30 - 22:00' },
  { id: 'nt-sk-3', name: '西貢', nameEn: 'Sai Kung', region: 'New Territories', district: 'Sai Kung', address: '新界福民路42-56號西貢大廈地下8-10號舖', hours: '07:30 - 22:00' },
  { id: 'nt-sk-4', name: '翠塘花園', nameEn: 'Greenfield Garden', region: 'New Territories', district: 'Sai Kung', address: '新界西貢翠塘路1號翠塘花園地下1-9號', hours: '07:30 - 22:00' },

  // Tsuen Wan
  { id: 'nt-tw-1', name: '荃灣 (路德圍)', nameEn: 'Tsuen Wan (Luk Doi Wai)', region: 'New Territories', district: 'Tsuen Wan', address: '新界荃灣路德圍57-61號地下', hours: '07:30 - 22:00' },
  { id: 'nt-tw-2', name: '荃灣 (如心廣場)', nameEn: 'Tsuen Wan (Nina Mall)', region: 'New Territories', district: 'Tsuen Wan', address: '新界荃灣楊屋道8號如心廣場一期2樓222號舖', hours: '09:00 - 22:30' },
  { id: 'nt-tw-3', name: '荃灣 (樂悠居)', nameEn: 'Tsuen Wan (Larchwood)', region: 'New Territories', district: 'Tsuen Wan', address: '新界荃灣楊屋道138號樂悠居1樓20號舖', hours: '07:30 - 22:00' },
  { id: 'nt-tw-4', name: '深井', nameEn: 'Sham Tseng', region: 'New Territories', district: 'Tsuen Wan', address: '新界深井青山公路陳記商業大廈地下至2樓', hours: '07:30 - 22:00' },

  // Kwai Tsing
  { id: 'nt-kt-1', name: '葵芳廣場', nameEn: 'Kwai Fong Plaza', region: 'New Territories', district: 'Kwai Tsing', address: '新界葵涌興芳路177號葵芳廣場一樓116D號舖', hours: '07:30 - 22:00' },
  { id: 'nt-kt-2', name: '葵興 (新葵興廣場)', nameEn: 'Kwai Hing (Sun Kwai Hing Gardens)', region: 'New Territories', district: 'Kwai Tsing', address: '新界葵涌興芳道166-174號新葵興商場9-22, 26-34號', hours: '07:30 - 22:00' },
  { id: 'nt-kt-3', name: '青衣', nameEn: 'Tsing Yi', region: 'New Territories', district: 'Kwai Tsing', address: '新界青衣青衣村青衣商場2樓4號舖', hours: '07:00 - 22:00' },

  // Tuen Mun
  { id: 'nt-tm-1', name: '屯門 (置樂花園)', nameEn: 'Tuen Mun (Goodview Garden)', region: 'New Territories', district: 'Tuen Mun', address: '新界屯門置樂花園商場地下', hours: '07:30 - 22:00' },
  { id: 'nt-tm-2', name: '屯門時代廣場', nameEn: 'Tuen Mun Plaza', region: 'New Territories', district: 'Tuen Mun', address: '新界屯門時代廣場北翼L2樓1-21及24-28號舖', hours: '09:00 - 22:30' },
  { id: 'nt-tm-3', name: '蝴蝶邨', nameEn: 'Butterfly Estate', region: 'New Territories', district: 'Tuen Mun', address: '新界屯門蝴蝶村廣場3樓311號舖', hours: '07:00 - 22:00' },
  { id: 'nt-tm-4', name: '兆麟苑', nameEn: 'Siu Lun Court', region: 'New Territories', district: 'Tuen Mun', address: '新界屯門兆興里3號兆麟商埸地下13A號舖', hours: '07:30 - 22:00' },

  // Yuen Long
  { id: 'nt-yl-1', name: '元朗 (合益)', nameEn: 'Yuen Long (Ho Yuen)', region: 'New Territories', district: 'Yuen Long', address: '新界元朗合益道31-47號合益中心', hours: '07:30 - 22:00' },
  { id: 'nt-yl-2', name: '元朗 (萬金)', nameEn: 'Yuen Long (Man Kam)', region: 'New Territories', district: 'Yuen Long', address: '新界元朗水車館街28號萬金中心地下', hours: '07:30 - 22:00' },
  { id: 'nt-yl-3', name: '天水圍 (天晴)', nameEn: 'Tin Shui Wai (Tin Ching)', region: 'New Territories', district: 'Yuen Long', address: '新界天水圍天晴邨天晴商場地下6號舖', hours: '07:00 - 22:00' },
  { id: 'nt-yl-4', name: '天水圍 (天澤)', nameEn: 'Tin Shui Wai (Tin Chak)', region: 'New Territories', district: 'Yuen Long', address: '新界天水圍天澤商場2樓204號舖', hours: '07:30 - 22:00' },

  // North
  { id: 'nt-n-1', name: '上水名都', nameEn: 'Sheung Shui (Fortune City One)', region: 'New Territories', district: 'North', address: '新界上水上水名都中心第一層3, 15-21號舖和入口大堂', hours: '09:00 - 22:30' },
  { id: 'nt-n-2', name: '彩園', nameEn: 'Choi Yuen', region: 'New Territories', district: 'North', address: '新界上水彩園村彩園購物中心地下G6號舖', hours: '07:00 - 22:00' },
  { id: 'nt-n-3', name: '粉嶺中心', nameEn: 'Fanling Centre', region: 'New Territories', district: 'North', address: '新界粉嶺中心2期1樓243-244號', hours: '07:30 - 22:30' },
  { id: 'nt-n-4', name: '粉嶺 (祥華)', nameEn: 'Fanling (Sheung Wah)', region: 'New Territories', district: 'North', address: '新界粉嶺新運路38號祥華邨祥華商場二樓L210號舖', hours: '07:00 - 22:00' },
  { id: 'nt-n-5', name: '落馬洲口岸', nameEn: 'Lok Ma Chau Control Point', region: 'New Territories', district: 'North', address: '新界落馬州鐵路站1樓離境大堂132號舖', hours: '06:30 - 22:30' },

  // Islands
  { id: 'nt-i-1', name: '東涌 (逸東)', nameEn: 'Tung Chung (Yat Tung)', region: 'New Territories', district: 'Islands', address: '新界大嶼山東涌逸東商場1樓110舖', hours: '07:00 - 22:00' },
  { id: 'nt-i-2', name: '東涌 (迎東)', nameEn: 'Tung Chung (Ying Tung)', region: 'New Territories', district: 'Islands', address: '新界東涌迎東邨迎東商場地下4號舖', hours: '07:30 - 22:00' },
  { id: 'nt-i-3', name: '長洲', nameEn: 'Cheung Chau', region: 'New Territories', district: 'Islands', address: '新界長洲新興街89-91號1樓ABC座地下', hours: '08:00 - 22:00' },
  { id: 'nt-i-4', name: '坪洲', nameEn: 'Peng Chau', region: 'New Territories', district: 'Islands', address: '新界坪洲寶坪街12號嘉輝花園地下11-13, 15-16號舖', hours: '08:00 - 22:00' },
  { id: 'nt-i-5', name: '梅窩 (銀礦灣)', nameEn: 'Mui Wo (Silvermine Bay)', region: 'New Territories', district: 'Islands', address: '新界大嶼山梅窩銀灣道2號家樂閣地下', hours: '08:00 - 22:00' },
]

export const REGIONS = ['Hong Kong Island', 'Kowloon', 'New Territories'] as const

export const REGION_LABELS: Record<string, { zh: string; en: string }> = {
  'Hong Kong Island': { zh: '香港島', en: 'Hong Kong Island' },
  Kowloon: { zh: '九龍', en: 'Kowloon' },
  'New Territories': { zh: '新界', en: 'New Territories' },
}

/**
 * Approximate driving distance (km) from Sandy's home address
 * (1 Wang Kwong Road, Kowloon Bay — in Kwun Tong district) to the centroid
 * of each district. Used to rank pickup stores by proximity.
 */
export const DISTRICT_DISTANCE_KM_FROM_HOME: Record<string, number> = {
  'Kwun Tong': 1.5,
  'Wong Tai Sin': 3,
  'Kowloon City': 4.5,
  'Sai Kung': 6, // Tseung Kwan O cluster
  'Yau Tsim Mong': 7,
  Eastern: 8, // via Eastern Harbour Crossing
  'Sham Shui Po': 8.5,
  'Sha Tin': 10,
  'Wan Chai': 11,
  'Kwai Tsing': 13,
  'Central & Western': 13.5,
  'Tsuen Wan': 16,
  Southern: 17,
  'Tai Po': 18,
  North: 22,
  'Tuen Mun': 25,
  'Yuen Long': 26,
  Islands: 35,
}

/**
 * District distances from Sandy's work in Central
 * (Central & Western district — a typical CBD office anchor).
 */
export const DISTRICT_DISTANCE_KM_FROM_WORK: Record<string, number> = {
  'Central & Western': 0.5,
  'Wan Chai': 3,
  Eastern: 7,
  Southern: 5,
  'Yau Tsim Mong': 4, // across the harbour, MTR
  'Sham Shui Po': 6,
  'Kowloon City': 7.5,
  'Kwun Tong': 10,
  'Wong Tai Sin': 9,
  'Sai Kung': 14,
  'Sha Tin': 12,
  'Kwai Tsing': 11,
  'Tsuen Wan': 14,
  'Tai Po': 21,
  North: 27,
  'Tuen Mun': 28,
  'Yuen Long': 28,
  Islands: 30,
}

/**
 * District distances from a "current location" anchor — Tsim Sha Tsui
 * (Yau Tsim Mong, Kowloon waterfront), the canonical out-and-about spot.
 */
export const DISTRICT_DISTANCE_KM_FROM_CURRENT: Record<string, number> = {
  'Yau Tsim Mong': 0.5,
  'Sham Shui Po': 3,
  'Kowloon City': 3.5,
  'Wong Tai Sin': 5,
  'Wan Chai': 4, // across the harbour
  'Central & Western': 5,
  'Kwun Tong': 7,
  Eastern: 8,
  'Sai Kung': 11,
  Southern: 10,
  'Kwai Tsing': 8,
  'Sha Tin': 9,
  'Tsuen Wan': 11,
  'Tai Po': 17,
  North: 23,
  'Tuen Mun': 22,
  'Yuen Long': 22,
  Islands: 28,
}

/** Three anchor modes the user can rank pickup stores by. */
export type ProximityMode = 'home' | 'work' | 'current'

export const PROXIMITY_DISTANCE_MAP: Record<ProximityMode, Record<string, number>> = {
  home: DISTRICT_DISTANCE_KM_FROM_HOME,
  work: DISTRICT_DISTANCE_KM_FROM_WORK,
  current: DISTRICT_DISTANCE_KM_FROM_CURRENT,
}

/* ───────────────────────────────────────────────────────────────────────────
 * Per-store stock simulation
 *
 * Demo-only: each store deterministically "misses" some items in the cart so
 * the user can see the Click & Collect availability warning + substitute /
 * proceed dialog. The hash is stable across reloads.
 * ──────────────────────────────────────────────────────────────────────── */

function hashStr(s: string): number {
  let h = 5381
  for (let i = 0; i < s.length; i++) {
    h = (h << 5) + h + s.charCodeAt(i)
    h = h | 0 // force 32-bit
  }
  return Math.abs(h)
}

/**
 * Stores that always have everything in stock. We anchor this to the closest
 * store under the default home proximity (Kowloon Bay Laguna) so the
 * recommended pickup never shows a warning — the simulation only "fails"
 * when the user goes farther afield.
 */
export const ALWAYS_IN_STOCK_STORE_IDS = new Set<string>(['kln-kt-2'])

/** Returns true if `itemKey` is unavailable at `storeId`. */
export function isItemMissingAtStore(storeId: string, itemKey: string): boolean {
  if (ALWAYS_IN_STOCK_STORE_IDS.has(storeId)) return false
  // ~1-in-5 stock-out per (store, item) pairing — enough to show the demo flow
  // without making most stores look catastrophically empty.
  return hashStr(storeId + '::' + itemKey) % 5 === 0
}

/** Returns the subset of `cartKeys` that are out of stock at `storeId`. */
export function getMissingItemsAtStore(storeId: string, cartKeys: string[]): string[] {
  return cartKeys.filter((k) => isItemMissingAtStore(storeId, k))
}

export const DISTRICT_LABELS: Record<string, { zh: string; en: string }> = {
  'Central & Western': { zh: '中西區', en: 'Central & Western' },
  'Wan Chai': { zh: '灣仔區', en: 'Wan Chai' },
  Eastern: { zh: '東區', en: 'Eastern' },
  Southern: { zh: '南區', en: 'Southern' },
  'Yau Tsim Mong': { zh: '油尖旺區', en: 'Yau Tsim Mong' },
  'Sham Shui Po': { zh: '深水埗區', en: 'Sham Shui Po' },
  'Kowloon City': { zh: '九龍城區', en: 'Kowloon City' },
  'Wong Tai Sin': { zh: '黃大仙區', en: 'Wong Tai Sin' },
  'Kwun Tong': { zh: '觀塘區', en: 'Kwun Tong' },
  'Sha Tin': { zh: '沙田區', en: 'Sha Tin' },
  'Tai Po': { zh: '大埔區', en: 'Tai Po' },
  'Sai Kung': { zh: '西貢區', en: 'Sai Kung' },
  'Tsuen Wan': { zh: '荃灣區', en: 'Tsuen Wan' },
  'Kwai Tsing': { zh: '葵青區', en: 'Kwai Tsing' },
  'Tuen Mun': { zh: '屯門區', en: 'Tuen Mun' },
  'Yuen Long': { zh: '元朗區', en: 'Yuen Long' },
  North: { zh: '北區', en: 'North' },
  Islands: { zh: '離島區', en: 'Islands' },
}
