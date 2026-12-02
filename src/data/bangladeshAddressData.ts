export type DeliveryZoneType = 'inside-dhaka' | 'sub-dhaka' | 'outside-dhaka';

export interface BangladeshDistrict {
  name: string;
  thanas: string[];
}

export interface BangladeshDivision {
  name: string;
  districts: BangladeshDistrict[];
}

export interface LocationSearchResult {
  division: string;
  district: string;
  thana: string;
  zone: DeliveryZoneType;
}

export const BANGLADESH_DIVISIONS: BangladeshDivision[] = [
  {
    name: 'Dhaka',
    districts: [
      {
        name: 'Dhaka',
        thanas: [
          'Adabor',
          'Airport (Bimanbandar)',
          'Badda',
          'Banani',
          'Bangshal',
          'Bhashantek',
          'Bhatara (Bashundhara R/A)',
          'Cantonment',
          'Chawkbazar',
          'Dakshinkhan',
          'Darus Salam',
          'Demra',
          'Dhamrai',
          'Dhanmondi',
          'Dohar',
          'Gandaria',
          'Gulshan',
          'Hatirjheel',
          'Hazaribagh',
          'Jatrabari',
          'Kadamtali',
          'Kafrul',
          'Kalabagan',
          'Kamrangirchar',
          'Keraniganj Model',
          'Keraniganj South',
          'Khilgaon',
          'Khilkhet',
          'Kotwali',
          'Lalbagh',
          'Mirpur Model',
          'Mohammadpur',
          'Motijheel',
          'Mugda',
          'Nawabganj',
          'New Market',
          'Pallabi',
          'Paltan',
          'Ramna',
          'Rampura',
          'Rupnagar',
          'Sabujbagh',
          'Savar',
          'Shah Ali',
          'Shahbagh',
          'Shahjahanpur',
          'Sher-e-Bangla Nagar',
          'Shyampur',
          'Sutrapur',
          'Tejgaon',
          'Tejgaon Industrial Area',
          'Turag',
          'Uttara East',
          'Uttara West',
          'Uttarkhan',
          'Wari'
        ]
      },
      {
        name: 'Gazipur',
        thanas: [
          'Gazipur Sadar',
          'Tongi East',
          'Tongi West',
          'Kaliakair',
          'Kaliganj',
          'Kapasia',
          'Sreepur',
          'Basan',
          'Gacha',
          'Kashimpur',
          'Konabari',
          'Pubail'
        ]
      },
      {
        name: 'Narayanganj',
        thanas: [
          'Narayanganj Sadar',
          'Fatullah',
          'Siddhirganj',
          'Bandar',
          'Rupganj',
          'Sonargaon',
          'Araihazar'
        ]
      },
      {
        name: 'Narsingdi',
        thanas: [
          'Narsingdi Sadar',
          'Belabo',
          'Monohardi',
          'Palash',
          'Raipura',
          'Shibpur'
        ]
      },
      {
        name: 'Munshiganj',
        thanas: [
          'Munshiganj Sadar',
          'Gazaria',
          'Lohajang',
          'Sirajdikhan',
          'Sreenagar',
          'Tongibari'
        ]
      },
      {
        name: 'Manikganj',
        thanas: [
          'Manikganj Sadar',
          'Daulatpur',
          'Ghior',
          'Harirampur',
          'Saturia',
          'Shivalaya',
          'Singair'
        ]
      },
      {
        name: 'Tangail',
        thanas: [
          'Tangail Sadar',
          'Basail',
          'Bhuapur',
          'Delduar',
          'Dhanbari',
          'Ghatail',
          'Gopalpur',
          'Kalihati',
          'Madhupur',
          'Mirzapur',
          'Nagarpur',
          'Sakhipur'
        ]
      },
      {
        name: 'Kishoreganj',
        thanas: [
          'Kishoreganj Sadar',
          'Austagram',
          'Bajitpur',
          'Bhairab',
          'Hossainpur',
          'Itna',
          'Karimganj',
          'Katiadi',
          'Kuliarchar',
          'Mithamain',
          'Nikli',
          'Pakundia',
          'Tarail'
        ]
      },
      {
        name: 'Faridpur',
        thanas: [
          'Faridpur Sadar',
          'Alfadanga',
          'Bhanga',
          'Boalmari',
          'Charbhadrasan',
          'Madhukhali',
          'Nagarkanda',
          'Sadarpur',
          'Saltha'
        ]
      },
      {
        name: 'Gopalganj',
        thanas: [
          'Gopalganj Sadar',
          'Kashiani',
          'Kotalipara',
          'Muksudpur',
          'Tungipara'
        ]
      },
      {
        name: 'Madaripur',
        thanas: [
          'Madaripur Sadar',
          'Dasar',
          'Kalkini',
          'Rajoir',
          'Shibchar'
        ]
      },
      {
        name: 'Rajbari',
        thanas: [
          'Rajbari Sadar',
          'Baliakandi',
          'Goalandaghat',
          'Kalukhali',
          'Pangsha'
        ]
      },
      {
        name: 'Shariatpur',
        thanas: [
          'Shariatpur Sadar',
          'Bhedarganj',
          'Damudya',
          'Gosairhat',
          'Naria',
          'Shakhipur',
          'Zajira'
        ]
      }
    ]
  },
  {
    name: 'Chattogram',
    districts: [
      {
        name: 'Chattogram',
        thanas: [
          'Kotwali',
          'Panchlaish',
          'Khulshi',
          'Pahartali',
          'Halishahar',
          'Double Mooring',
          'Bandar',
          'Patenga',
          'Akbarshah',
          'Bayezid Bostami',
          'Bakalia',
          'Chandgaon',
          'Chawkbazar',
          'Sadarghat',
          'Karnaphuli',
          'EPZ',
          'Anwara',
          'Banshkhali',
          'Boalkhali',
          'Chandanaish',
          'Fatikchhari',
          'Hathazari',
          'Lohagara',
          'Mirsharai',
          'Patiya',
          'Rangunia',
          'Raozan',
          'Sandwip',
          'Satkania',
          'Sitakunda'
        ]
      },
      {
        name: "Cox's Bazar",
        thanas: [
          "Cox's Bazar Sadar",
          'Chakaria',
          'Eidgaon',
          'Kutubdia',
          'Maheshkhali',
          'Pekua',
          'Ramu',
          'Teknaf',
          'Ukhia'
        ]
      },
      {
        name: 'Cumilla',
        thanas: [
          'Cumilla Adarsha Sadar',
          'Cumilla Sadar Dakshin',
          'Barura',
          'Brahmanpara',
          'Burichang',
          'Chandina',
          'Chauddagram',
          'Daudkandi',
          'Debidwar',
          'Homna',
          'Laksam',
          'Lalmai',
          'Meghna',
          'Monohargonj',
          'Muradnagar',
          'Nangalkot',
          'Titas'
        ]
      },
      {
        name: 'Brahmanbaria',
        thanas: [
          'Brahmanbaria Sadar',
          'Akhaura',
          'Ashuganj',
          'Bancharampur',
          'Bijoynagar',
          'Kasba',
          'Nabinagar',
          'Nasirnagar',
          'Sarail'
        ]
      },
      {
        name: 'Chandpur',
        thanas: [
          'Chandpur Sadar',
          'Faridganj',
          'Haimchar',
          'Haziganj',
          'Kachua',
          'Matlab Dakshin',
          'Matlab Uttar',
          'Shahrasti'
        ]
      },
      {
        name: 'Feni',
        thanas: [
          'Feni Sadar',
          'Chhagalnaiya',
          'Daganbhuiyan',
          'Fulgazi',
          'Parshuram',
          'Sonagazi'
        ]
      },
      {
        name: 'Lakshmipur',
        thanas: [
          'Lakshmipur Sadar',
          'Kamalnagar',
          'Raipur',
          'Ramganj',
          'Ramgati'
        ]
      },
      {
        name: 'Noakhali',
        thanas: [
          'Noakhali Sadar',
          'Begumganj',
          'Chatkhil',
          'Companiganj',
          'Hatiya',
          'Kabirhat',
          'Senbagh',
          'Sonaimuri',
          'Subarnachar'
        ]
      },
      {
        name: 'Khagrachhari',
        thanas: [
          'Khagrachhari Sadar',
          'Dighinala',
          'Guimara',
          'Lakshmichhari',
          'Mahalchhari',
          'Manikchhari',
          'Matiranga',
          'Panchhari',
          'Ramgarh'
        ]
      },
      {
        name: 'Rangamati',
        thanas: [
          'Rangamati Sadar',
          'Bagaichhari',
          'Barkal',
          'Belaichhari',
          'Juraichhari',
          'Kaptai',
          'Kawkhali',
          'Langadu',
          'Naniarchar',
          'Rajasthali'
        ]
      },
      {
        name: 'Bandarban',
        thanas: [
          'Bandarban Sadar',
          'Alikadam',
          'Lama',
          'Naikhongchhari',
          'Rowangchhari',
          'Ruma',
          'Thanchi'
        ]
      }
    ]
  },
  {
    name: 'Rajshahi',
    districts: [
      {
        name: 'Rajshahi',
        thanas: [
          'Boalia',
          'Rajpara',
          'Motihar',
          'Shah Makhdum',
          'Chandrima',
          'Kashiadanga',
          'Katakhali',
          'Belpukur',
          'Damkura',
          'Karnahar',
          'Paba',
          'Bagha',
          'Bagmara',
          'Charghat',
          'Durgapur',
          'Godagari',
          'Mohanpur',
          'Puthia',
          'Tanore'
        ]
      },
      {
        name: 'Bogura',
        thanas: [
          'Bogura Sadar',
          'Adamdighi',
          'Dhunat',
          'Dhupchanchia',
          'Gabtali',
          'Kahaloo',
          'Nandigram',
          'Sariakandi',
          'Shajahanpur',
          'Sherpur',
          'Shibganj',
          'Sonatola'
        ]
      },
      {
        name: 'Pabna',
        thanas: [
          'Pabna Sadar',
          'Atgharia',
          'Bera',
          'Bhangura',
          'Chatmohar',
          'Faridpur',
          'Ishwardi',
          'Santhia',
          'Sujanagar'
        ]
      },
      {
        name: 'Sirajganj',
        thanas: [
          'Sirajganj Sadar',
          'Belkuchi',
          'Chauhali',
          'Kamarkhanda',
          'Kazipur',
          'Raiganj',
          'Shahjadpur',
          'Tarash',
          'Ullahpara'
        ]
      },
      {
        name: 'Natore',
        thanas: [
          'Natore Sadar',
          'Bagatipara',
          'Baraigram',
          'Gurudaspur',
          'Lalpur',
          'Naldanga',
          'Singra'
        ]
      },
      {
        name: 'Naogaon',
        thanas: [
          'Naogaon Sadar',
          'Atrai',
          'Badalgachhi',
          'Dhamoirhat',
          'Manda',
          'Mohadevpur',
          'Niamatpur',
          'Patnitala',
          'Porsha',
          'Raninagar',
          'Sapahar'
        ]
      },
      {
        name: 'Chapainawabganj',
        thanas: [
          'Chapainawabganj Sadar',
          'Bholahat',
          'Gomastapur',
          'Nachole',
          'Shibganj'
        ]
      },
      {
        name: 'Joypurhat',
        thanas: [
          'Joypurhat Sadar',
          'Akkelpur',
          'Kalai',
          'Khetlal',
          'Panchbibi'
        ]
      }
    ]
  },
  {
    name: 'Khulna',
    districts: [
      {
        name: 'Khulna',
        thanas: [
          'Khulna Sadar',
          'Sonadanga',
          'Khalishpur',
          'Daulatpur',
          'Khan Jahan Ali',
          'Harintana',
          'Labanchara',
          'Aranghata',
          'Batiaghata',
          'Dacope',
          'Dighalia',
          'Dumuria',
          'Koyra',
          'Paikgachha',
          'Phultala',
          'Rupsha',
          'Terokhada'
        ]
      },
      {
        name: 'Jashore',
        thanas: [
          'Jashore Sadar',
          'Abhaynagar',
          'Bagherpara',
          'Benapole Port',
          'Chaugachha',
          'Jhikargachha',
          'Keshabpur',
          'Manirampur',
          'Sharsha'
        ]
      },
      {
        name: 'Satkhira',
        thanas: [
          'Satkhira Sadar',
          'Assasuni',
          'Debhata',
          'Kalaroa',
          'Kaliganj',
          'Shyamnagar',
          'Tala'
        ]
      },
      {
        name: 'Kushtia',
        thanas: [
          'Kushtia Sadar',
          'Bheramara',
          'Daulatpur',
          'Khoksa',
          'Kumarkhali',
          'Mirpur'
        ]
      },
      {
        name: 'Jhenaidah',
        thanas: [
          'Jhenaidah Sadar',
          'Harinakunda',
          'Kaliganj',
          'Kotchandpur',
          'Maheshpur',
          'Shailkupa'
        ]
      },
      {
        name: 'Chuadanga',
        thanas: [
          'Chuadanga Sadar',
          'Alamdanga',
          'Damurhuda',
          'Jibannagar'
        ]
      },
      {
        name: 'Meherpur',
        thanas: [
          'Meherpur Sadar',
          'Gangni',
          'Mujibnagar'
        ]
      },
      {
        name: 'Magura',
        thanas: [
          'Magura Sadar',
          'Mohammadpur',
          'Shalikha',
          'Sreepur'
        ]
      },
      {
        name: 'Narail',
        thanas: [
          'Narail Sadar',
          'Kalia',
          'Lohagara'
        ]
      },
      {
        name: 'Bagerhat',
        thanas: [
          'Bagerhat Sadar',
          'Chitalmari',
          'Fakirhat',
          'Kachua',
          'Mollahat',
          'Mongla',
          'Morrelganj',
          'Rampal',
          'Sarankhola'
        ]
      }
    ]
  },
  {
    name: 'Barishal',
    districts: [
      {
        name: 'Barishal',
        thanas: [
          'Kotwali Model',
          'Airport',
          'Bandar',
          'Kawnia',
          'Agailjhara',
          'Babuganj',
          'Bakerganj',
          'Banaripara',
          'Gaurnadi',
          'Hizla',
          'Mehendiganj',
          'Muladi',
          'Wazirpur'
        ]
      },
      {
        name: 'Patuakhali',
        thanas: [
          'Patuakhali Sadar',
          'Bauphal',
          'Dashmina',
          'Dumki',
          'Galachipa',
          'Kalapara',
          'Kuakata',
          'Mirzaganj',
          'Rangabali'
        ]
      },
      {
        name: 'Bhola',
        thanas: [
          'Bhola Sadar',
          'Borhanuddin',
          'Char Fasson',
          'Daulatkhan',
          'Lalmohan',
          'Manpura',
          'Tazumuddin'
        ]
      },
      {
        name: 'Pirojpur',
        thanas: [
          'Pirojpur Sadar',
          'Bhandaria',
          'Indurkani',
          'Kawkhali',
          'Mathbaria',
          'Nazirpur',
          'Nesarabad (Swarupkati)'
        ]
      },
      {
        name: 'Jhalokati',
        thanas: [
          'Jhalokati Sadar',
          'Kathalia',
          'Nalchity',
          'Rajapur'
        ]
      },
      {
        name: 'Barguna',
        thanas: [
          'Barguna Sadar',
          'Amtali',
          'Bamna',
          'Betagi',
          'Patharghata',
          'Taltali'
        ]
      }
    ]
  },
  {
    name: 'Sylhet',
    districts: [
      {
        name: 'Sylhet',
        thanas: [
          'Kotwali',
          'Jalalabad',
          'Airport',
          'Shahporan',
          'Moglabazar',
          'South Surma',
          'Balaganj',
          'Beanibazar',
          'Bishwanath',
          'Companiganj',
          'Fenchuganj',
          'Golapganj',
          'Gowainghat',
          'Jaintiapur',
          'Kanaighat',
          'Osmani Nagar',
          'Zakiganj'
        ]
      },
      {
        name: 'Moulvibazar',
        thanas: [
          'Moulvibazar Sadar',
          'Barlekha',
          'Juri',
          'Kamalganj',
          'Kulaura',
          'Rajnagar',
          'Sreemangal'
        ]
      },
      {
        name: 'Habiganj',
        thanas: [
          'Habiganj Sadar',
          'Ajmiriganj',
          'Bahubal',
          'Baniyachong',
          'Chunarughat',
          'Lakhai',
          'Madhabpur',
          'Nabiganj',
          'Shayestaganj'
        ]
      },
      {
        name: 'Sunamganj',
        thanas: [
          'Sunamganj Sadar',
          'Bishwamvarpur',
          'Chhatak',
          'Derai',
          'Dharmapasha',
          'Dowarabazar',
          'Jagannathpur',
          'Jamalganj',
          'Madhyanagar',
          'Shantiganj',
          'Sulla',
          'Tahirpur'
        ]
      }
    ]
  },
  {
    name: 'Rangpur',
    districts: [
      {
        name: 'Rangpur',
        thanas: [
          'Rangpur Sadar',
          'Kotwali',
          'Tajhat',
          'Mahiganj',
          'Haragach',
          'Parshuram',
          'Hazirhat',
          'Badarganj',
          'Gangachhara',
          'Kaunia',
          'Mithapukur',
          'Pirgachha',
          'Pirganj',
          'Taraganj'
        ]
      },
      {
        name: 'Dinajpur',
        thanas: [
          'Dinajpur Sadar',
          'Birampur',
          'Birganj',
          'Biral',
          'Bochaganj',
          'Chirirbandar',
          'Fulbari',
          'Ghoraghat',
          'Hakimpur',
          'Kaharole',
          'Khansama',
          'Nawabganj',
          'Parbatipur'
        ]
      },
      {
        name: 'Gaibandha',
        thanas: [
          'Gaibandha Sadar',
          'Fulchhari',
          'Gobindaganj',
          'Palashbari',
          'Sadullapur',
          'Saghata',
          'Sundarganj'
        ]
      },
      {
        name: 'Kurigram',
        thanas: [
          'Kurigram Sadar',
          'Bhurungamari',
          'Char Rajibpur',
          'Chilmari',
          'Nageshwari',
          'Phulbari',
          'Rajarhat',
          'Raomari',
          'Ulipur'
        ]
      },
      {
        name: 'Lalmonirhat',
        thanas: [
          'Lalmonirhat Sadar',
          'Aditmari',
          'Hatibandha',
          'Kaliganj',
          'Patgram'
        ]
      },
      {
        name: 'Nilphamari',
        thanas: [
          'Nilphamari Sadar',
          'Dimla',
          'Domar',
          'Jaldhaka',
          'Kishoreganj',
          'Saidpur'
        ]
      },
      {
        name: 'Panchagarh',
        thanas: [
          'Panchagarh Sadar',
          'Atwari',
          'Boda',
          'Debiganj',
          'Tetulia'
        ]
      },
      {
        name: 'Thakurgaon',
        thanas: [
          'Thakurgaon Sadar',
          'Baliadangi',
          'Haripur',
          'Pirganj',
          'Ranisankail'
        ]
      }
    ]
  },
  {
    name: 'Mymensingh',
    districts: [
      {
        name: 'Mymensingh',
        thanas: [
          'Mymensingh Sadar',
          'Kotwali',
          'Bhaluka',
          'Dhobaura',
          'Fulbaria',
          'Gafargaon',
          'Gauripur',
          'Haluaghat',
          'Ishwarganj',
          'Muktagachha',
          'Nandail',
          'Phulpur',
          'Tarakanda',
          'Trishal'
        ]
      },
      {
        name: 'Jamalpur',
        thanas: [
          'Jamalpur Sadar',
          'Bakshiganj',
          'Dewanganj',
          'Islampur',
          'Madarganj',
          'Melandaha',
          'Sarishabari'
        ]
      },
      {
        name: 'Netrokona',
        thanas: [
          'Netrokona Sadar',
          'Atpara',
          'Barhatta',
          'Durgapur',
          'Kalmakanda',
          'Kendua',
          'Khaliajuri',
          'Madan',
          'Mohanganj',
          'Purbadhala'
        ]
      },
      {
        name: 'Sherpur',
        thanas: [
          'Sherpur Sadar',
          'Jhenaigati',
          'Nakla',
          'Nalitabari',
          'Sreebardi'
        ]
      }
    ]
  }
];

