export interface Store {
  id: number
  name: string
  markerLabel: string
  address: string
  phone: string
  whatsapp: string
  mapUrl?: string
  /** Optional store photo; omit to use placeholder */
  imageUrl?: string
  coordinates: [number, number]
  openingHours: string[]
}

/** Single source of truth for DE store locations (map + T&Cs). */
export const stores: Store[] = [
  {
    id: 1,
    name: 'Bagatelle Mall',
    markerLabel: 'Bagatelle Mall Shop',
    address: 'Bagatelle Mall',
    phone: '+230 468-8928',
    whatsapp: '+230 5919-3085',
    mapUrl:
      'https://maps.google.com/?cid=4236127799569432368&g_mp=CiVnb29nbGUubWFwcy5wbGFjZXMudjEuUGxhY2VzLkdldFBsYWNlEAEYASAB&hl=en&gl=MU&source=embed',
    coordinates: [57.496, -20.2248],
    imageUrl: '/images/storefronts/DB/DB.jpg',
    openingHours: [

      "Wed 30 Dec: 09:30 – 23:00",
      "Thu 31 Dec: 09:30 – 19:00",
      "Fri 01 Jan to Sat 02 Jan: Closed",
      "Normal Operations Resumed on Sun 03 Jan",
      "Mon to Thu: 09:30 – 20:30",
      "Fri & Sat: 09:30 – 22:00",
      "Sun & Public Holidays: 09:30 – 17:00",
    ],
  },
  {
    id: 2,
    name: 'Curepipe Arcade Salaffa',
    markerLabel: 'Curepipe Shop',
    address: 'Arcade Salaffa, Curepipe',
    phone: '+230 676-1302',
    whatsapp: '+230 5252-6711',
    mapUrl:
      'https://maps.google.com/?cid=737594575173818187&g_mp=CiVnb29nbGUubWFwcy5wbGFjZXMudjEuUGxhY2VzLkdldFBsYWNlEAEYASAB&hl=en&gl=MU&source=embed',
    coordinates: [57.5233, -20.3162],
    imageUrl: '/images/storefronts/DC/DC.jpg',
    openingHours: [
      // "Mon to Wed & Fri to Sat: 09:30 – 17:00",
      // "Thu: 09:30 – 13:00",
      // "Sun & Public Holidays: Closed"
      "Wed 30 Dec: 09:30 – 17:00",
      "Thu 31 Dec: 09:30 – 14:00",
      "Fri 01 Jan to Sun 03 Jan: Closed",
      "Normal Operations Resumed on Mon 04 Jan",
      "Mon to Wed & Fri to Sat: 09:30 – 17:00",
      "Thu: 09:30 – 13:00",
      "Sun & Public Holidays: Closed"
    ],
  },
  {
    id: 3,
    name: 'Coeur de Ville Flacq',
    markerLabel: 'Coeur de Ville Flacq Shop',
    address: 'Coeur de Ville, Flacq',
    phone: '+230 413-0822',
    whatsapp: '+230 5943-9678',
    mapUrl:
      'https://maps.google.com/?cid=4503788630288412466&g_mp=CiVnb29nbGUubWFwcy5wbGFjZXMudjEuUGxhY2VzLkdldFBsYWNlEAEYASAB&hl=en&gl=MU&source=embed',
    coordinates: [57.7236, -20.1848],
    imageUrl: '/images/storefronts/DF/DF.jpg',
    openingHours: [
      // "Mon to Thu: 10:00 – 19:00",
      // "Fri to Sat: 10:00 – 20:00",
      // "Sun & Public Holidays: 10:00 – 14:00"
      "Wed 30 Dec: 10:00 – 22:30",
      "Thu 31 Dec: 10:00 – 17:00",
      "Fri 01 Jan to Sat 02 Jan: Closed",
      "Normal Operations Resumed on Sun 03 Jan",
            "Mon to Thu: 10:00 – 19:00",
      "Fri to Sat: 10:00 – 20:00",
      "Sun & Public Holidays: 10:00 – 14:00"
    ],
  },
  {
    id: 4,
    name: 'Grand Baie La Croisette',
    markerLabel: 'Grand Baie La Croisette Shop',
    address: 'La Croisette, Grand Baie',
    phone: '+230 269-6180',
    whatsapp: '+230 5256-2818',
    mapUrl:
      'https://maps.google.com/?cid=6221938802532359996&g_mp=CiVnb29nbGUubWFwcy5wbGFjZXMudjEuUGxhY2VzLkdldFBsYWNlEAEYASAB&hl=en&gl=MU&source=embed',
    coordinates: [57.5792, -20.0222],
    imageUrl: '/images/storefronts/DG/DG.jpg',
    openingHours: [
     // "Mon to Thu: 09:30 – 19:30",
      // "Fri to Sat: 09:30 – 20:30",
      // "Sun & Public Holidays: 09:30 – 16:00"
      "Wed 30 Dec: 09:30 – 20:30",
      "Thu 31 Dec: 09:30 – 17:00",
      "Fri 01 Jan to Sat 02 Jan: Closed",
      "Normal Operations Resumed on Sun 03 Jan",
      "Mon to Thu: 09:30 – 19:30",
      "Fri to Sat: 09:30 – 20:30",
      "Sun & Public Holidays: 09:30 – 16:00"
    ],
  },
  {
    id: 5,
    name: 'Phoenix Le Valentina',
    markerLabel: 'Le Valentina Shop',
    address: 'Le Valentina, Phoenix',
    phone: '+230 606-5609',
    whatsapp: '+230 5919-3163',
    mapUrl:
      'https://maps.google.com/?cid=16370522324637172789&g_mp=CiVnb29nbGUubWFwcy5wbGFjZXMudjEuUGxhY2VzLkdldFBsYWNlEAEYASAB&hl=en&gl=MU&source=embed',
    coordinates: [57.4908, -20.2941],
    imageUrl: '/images/storefronts/DV/DV.jpg',
    openingHours: [

      " Wed 30 Dec: 09:30 – 22:30",
      "Thu 31 Dec: 09:30 – 17:00",
      "Fri 01 Jan to Sat 02 Jan: Closed",
      "Normal Operations Resumed on Sun 03 Jan",
      "Mon to Thu: 09:30 – 20:00",
      "Fri to Sat: 09:30 – 21:00",
      "Sun & Public Holidays: 09:30 – 15:00"
    ],
  },
  {
    id: 6,
    name: 'Port Louis La Chaussée',
    markerLabel: 'La Chaussée Shop',
    address: 'La Chaussée, Port Louis',
    phone: '+230 212-1820',
    whatsapp: '+230 5252-6724',
    mapUrl:
      'https://maps.google.com/?cid=5597454597796503857&g_mp=CiVnb29nbGUubWFwcy5wbGFjZXMudjEuUGxhY2VzLkdldFBsYWNlEAEYASAB&hl=en&gl=MU&source=embed',
    coordinates: [57.5012, -20.1636],
    imageUrl: '/images/storefronts/DP/DP.jpg',
    openingHours: [
      "Wed 30 Dec: 09:00 – 17:00",
      "Thu 31 Dec: 09:00 – 16:00",
      "Fri 01 Jan to Sun 03 Jan: Closed",
      "Normal Operations Resumed on Mon 04 Jan",
      "Mon to Fri: 09:00 – 17:00",
      "Sat: 09:00 – 14:00",
      "Sun & Public Holidays: Closed"

    ],
  },
  {
    id: 7,
    name: 'Rivière Noire Ruisseau Créole',
    markerLabel: 'Ruisseau Créole Shop',
    address: 'Ruisseau Créole, Rivière Noire',
    phone: '+230 484-0406',
    whatsapp: '+230 5862-7998',
    mapUrl:
      'https://maps.google.com/?cid=5865540276327401711&g_mp=CiVnb29nbGUubWFwcy5wbGFjZXMudjEuUGxhY2VzLkdldFBsYWNlEAEYASAB&hl=en&gl=MU&source=embed',
    coordinates: [57.3681, -20.3419],
    imageUrl: '/images/storefronts/DRC/DRC.jpg',
    openingHours: [
      "Wed 30 Dec: 09:30 – 17:00",
      "Thu 31 Dec: 09:30 – 16:00",
      "Fri 01 Jan to Sun 03 Jan: Closed",
      "Normal Operations Resumed on Mon 04 Jan",
      "Mon to Fri: 09:30 – 17:00",
      "Sat: 09:00 – 17:00",
      "Sun & Public Holidays: Closed"
    ],
  },
  // {
  //   id: 7,
  //   name: "Rivière Noire Ruisseau Créole",
  //   markerLabel: "Ruisseau Créole Shop",
  //   address: "Ruisseau Créole, Rivière Noire",
  //   phone: "+230 484-0406",
  //   whatsapp: "+230 5862-7998",
  //   mapUrl: "https://maps.google.com/?cid=5865540276327401711&g_mp=CiVnb29nbGUubWFwcy5wbGFjZXMudjEuUGxhY2VzLkdldFBsYWNlEAEYASAB&hl=en&gl=MU&source=embed",
  //   coordinates: [57.3681, -20.3419] as [number, number],
  //   imageUrl: "/images/storefronts/DRC/DRC.jpg",
  //   openingHours: [
  //     "Our shop is temporarily closed for renovation. Stay tuned for updates on our reopening date. We thank you for your understanding",
  //   ]
  // },
      {
    id: 11, 
    name: "Roche Bois",
    markerLabel: "Roche Bois Shop",
    address: "Dragon House, Pump Road, Roche Bois",
    phone: "+230 241-3127",
    whatsapp: "+230 5509-4094", 
    mapUrl: "https://maps.google.com/?cid=14871269533085756616",
    coordinates: [57.5063512, -20.1536325] as [number, number],
    imageUrl: "/images/storefronts/DH/DH.jpg", 
    openingHours: [
      "Thu 31 Dec: 08:15 – 12:00",
         "Fri 01 Jan to Wed 06 Jan: Closed",
      "Normal Operations Resumed on Thu 07 Jan",
      "Mon to Fri: 08:15 - 16:45",
      "Sat: 08:30 - 12:00",
      "Sun & Public Holidays: Closed",
    ],
  },
  {
    id: 9,
    name: 'Tribeca Mall',
    markerLabel: 'Tribeca Mall Shop',
    address: 'Tribeca Mall',
    phone: '+230 471-3049',
    whatsapp: '+230 5919-3295',
    mapUrl:
      'https://maps.google.com/?cid=11235405437059821535&g_mp=CiVnb29nbGUubWFwcy5wbGFjZXMudjEuUGxhY2VzLkdldFBsYWNlEAEYASAB&hl=en&gl=MU&source=embed',
    coordinates: [57.4893, -20.2293],
    imageUrl: '/images/storefronts/DT/DT.jpg',
    openingHours: [
      //  "Mon to Thu: 09:30 – 20:30",
      //  "Fri to Sat: 09:30 – 22:00",
      //  "Sun & Public Holidays: 09:30 – 17:00",
      "Wed 30 Dec: 09:30 – 23:00",
      "Thu 31 Dec: 09:30 – 17:00",
      "Fri 01 Jan to Sat 02 Jan: Closed",
      "Normal Operations Resumed on Sun 03 Jan",
       "Mon to Thu: 09:30 – 20:30",
       "Fri to Sat: 09:30 – 22:00",
       "Sun & Public Holidays: 09:30 – 17:00",
    ],
  },
]