const SUB_DHAKA_THANAS = new Set([
  'Savar',
  'Keraniganj Model',
  'Keraniganj South',
  'Dhamrai',
  'Dohar',
  'Nawabganj'
]);

const SUB_DHAKA_DISTRICTS = new Set([
  'Gazipur',
  'Narayanganj',
  'Munshiganj',
  'Manikganj',
  'Narsingdi'
]);

export function detectDeliveryZone(district: string, thana: string): DeliveryZoneType {
  if (district === 'Dhaka') {
    return SUB_DHAKA_THANAS.has(thana) ? 'sub-dhaka' : 'inside-dhaka';
  }
  if (SUB_DHAKA_DISTRICTS.has(district)) {
    return 'sub-dhaka';
  }
  return 'outside-dhaka';
}

export const THANA_AREA_SUGGESTIONS: Record<string, string[]> = {
  Dhanmondi: ['Road 27', 'Road 15', 'Road 9/A', 'Shankar', 'Zigatola', 'Satmasjid Road'],
  'Bhatara (Bashundhara R/A)': [
    'Bashundhara R/A Block A',
    'Bashundhara R/A Block B',
    'Bashundhara R/A Block C',
    'Bashundhara R/A Block D',
    'Bashundhara R/A Block E',
    'Bashundhara R/A Block G',
    'Bashundhara R/A Block I',
    'Nadda'
  ],
  Gulshan: ['Gulshan 1', 'Gulshan 2', 'Niketan', 'Police Plaza Area'],
  Banani: ['Block B', 'Block C', 'Block E', 'Block F', 'Banani DOHS', 'Chairman Bari'],
  Mohammadpur: ['Adabor', 'Lalmatia', 'Tajmahal Road', 'Asad Avenue', 'Bosila', 'Japan Garden City'],
  Adabor: ['Adabor 10', 'Nobodoy Housing', 'Mansurabad', 'Baitul Aman Housing', 'Shyamoli'],
  'Mirpur Model': ['Mirpur 1', 'Mirpur 2', 'Mirpur 6', 'Mirpur 10', 'Paikpara', 'Monipur'],
  Pallabi: ['Mirpur 11', 'Mirpur 12', 'Mirpur DOHS', 'Kalshi'],
  'Uttara East': ['Sector 1', 'Sector 4', 'Sector 6', 'Sector 8', 'Azampur'],
  'Uttara West': ['Sector 3', 'Sector 5', 'Sector 7', 'Sector 9', 'Sector 10', 'Sector 11', 'Sector 13', 'Sector 14'],
  Badda: ['North Badda', 'Middle Badda', 'South Badda', 'Merul Badda', 'Aftabnagar'],
  Rampura: ['Banasree Block A-D', 'Banasree Block E-J', 'East Rampura', 'West Rampura'],
  Khilgaon: ['Taltola', 'Goran', 'Basabo', 'South Banasree'],
  Khilkhet: ['Nikunja 1', 'Nikunja 2', 'Lake City Concord', 'Khilkhet Bazar'],
  Tejgaon: ['Farmgate', 'Monipuripara', 'Kawran Bazar', 'Nakhalpara'],
  Motijheel: ['Dilkusha', 'Arambagh', 'Fakirapool', 'Kamalapur'],
  Paltan: ['Purana Paltan', 'Naya Paltan', 'Kakrail', 'Shantinagar'],
  Ramna: ['Bailey Road', 'Eskaton', 'Moghbazar', 'Siddheshwari'],
  Savar: ['Savar Bazar', 'Ashulia', 'EPZ / DEPZ', 'Hemayetpur', 'Jahangirnagar Gate'],
  'Gazipur Sadar': ['Joydebpur', 'Chowrasta', 'Board Bazar', 'Salna'],
  'Tongi East': ['Station Road', 'College Gate', 'Cherag Ali', 'Mill Gate']
};

export const GENERIC_AREA_SUGGESTIONS: string[] = [
  'Sadar Bazar',
  'Station Road',
  'College Road',
  'Main Road',
  'Housing Society',
  'Bus Stand Area'
];

export function getAreaSuggestionsForThana(thana: string): string[] {
  return THANA_AREA_SUGGESTIONS[thana] || GENERIC_AREA_SUGGESTIONS;
}

export function searchBangladeshLocations(query: string, limit = 10): LocationSearchResult[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const exactOrPrefix: LocationSearchResult[] = [];
  const partial: LocationSearchResult[] = [];

  for (const div of BANGLADESH_DIVISIONS) {
    for (const dist of div.districts) {
      for (const thana of dist.thanas) {
        const thanaLower = thana.toLowerCase();
        const distLower = dist.name.toLowerCase();
        const divLower = div.name.toLowerCase();
        const combined = `${thanaLower} ${distLower} ${divLower}`;

        if (!combined.includes(q)) continue;

        const item: LocationSearchResult = {
          division: div.name,
          district: dist.name,
          thana,
          zone: detectDeliveryZone(dist.name, thana)
        };

        if (thanaLower.startsWith(q) || distLower.startsWith(q)) {
          exactOrPrefix.push(item);
        } else {
          partial.push(item);
        }
      }
    }
  }

  return [...exactOrPrefix, ...partial].slice(0, limit);
}

export function findLocationByCityArea(cityArea: string): LocationSearchResult | null {
  const raw = (cityArea || '').trim().toLowerCase();
  if (!raw) return null;

  for (const div of BANGLADESH_DIVISIONS) {
    for (const dist of div.districts) {
      for (const thana of dist.thanas) {
        if (
          raw === `${thana.toLowerCase()}, ${dist.name.toLowerCase()}` ||
          raw.includes(thana.toLowerCase())
        ) {
          return {
            division: div.name,
            district: dist.name,
            thana,
            zone: detectDeliveryZone(dist.name, thana)
          };
        }
      }
    }
  }

  for (const div of BANGLADESH_DIVISIONS) {
    for (const dist of div.districts) {
      if (raw.includes(dist.name.toLowerCase())) {
        const defaultThana = dist.thanas[0] || `${dist.name} Sadar`;
        return {
          division: div.name,
          district: dist.name,
          thana: defaultThana,
          zone: detectDeliveryZone(dist.name, defaultThana)
        };
      }
    }
  }

  return null;
}
