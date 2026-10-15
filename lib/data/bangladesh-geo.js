/**
 * Comprehensive Bangladesh Geographic Dataset
 * 8 Divisions, 64 Districts (Zila), and Upazilas with English and Bengali names.
 */

export const BANGLADESH_DIVISIONS = [
  {
    id: "dhaka",
    name: "Dhaka",
    bn_name: "ঢাকা",
    districts: [
      {
        id: "dhaka",
        name: "Dhaka",
        bn_name: "ঢাকা",
        upazilas: [
          { name: "Dhamrai", bn_name: "ধামরাই" },
          { name: "Dohar", bn_name: "দোহার" },
          { name: "Keraniganj", bn_name: "কেরানীগঞ্জ" },
          { name: "Nawabganj", bn_name: "নবাবগঞ্জ" },
          { name: "Savar", bn_name: "সাভার" },
          { name: "Mirpur", bn_name: "মিরপুর" },
          { name: "Uttara", bn_name: "উত্তরা" },
          { name: "Dhanmondi", bn_name: "ধানমন্ডি" },
          { name: "Gulshan", bn_name: "গুলশান" },
          { name: "Mohammadpur", bn_name: "মোহাম্মদপুর" },
          { name: "Badda", bn_name: "বাড্ডা" },
          { name: "Jatrabari", bn_name: "যাত্রাবাড়ী" },
          { name: "Motijheel", bn_name: "মতিঝিল" },
          { name: "Tejgaon", bn_name: "তেজগাঁও" }
        ]
      },
      {
        id: "gazipur",
        name: "Gazipur",
        bn_name: "গাজীপুর",
        upazilas: [
          { name: "Gazipur Sadar", bn_name: "গাজীপুর সদর" },
          { name: "Kaliakair", bn_name: "কালিয়াকৈর" },
          { name: "Kaliganj", bn_name: "কালীগঞ্জ" },
          { name: "Kapasia", bn_name: "কাপাসিয়া" },
          { name: "Sreepur", bn_name: "শ্রীপুর" },
          { name: "Tongi", bn_name: "টঙ্গী" }
        ]
      },
      {
        id: "narayanganj",
        name: "Narayanganj",
        bn_name: "নারায়ণগঞ্জ",
        upazilas: [
          { name: "Araihazar", bn_name: "আড়াইহাজার" },
          { name: "Bandar", bn_name: "বন্দর" },
          { name: "Narayanganj Sadar", bn_name: "নারায়ণগঞ্জ সদর" },
          { name: "Rupganj", bn_name: "রূপগঞ্জ" },
          { name: "Sonargaon", bn_name: "সোনারগাঁও" }
        ]
      },
      {
        id: "tangail",
        name: "Tangail",
        bn_name: "টাঙ্গাইল",
        upazilas: [
          { name: "Tangail Sadar", bn_name: "টাঙ্গাইল সদর" },
          { name: "Basail", bn_name: "বাসাইল" },
          { name: "Bhuapur", bn_name: "ভূঞাপুর" },
          { name: "Delduar", bn_name: "দেলদুয়ার" },
          { name: "Ghatail", bn_name: "ঘাটাইল" },
          { name: "Gopalpur", bn_name: "গোপালপুর" },
          { name: "Kalihati", bn_name: "কালিহাতী" },
          { name: "Madhupur", bn_name: "মধুপুর" },
          { name: "Mirzapur", bn_name: "মির্জাপুর" },
          { name: "Nagarpur", bn_name: "নাগরপুর" },
          { name: "Sakhipur", bn_name: "সখিপুর" },
          { name: "Dhanbari", bn_name: "ধনবাড়ী" }
        ]
      },
      {
        id: "narsingdi",
        name: "Narsingdi",
        bn_name: "নরসিংদী",
        upazilas: [
          { name: "Narsingdi Sadar", bn_name: "নরসিংদী সদর" },
          { name: "Belabo", bn_name: "বেলাবো" },
          { name: "Monohardi", bn_name: "মনোহরদী" },
          { name: "Palash", bn_name: "পলাশ" },
          { name: "Raipura", bn_name: "রায়পুরা" },
          { name: "Shibpur", bn_name: "শিবপুর" }
        ]
      },
      {
        id: "kishoreganj",
        name: "Kishoreganj",
        bn_name: "কিশোরগঞ্জ",
        upazilas: [
          { name: "Kishoreganj Sadar", bn_name: "কিশোরগঞ্জ সদর" },
          { name: "Austagram", bn_name: "অষ্টগ্রাম" },
          { name: "Bajitpur", bn_name: "বাজিতপুর" },
          { name: "Bhairab", bn_name: "ভৈরব" },
          { name: "Hossainpur", bn_name: "হোসেনপুর" },
          { name: "Itna", bn_name: "ইটনা" },
          { name: "Karimganj", bn_name: "করিমগঞ্জ" },
          { name: "Katiadi", bn_name: "কটিয়াদী" },
          { name: "Kuliarchar", bn_name: "কুলিয়ারচর" },
          { name: "Mithamain", bn_name: "মিঠামইন" },
          { name: "Nikli", bn_name: "নিকলী" },
          { name: "Pakundia", bn_name: "পাকুন্দিয়া" },
          { name: "Tarail", bn_name: "তাড়াইল" }
        ]
      },
      {
        id: "manikganj",
        name: "Manikganj",
        bn_name: "মানিকগঞ্জ",
        upazilas: [
          { name: "Manikganj Sadar", bn_name: "মানিকগঞ্জ সদর" },
          { name: "Daulatpur", bn_name: "দৌলতপুর" },
          { name: "Ghior", bn_name: "ঘিওরে" },
          { name: "Harirampur", bn_name: "হরিরামপুর" },
          { name: "Saturia", bn_name: "সাটুরিয়া" },
          { name: "Shivalaya", bn_name: "শিবালয়" },
          { name: "Singair", bn_name: "সিংগাইর" }
        ]
      },
      {
        id: "munshiganj",
        name: "Munshiganj",
        bn_name: "মুন্সীগঞ্জ",
        upazilas: [
          { name: "Munshiganj Sadar", bn_name: "মুন্সীগঞ্জ সদর" },
          { name: "Gazaria", bn_name: "গজারিয়া" },
          { name: "Lohajang", bn_name: "লৌহজং" },
          { name: "Sirajdikhan", bn_name: "সিরাজদিখান" },
          { name: "Sreenagar", bn_name: "শ্রীনগর" },
          { name: "Tongibari", bn_name: "টংগিবাড়ী" }
        ]
      },
      {
        id: "faridpur",
        name: "Faridpur",
        bn_name: "ফরিদপুর",
        upazilas: [
          { name: "Faridpur Sadar", bn_name: "ফরিদপুর সদর" },
          { name: "Alfadanga", bn_name: "আলফাডাঙ্গা" },
          { name: "Bhanga", bn_name: "ভাঙ্গা" },
          { name: "Boalmari", bn_name: "বোয়ালমারী" },
          { name: "Charbhadrasan", bn_name: "চরভদ্রাসন" },
          { name: "Madhukhali", bn_name: "মধুখালী" },
          { name: "Nagarkanda", bn_name: "নগরকান্দা" },
          { name: "Sadarpur", bn_name: "সদরপুর" },
          { name: "Saltha", bn_name: "সালথা" }
        ]
      },
      {
        id: "gopalganj",
        name: "Gopalganj",
        bn_name: "গোপালগঞ্জ",
        upazilas: [
          { name: "Gopalganj Sadar", bn_name: "গোপালগঞ্জ সদর" },
          { name: "Kashiani", bn_name: "কাশিয়ানী" },
          { name: "Kotalipara", bn_name: "কোটালীপাড়া" },
          { name: "Muksudpur", bn_name: "মুকসুদপুর" },
          { name: "Tungipara", bn_name: "টুঙ্গিপাড়া" }
        ]
      },
      {
        id: "madaripur",
        name: "Madaripur",
        bn_name: "মাদারীপুর",
        upazilas: [
          { name: "Madaripur Sadar", bn_name: "মাদারীপুর সদর" },
          { name: "Kalkini", bn_name: "কালকিনি" },
          { name: "Rajoir", bn_name: "রাজৈর" },
          { name: "Shibchar", bn_name: "শিবচর" },
          { name: "Dasar", bn_name: "ডাসার" }
        ]
      },
      {
        id: "rajbari",
        name: "Rajbari",
        bn_name: "রাজবাড়ী",
        upazilas: [
          { name: "Rajbari Sadar", bn_name: "রাজবাড়ী সদর" },
          { name: "Baliakandi", bn_name: "বালিয়াকান্দি" },
          { name: "Goalandaghat", bn_name: "গোয়ালন্দঘাট" },
          { name: "Pangsha", bn_name: "পাংশা" },
          { name: "Kalukhali", bn_name: "কালুখালী" }
        ]
      },
      {
        id: "shariatpur",
        name: "Shariatpur",
        bn_name: "শরীয়তপুর",
        upazilas: [
          { name: "Shariatpur Sadar", bn_name: "শরীয়তপুর সদর" },
          { name: "Bhedarganj", bn_name: "ভেদরগঞ্জ" },
          { name: "Damudya", bn_name: "ডামুড্যা" },
          { name: "Gosairhat", bn_name: "গোসাইরহাট" },
          { name: "Naria", bn_name: "নড়িয়া" },
          { name: "Zajira", bn_name: "জাজিরা" }
        ]
      }
    ]
  },
  {
    id: "chattogram",
    name: "Chattogram",
    bn_name: "চট্টগ্রাম",
    districts: [
      {
        id: "chattogram",
        name: "Chattogram",
        bn_name: "চট্টগ্রাম",
        upazilas: [
          { name: "Anwara", bn_name: "আনোয়ারা" },
          { name: "Banshkhali", bn_name: "বাঁশখালী" },
          { name: "Boalkhali", bn_name: "বোয়ালখালী" },
          { name: "Chandanaish", bn_name: "চন্দনাইশ" },
          { name: "Fatikchhari", bn_name: "ফটিকছড়ি" },
          { name: "Hathazari", bn_name: "হাটহাজারী" },
          { name: "Lohagara", bn_name: "লোহাগাড়া" },
          { name: "Mirsharai", bn_name: "মীরসরাই" },
          { name: "Patiya", bn_name: "পটিয়া" },
          { name: "Rangunia", bn_name: "রাঙ্গুনিয়া" },
          { name: "Raozan", bn_name: "রাউজান" },
          { name: "Sandwip", bn_name: "সন্দ্বীপ" },
          { name: "Satkania", bn_name: "সাতকানিয়া" },
          { name: "Sitakunda", bn_name: "সীতাকুণ্ড" },
          { name: "Karnaphuli", bn_name: "কর্ণফুলী" },
          { name: "Kotwali", bn_name: "কোতোয়ালী" },
          { name: "Panchlaish", bn_name: "পাঁচলাইশ" }
        ]
      },
      {
        id: "coxsbazar",
        name: "Cox's Bazar",
        bn_name: "কক্সবাজার",
        upazilas: [
          { name: "Cox's Bazar Sadar", bn_name: "কক্সবাজার সদর" },
          { name: "Chakaria", bn_name: "চকরিয়া" },
          { name: "Kutubdia", bn_name: "কুতুবদিয়া" },
          { name: "Maheshkhali", bn_name: "মহেশখালী" },
          { name: "Ramu", bn_name: "রামু" },
          { name: "Teknaf", bn_name: "টেকনাফ" },
          { name: "Ukhia", bn_name: "উখিয়া" },
          { name: "Pekua", bn_name: "পেকুয়া" },
          { name: "Eidgaon", bn_name: "ঈদগাঁও" }
        ]
      },
      {
        id: "cumilla",
        name: "Cumilla",
        bn_name: "কুমিল্লা",
        upazilas: [
          { name: "Cumilla Adarsha Sadar", bn_name: "কুমিল্লা আদর্শ সদর" },
          { name: "Cumilla Sadar Dakshin", bn_name: "কুমিল্লা সদর দক্ষিণ" },
          { name: "Barura", bn_name: "বরুড়া" },
          { name: "Brahmanpara", bn_name: "ব্রাহ্মণপাড়া" },
          { name: "Burichang", bn_name: "বুড়িচং" },
          { name: "Chandina", bn_name: "চান্দিনা" },
          { name: "Chouddagram", bn_name: "চৌদ্দগ্রাম" },
          { name: "Daudkandi", bn_name: "দাউদকান্দি" },
          { name: "Debidwar", bn_name: "দেবিদ্বার" },
          { name: "Homna", bn_name: "হোমনা" },
          { name: "Laksam", bn_name: "লাকসাম" },
          { name: "Monohorgonj", bn_name: "মনোহরগঞ্জ" },
          { name: "Meghna", bn_name: "মেঘনা" },
          { name: "Muradnagar", bn_name: "মুরাদনগর" },
          { name: "Nangalkot", bn_name: "নাঙ্গলকোট" },
          { name: "Titas", bn_name: "তিতাস" },
          { name: "Lalmai", bn_name: "লালমাই" }
        ]
      },
      {
        id: "brahmanbaria",
        name: "Brahmanbaria",
        bn_name: "ব্রাহ্মণবাড়িয়া",
        upazilas: [
          { name: "Brahmanbaria Sadar", bn_name: "ব্রাহ্মণবাড়িয়া সদর" },
          { name: "Ashuganj", bn_name: "আশুগঞ্জ" },
          { name: "Bancharampur", bn_name: "বাঞ্ছারামপুর" },
          { name: "Kasba", bn_name: "কসবা" },
          { name: "Nabinagar", bn_name: "নবীনগর" },
          { name: "Nasirnagar", bn_name: "নাসিরনগর" },
          { name: "Sarail", bn_name: "সরাইল" },
          { name: "Akhaura", bn_name: "আখাউড়া" },
          { name: "Bijoynagar", bn_name: "বিজয়নগর" }
        ]
      },
      {
        id: "chandpur",
        name: "Chandpur",
        bn_name: "চাঁদপুর",
        upazilas: [
          { name: "Chandpur Sadar", bn_name: "চাঁদপুর সদর" },
          { name: "Faridganj", bn_name: "ফরিদগঞ্জ" },
          { name: "Haimchar", bn_name: "হাইমচর" },
          { name: "Haziganj", bn_name: "হাজীগঞ্জ" },
          { name: "Kachua", bn_name: "কচুয়া" },
          { name: "Matlab Dakshin", bn_name: "মতলব দক্ষিণ" },
          { name: "Matlab Uttar", bn_name: "মতলব উত্তর" },
          { name: "Shahrasti", bn_name: "শাহরাস্তি" }
        ]
      },
      {
        id: "feni",
        name: "Feni",
        bn_name: "ফেনী",
        upazilas: [
          { name: "Feni Sadar", bn_name: "ফেনী সদর" },
          { name: "Chhagalnaiya", bn_name: "ছাগলনাইয়া" },
          { name: "Daganbhuiyan", bn_name: "দাগনভূঞা" },
          { name: "Parshuram", bn_name: "পরশুরাম" },
          { name: "Fulgazi", bn_name: "ফুলগাজী" },
          { name: "Sonagazi", bn_name: "সোনাগাজী" }
        ]
      },
      {
        id: "noakhali",
        name: "Noakhali",
        bn_name: "নোয়াখালী",
        upazilas: [
          { name: "Noakhali Sadar", bn_name: "নোয়াখালী সদর" },
          { name: "Begumganj", bn_name: "বেগমগঞ্জ" },
          { name: "Chatkhil", bn_name: "চাটখিল" },
          { name: "Companiganj", bn_name: "কোম্পানীগঞ্জ" },
          { name: "Hatiya", bn_name: "হাতিয়া" },
          { name: "Senbagh", bn_name: "সেনবাগ" },
          { name: "Sonaimuri", bn_name: "সোনাইমুড়ী" },
          { name: "Subarnachar", bn_name: "সুবর্ণচর" },
          { name: "Kabirhat", bn_name: "কবিরহাট" }
        ]
      },
      {
        id: "lakshmipur",
        name: "Lakshmipur",
        bn_name: "লক্ষ্মীপুর",
        upazilas: [
          { name: "Lakshmipur Sadar", bn_name: "লক্ষ্মীপুর সদর" },
          { name: "Raipur", bn_name: "রায়পুর" },
          { name: "Ramganj", bn_name: "রামগঞ্জ" },
          { name: "Ramgati", bn_name: "রামগতি" },
          { name: "Kamalnagar", bn_name: "কমলনগর" }
        ]
      },
      {
        id: "bandarban",
        name: "Bandarban",
        bn_name: "বান্দরবান",
        upazilas: [
          { name: "Bandarban Sadar", bn_name: "বান্দরবান সদর" },
          { name: "Alikadam", bn_name: "আলীকদম" },
          { name: "Naikhongchhari", bn_name: "নাইক্ষ্যংছড়ি" },
          { name: "Rowangchhari", bn_name: "রোয়াংছড়ি" },
          { name: "Ruma", bn_name: "রুমা" },
          { name: "Thanchi", bn_name: "থানচি" },
          { name: "Lama", bn_name: "লামা" }
        ]
      },
      {
        id: "khagrachhari",
        name: "Khagrachhari",
        bn_name: "খাগড়াছড়ি",
        upazilas: [
          { name: "Khagrachhari Sadar", bn_name: "খাগড়াছড়ি সদর" },
          { name: "Dighinala", bn_name: "দীঘিনালা" },
          { name: "Lakshmichhari", bn_name: "লক্ষ্মীছড়ি" },
          { name: "Mahalchhari", bn_name: "মহালছড়ি" },
          { name: "Manikchhari", bn_name: "মানিকছড়ি" },
          { name: "Matiranga", bn_name: "মাটিরাঙ্গা" },
          { name: "Panchhari", bn_name: "পানছড়ি" },
          { name: "Ramgarh", bn_name: "রামগড়" },
          { name: "Guimara", bn_name: "গুইমারা" }
        ]
      },
      {
        id: "rangamati",
        name: "Rangamati",
        bn_name: "রাঙ্গামাটি",
        upazilas: [
          { name: "Rangamati Sadar", bn_name: "রাঙ্গামাটি সদর" },
          { name: "Baghaichhari", bn_name: "বাঘাইছড়ি" },
          { name: "Barkal", bn_name: "বরকল" },
          { name: "Belaichhari", bn_name: "বিলাইছড়ি" },
          { name: "Juraichhari", bn_name: "জুরাইছড়ি" },
          { name: "Kaptai", bn_name: "কাপ্তাই" },
          { name: "Kawkhali", bn_name: "কাউখালী" },
          { name: "Langadu", bn_name: "লংগদু" },
          { name: "Naniarchar", bn_name: "নানিয়ারচর" },
          { name: "Rajasthali", bn_name: "রাজস্থলী" }
        ]
      }
    ]
  },
  {
    id: "rajshahi",
    name: "Rajshahi",
    bn_name: "রাজশাহী",
    districts: [
      {
        id: "rajshahi",
        name: "Rajshahi",
        bn_name: "রাজশাহী",
        upazilas: [
          { name: "Bagha", bn_name: "বাঘা" },
          { name: "Bagmara", bn_name: "বাগমারা" },
          { name: "Charghat", bn_name: "চারঘাট" },
          { name: "Durgapur", bn_name: "দুর্গাপুর" },
          { name: "Godagari", bn_name: "গোদাগাড়ী" },
          { name: "Mohanpur", bn_name: "মোহনপুর" },
          { name: "Paba", bn_name: "পবা" },
          { name: "Puthia", bn_name: "পুঠিয়া" },
          { name: "Tanore", bn_name: "তানোর" },
          { name: "Boalia", bn_name: "বোয়ালিয়া" },
          { name: "Rajpara", bn_name: "রাজপাড়া" }
        ]
      },
      {
        id: "bogra",
        name: "Bogra",
        bn_name: "বগুড়া",
        upazilas: [
          { name: "Bogra Sadar", bn_name: "বগুড়া সদর" },
          { name: "Adamdighi", bn_name: "আদমদীঘি" },
          { name: "Dhunat", bn_name: "ধুনট" },
          { name: "Dhupchanchia", bn_name: "দুপচাঁচিয়া" },
          { name: "Gabtali", bn_name: "গাবতলী" },
          { name: "Kahaloo", bn_name: "কাহালু" },
          { name: "Nandigram", bn_name: "নন্দীগ্রাম" },
          { name: "Sariakandi", bn_name: "সারিয়াকান্দি" },
          { name: "Shajahanpur", bn_name: "শাজাহানপুর" },
          { name: "Sherpur", bn_name: "শেরপুর" },
          { name: "Shibganj", bn_name: "শিবগঞ্জ" },
          { name: "Sonatola", bn_name: "সোনাতলা" }
        ]
      },
      {
        id: "pabna",
        name: "Pabna",
        bn_name: "পাবনা",
        upazilas: [
          { name: "Pabna Sadar", bn_name: "পাবনা সদর" },
          { name: "Atgharia", bn_name: "আটঘরিয়া" },
          { name: "Bera", bn_name: "বেড়া" },
          { name: "Bhangura", bn_name: "ভাঙ্গুড়া" },
          { name: "Chatmohar", bn_name: "চাটমোহর" },
          { name: "Faridpur", bn_name: "ফরিদপুর" },
          { name: "Ishwardi", bn_name: "ঈশ্বরদী" },
          { name: "Santhia", bn_name: "সাঁথিয়া" },
          { name: "Sujanagar", bn_name: "সুজানগর" }
        ]
      },
      {
        id: "sirajganj",
        name: "Sirajganj",
        bn_name: "সিরাজগঞ্জ",
        upazilas: [
          { name: "Sirajganj Sadar", bn_name: "সিরাজগঞ্জ সদর" },
          { name: "Belkuchi", bn_name: "বেলকুচি" },
          { name: "Chauhali", bn_name: "চৌহালী" },
          { name: "Kamarkhanda", bn_name: "কামারখন্দ" },
          { name: "Kazipur", bn_name: "কাজীপুর" },
          { name: "Raiganj", bn_name: "রায়গঞ্জ" },
          { name: "Shahjadpur", bn_name: "শাহজাদপুর" },
          { name: "Tarash", bn_name: "তাড়াশ" },
          { name: "Ullahpara", bn_name: "উল্লাপাড়া" }
        ]
      },
      {
        id: "naogaon",
        name: "Naogaon",
        bn_name: "নওগাঁ",
        upazilas: [
          { name: "Naogaon Sadar", bn_name: "নওগাঁ সদর" },
          { name: "Atrai", bn_name: "আত্রাই" },
          { name: "Badalgachhi", bn_name: "বদলগাছী" },
          { name: "Dhamoirhat", bn_name: "ধামইরহাট" },
          { name: "Manda", bn_name: "মান্দা" },
          { name: "Mohadevpur", bn_name: "মহাদেবপুর" },
          { name: "Niamatpur", bn_name: "নিয়ামতপুর" },
          { name: "Patnitala", bn_name: "পত্নীতলা" },
          { name: "Porsha", bn_name: "পোরশা" },
          { name: "Raninagar", bn_name: "রানীনগর" },
          { name: "Sapahar", bn_name: "সাপাহার" }
        ]
      },
      {
        id: "natore",
        name: "Natore",
        bn_name: "নাটোর",
        upazilas: [
          { name: "Natore Sadar", bn_name: "নাটোর সদর" },
          { name: "Bagatipara", bn_name: "বাগাতিপাড়া" },
          { name: "Baraigram", bn_name: "বড়াইগ্রাম" },
          { name: "Gurudaspur", bn_name: "গুরুদাসপুর" },
          { name: "Lalpur", bn_name: "লালপুর" },
          { name: "Singra", bn_name: "সিংড়া" },
          { name: "Naldanga", bn_name: "নলডাঙ্গা" }
        ]
      },
      {
        id: "chapai_nawabganj",
        name: "Chapai Nawabganj",
        bn_name: "চাঁপাইনবাবগঞ্জ",
        upazilas: [
          { name: "Chapai Nawabganj Sadar", bn_name: "চাঁপাইনবাবগঞ্জ সদর" },
          { name: "Bholahat", bn_name: "ভোলাহাট" },
          { name: "Gomastapur", bn_name: "গোমস্তাপুর" },
          { name: "Nachole", bn_name: "নাচোল" },
          { name: "Shibganj", bn_name: "শিবগঞ্জ" }
        ]
      },
      {
        id: "joypurhat",
        name: "Joypurhat",
        bn_name: "জয়পুরহাট",
        upazilas: [
          { name: "Joypurhat Sadar", bn_name: "জয়পুরহাট সদর" },
          { name: "Akkelpur", bn_name: "আক্কেলপুর" },
          { name: "Kalai", bn_name: "কালাই" },
          { name: "Khetlal", bn_name: "ক্ষেতলাল" },
          { name: "Panchbibi", bn_name: "পাঁচবিবি" }
        ]
      }
    ]
  },
  {
    id: "khulna",
    name: "Khulna",
    bn_name: "খুলনা",
    districts: [
      {
        id: "khulna",
        name: "Khulna",
        bn_name: "খুলনা",
        upazilas: [
          { name: "Batiaghata", bn_name: "বটিয়াঘাটা" },
          { name: "Dacope", bn_name: "দাকোপ" },
          { name: "Dumuria", bn_name: "ডুমুরিয়া" },
          { name: "Dighalia", bn_name: "দিঘলিয়া" },
          { name: "Koyra", bn_name: "কয়রা" },
          { name: "Paikgachha", bn_name: "পাইকগাছা" },
          { name: "Phultala", bn_name: "ফুলতলা" },
          { name: "Rupsha", bn_name: "রূপসা" },
          { name: "Terokhada", bn_name: "তেরখাদা" },
          { name: "Khalishpur", bn_name: "খালিশপুর" },
          { name: "Sonadanga", bn_name: "সোনাডাঙ্গা" }
        ]
      },
      {
        id: "jessore",
        name: "Jashore",
        bn_name: "যশোর",
        upazilas: [
          { name: "Jashore Sadar", bn_name: "যশোর সদর" },
          { name: "Abhaynagar", bn_name: "অভয়নগর" },
          { name: "Bagherpara", bn_name: "বাঘারপাড়া" },
          { name: "Chaugachha", bn_name: "চৌগাছা" },
          { name: "Jhikargachha", bn_name: "ঝিকরগাছা" },
          { name: "Keshabpur", bn_name: "কেশবপুর" },
          { name: "Manirampur", bn_name: "মণিরামপুর" },
          { name: "Sharsha", bn_name: "শার্শা" }
        ]
      },
      {
        id: "satkhira",
        name: "Satkhira",
        bn_name: "সাতক্ষীরা",
        upazilas: [
          { name: "Satkhira Sadar", bn_name: "সাতক্ষীরা সদর" },
          { name: "Assasuni", bn_name: "আশাশুনি" },
          { name: "Debhata", bn_name: "দেবহাটা" },
          { name: "Kalaroa", bn_name: "কলারোয়া" },
          { name: "Kaliganj", bn_name: "কালীগঞ্জ" },
          { name: "Shyamnagar", bn_name: "শ্যামনগর" },
          { name: "Tala", bn_name: "তালা" }
        ]
      },
      {
        id: "bagerhat",
        name: "Bagerhat",
        bn_name: "বাগেরহাট",
        upazilas: [
          { name: "Bagerhat Sadar", bn_name: "বাগেরহাট সদর" },
          { name: "Chitalmari", bn_name: "চিতলমারী" },
          { name: "Fakirhat", bn_name: "ফকিরহাট" },
          { name: "Kachua", bn_name: "কচুয়া" },
          { name: "Mollahat", bn_name: "মোল্লাহাট" },
          { name: "Mongla", bn_name: "মোংলা" },
          { name: "Morrelganj", bn_name: "মোরেলগঞ্জ" },
          { name: "Rampal", bn_name: "রামপাল" },
          { name: "Sarankhola", bn_name: "শরণখোলা" }
        ]
      },
      {
        id: "kushtia",
        name: "Kushtia",
        bn_name: "কুষ্টিয়া",
        upazilas: [
          { name: "Kushtia Sadar", bn_name: "কুষ্টিয়া সদর" },
          { name: "Bheramara", bn_name: "ভেড়ামারা" },
          { name: "Daulatpur", bn_name: "দৌলতপুর" },
          { name: "Khoksa", bn_name: "খোকসা" },
          { name: "Kumarkhali", bn_name: "কুমারখালী" },
          { name: "Mirpur", bn_name: "মিরপুর" }
        ]
      },
      {
        id: "jhenaidah",
        name: "Jhenaidah",
        bn_name: "ঝিনাইদহ",
        upazilas: [
          { name: "Jhenaidah Sadar", bn_name: "ঝিনাইদহ সদর" },
          { name: "Harinakunda", bn_name: "হরিণাকুণ্ডু" },
          { name: "Kaliganj", bn_name: "কালীগঞ্জ" },
          { name: "Kotchandpur", bn_name: "কোটচাঁদপুর" },
          { name: "Maheshpur", bn_name: "মহেশপুর" },
          { name: "Shailkupa", bn_name: "শৈলকুপা" }
        ]
      },
      {
        id: "chuadanga",
        name: "Chuadanga",
        bn_name: "চুয়াডাঙ্গা",
        upazilas: [
          { name: "Chuadanga Sadar", bn_name: "চুয়াডাঙ্গা সদর" },
          { name: "Alamdanga", bn_name: "আলমডাঙ্গা" },
          { name: "Damurhuda", bn_name: "দামুড়হুদা" },
          { name: "Jibannagar", bn_name: "জীবননগর" }
        ]
      },
      {
        id: "meherpur",
        name: "Meherpur",
        bn_name: "মেহেরপুর",
        upazilas: [
          { name: "Meherpur Sadar", bn_name: "মেহেরপুর সদর" },
          { name: "Gangni", bn_name: "গাংনী" },
          { name: "Mujibnagar", bn_name: "মুজিবনগর" }
        ]
      },
      {
        id: "magura",
        name: "Magura",
        bn_name: "মাগুরা",
        upazilas: [
          { name: "Magura Sadar", bn_name: "মাগুরা সদর" },
          { name: "Mohammadpur", bn_name: "মোহাম্মদপুর" },
          { name: "Shalikha", bn_name: "শালিখা" },
          { name: "Sreepur", bn_name: "শ্রীপুর" }
        ]
      },
      {
        id: "narail",
        name: "Narail",
        bn_name: "নড়াইল",
        upazilas: [
          { name: "Narail Sadar", bn_name: "নড়াইল সদর" },
          { name: "Kalia", bn_name: "কালিয়া" },
          { name: "Lohagara", bn_name: "লোহাগড়া" }
        ]
      }
    ]
  },
  {
    id: "barishal",
    name: "Barishal",
    bn_name: "বরিশাল",
    districts: [
      {
        id: "barishal",
        name: "Barishal",
        bn_name: "বরিশাল",
        upazilas: [
          { name: "Barishal Sadar", bn_name: "বরিশাল সদর" },
          { name: "Agailjhara", bn_name: "আগৈলঝাড়া" },
          { name: "Babuganj", bn_name: "বাবুগঞ্জ" },
          { name: "Bakerganj", bn_name: "বাকেরগঞ্জ" },
          { name: "Banaripara", bn_name: "বানারীপাড়া" },
          { name: "Gaurnadi", bn_name: "গৌরনদী" },
          { name: "Hizla", bn_name: "হিজলা" },
          { name: "Mehendiganj", bn_name: "মেহেন্দীগঞ্জ" },
          { name: "Muladi", bn_name: "মুলাদী" },
          { name: "Wazirpur", bn_name: "উজিরপুর" }
        ]
      },
      {
        id: "bhola",
        name: "Bhola",
        bn_name: "ভোলা",
        upazilas: [
          { name: "Bhola Sadar", bn_name: "ভোলা সদর" },
          { name: "Burhanuddin", bn_name: "বোরহানউদ্দিন" },
          { name: "Char Fasson", bn_name: "চরফ্যাশন" },
          { name: "Daulatkhan", bn_name: "দৌলতখান" },
          { name: "Lalmohan", bn_name: "লালমোহন" },
          { name: "Manpura", bn_name: "মনপুরা" },
          { name: "Tazumuddin", bn_name: "তজুমদ্দিন" }
        ]
      },
      {
        id: "patuakhali",
        name: "Patuakhali",
        bn_name: "পটুয়াখালী",
        upazilas: [
          { name: "Patuakhali Sadar", bn_name: "পটুয়াখালী সদর" },
          { name: "Bauphal", bn_name: "বাউফল" },
          { name: "Dashmina", bn_name: "দশমিনা" },
          { name: "Galachipa", bn_name: "গলাচিপা" },
          { name: "Kalapara", bn_name: "কলাপাড়া" },
          { name: "Mirzaganj", bn_name: "মির্জাগঞ্জ" },
          { name: "Rangabali", bn_name: "রাঙ্গাবালী" },
          { name: "Dumki", bn_name: "দুমকি" }
        ]
      },
      {
        id: "pirojpur",
        name: "Pirojpur",
        bn_name: "পিরোজপুর",
        upazilas: [
          { name: "Pirojpur Sadar", bn_name: "পিরোজপুর সদর" },
          { name: "Bhandaria", bn_name: "ভান্ডারিয়া" },
          { name: "Kawkhali", bn_name: "কাউখালী" },
          { name: "Mathbaria", bn_name: "মঠবাড়ীয়া" },
          { name: "Nazirpur", bn_name: "নাজিরপুর" },
          { name: "Nesarabad", bn_name: "নেছারাবাদ" },
          { name: "Zianagar", bn_name: "ইন্দুরকানী" }
        ]
      },
      {
        id: "barguna",
        name: "Barguna",
        bn_name: "বরগুনা",
        upazilas: [
          { name: "Barguna Sadar", bn_name: "বরগুনা সদর" },
          { name: "Amtali", bn_name: "আমতলী" },
          { name: "Bamna", bn_name: "বামনা" },
          { name: "Betagi", bn_name: "বেতাগী" },
          { name: "Patharghata", bn_name: "পাথরঘাটা" },
          { name: "Taltali", bn_name: "তালতলী" }
        ]
      },
      {
        id: "jhalokati",
        name: "Jhalokati",
        bn_name: "ঝালকাঠি",
        upazilas: [
          { name: "Jhalokati Sadar", bn_name: "ঝালকাঠি সদর" },
          { name: "Kathalia", bn_name: "কাঠালিয়া" },
          { name: "Nalchity", bn_name: "নলছিটি" },
          { name: "Rajapur", bn_name: "রাজাপুর" }
        ]
      }
    ]
  },
  {
    id: "sylhet",
    name: "Sylhet",
    bn_name: "সিলেট",
    districts: [
      {
        id: "sylhet",
        name: "Sylhet",
        bn_name: "সিলেট",
        upazilas: [
          { name: "Sylhet Sadar", bn_name: "সিলেট সদর" },
          { name: "Beanibazar", bn_name: "বিয়ানীবাজার" },
          { name: "Bishwanath", bn_name: "বিশ্বনাথ" },
          { name: "Companiganj", bn_name: "কোম্পানীগঞ্জ" },
          { name: "Fenchuganj", bn_name: "ফেঞ্চুগঞ্জ" },
          { name: "Golapganj", bn_name: "গোলাপগঞ্জ" },
          { name: "Gowainghat", bn_name: "গোয়াইনঘাট" },
          { name: "Jaintiapur", bn_name: "জৈন্তাপুর" },
          { name: "Kanaighat", bn_name: "কানাইঘাট" },
          { name: "Zakiganj", bn_name: "জকিগঞ্জ" },
          { name: "Dakshin Surma", bn_name: "দক্ষিণ সুরমা" },
          { name: "Osmani Nagar", bn_name: "ওসমানী নগর" }
        ]
      },
      {
        id: "moulvibazar",
        name: "Moulvibazar",
        bn_name: "মৌলভীবাজার",
        upazilas: [
          { name: "Moulvibazar Sadar", bn_name: "মৌলভীবাজার সদর" },
          { name: "Barlekha", bn_name: "বড়লেখা" },
          { name: "Juri", bn_name: "জুড়ী" },
          { name: "Kamalganj", bn_name: "কমলগঞ্জ" },
          { name: "Kulaura", bn_name: "কুলাউড়া" },
          { name: "Rajnagar", bn_name: "রাজনগর" },
          { name: "Sreemangal", bn_name: "শ্রীমঙ্গল" }
        ]
      },
      {
        id: "habiganj",
        name: "Habiganj",
        bn_name: "হবিগঞ্জ",
        upazilas: [
          { name: "Habiganj Sadar", bn_name: "হবিগঞ্জ সদর" },
          { name: "Ajmiriganj", bn_name: "আজমিরীগঞ্জ" },
          { name: "Bahubal", bn_name: "বাহুবল" },
          { name: "Baniyachong", bn_name: "বানিয়াচং" },
          { name: "Chunarughat", bn_name: "চুনারুঘাট" },
          { name: "Lakhai", bn_name: "লাখাই" },
          { name: "Madhabpur", bn_name: "মাধবপুর" },
          { name: "Nabiganj", bn_name: "নবীগঞ্জ" },
          { name: "Sayestaganj", bn_name: "শায়েস্তাগঞ্জ" }
        ]
      },
      {
        id: "sunamganj",
        name: "Sunamganj",
        bn_name: "সুনামগঞ্জ",
        upazilas: [
          { name: "Sunamganj Sadar", bn_name: "সুনামগঞ্জ সদর" },
          { name: "Bishwamvarpur", bn_name: "বিশ্বম্ভরপুর" },
          { name: "Chhatak", bn_name: "ছাতক" },
          { name: "Derai", bn_name: "দিরাই" },
          { name: "Dharampasha", bn_name: "ধর্মপাশা" },
          { name: "Dowarabazar", bn_name: "দোয়ারাবাজার" },
          { name: "Jagannathpur", bn_name: "জগন্নাথপুর" },
          { name: "Jamalganj", bn_name: "জামালগঞ্জ" },
          { name: "Sullah", bn_name: "শাল্লা" },
          { name: "Tahirpur", bn_name: "তাহিরপুর" },
          { name: "Shantiganj", bn_name: "শান্তিগঞ্জ" }
        ]
      }
    ]
  },
  {
    id: "rangpur",
    name: "Rangpur",
    bn_name: "রংপুর",
    districts: [
      {
        id: "rangpur",
        name: "Rangpur",
        bn_name: "রংপুর",
        upazilas: [
          { name: "Rangpur Sadar", bn_name: "রংপুর সদর" },
          { name: "Badarganj", bn_name: "বদরগঞ্জ" },
          { name: "Gangachhara", bn_name: "গঙ্গাচড়া" },
          { name: "Kaunia", bn_name: "কাউনিয়া" },
          { name: "Mithapukur", bn_name: "মিঠাপুকুর" },
          { name: "Pirgachha", bn_name: "পীরগাছা" },
          { name: "Pirganj", bn_name: "পীরগঞ্জ" },
          { name: "Taraganj", bn_name: "তারাগঞ্জ" }
        ]
      },
      {
        id: "dinajpur",
        name: "Dinajpur",
        bn_name: "দিনাজপুর",
        upazilas: [
          { name: "Dinajpur Sadar", bn_name: "দিনাজপুর সদর" },
          { name: "Birampur", bn_name: "বিরামপুর" },
          { name: "Birganj", bn_name: "বীরগঞ্জ" },
          { name: "Biral", bn_name: "বিরল" },
          { name: "Bochaganj", bn_name: "বোচাগঞ্জ" },
          { name: "Chirirbandar", bn_name: "চিরিরবন্দর" },
          { name: "Phulbari", bn_name: "ফুলবাড়ী" },
          { name: "Ghoraghat", bn_name: "ঘোড়াঘাট" },
          { name: "Hakimpur", bn_name: "হাকিমপুর" },
          { name: "Kaharole", bn_name: "কাহারোল" },
          { name: "Khansama", bn_name: "খানসামা" },
          { name: "Nawabganj", bn_name: "নবাবগঞ্জ" },
          { name: "Parbatipur", bn_name: "পার্বতীপুর" }
        ]
      },
      {
        id: "kurigram",
        name: "Kurigram",
        bn_name: "কুড়িগ্রাম",
        upazilas: [
          { name: "Kurigram Sadar", bn_name: "কুড়িগ্রাম সদর" },
          { name: "Bhurungamari", bn_name: "ভুরুঙ্গামারী" },
          { name: "Char Rajibpur", bn_name: "চর রাজিবপুর" },
          { name: "Chilmari", bn_name: "চিলমারী" },
          { name: "Phulbari", bn_name: "ফুলবাড়ী" },
          { name: "Nageshwari", bn_name: "নাগেশ্বরী" },
          { name: "Rajarhat", bn_name: "রাজারহাট" },
          { name: "Raomari", bn_name: "রৌমারী" },
          { name: "Ulipur", bn_name: "উলিপুর" }
        ]
      },
      {
        id: "gaibandha",
        name: "Gaibandha",
        bn_name: "গাইবান্ধা",
        upazilas: [
          { name: "Gaibandha Sadar", bn_name: "গাইবান্ধা সদর" },
          { name: "Phulchhari", bn_name: "ফুলছড়ি" },
          { name: "Gobindaganj", bn_name: "গোবিন্দগঞ্জ" },
          { name: "Palashbari", bn_name: "পলাশবাড়ী" },
          { name: "Sadullapur", bn_name: "সাদুল্লাপুর" },
          { name: "Saghata", bn_name: "সাঘাটা" },
          { name: "Sundarganj", bn_name: "সুন্দরগঞ্জ" }
        ]
      },
      {
        id: "nilphamari",
        name: "Nilphamari",
        bn_name: "নীলফামারী",
        upazilas: [
          { name: "Nilphamari Sadar", bn_name: "নীলফামারী সদর" },
          { name: "Dimla", bn_name: "ডিমলা" },
          { name: "Domar", bn_name: "ডোমার" },
          { name: "Jaldhaka", bn_name: "জলঢাকা" },
          { name: "Kishoreganj", bn_name: "কিশোরগঞ্জ" },
          { name: "Saidpur", bn_name: "সৈয়দপুর" }
        ]
      },
      {
        id: "panchagarh",
        name: "Panchagarh",
        bn_name: "পঞ্চগড়",
        upazilas: [
          { name: "Panchagarh Sadar", bn_name: "পঞ্চগড় সদর" },
          { name: "Atwari", bn_name: "আটোয়ারী" },
          { name: "Boda", bn_name: "বোদা" },
          { name: "Debiganj", bn_name: "দেবীগঞ্জ" },
          { name: "Tetulia", bn_name: "তেঁতুলিয়া" }
        ]
      },
      {
        id: "thakurgaon",
        name: "Thakurgaon",
        bn_name: "ঠাকুরগাঁও",
        upazilas: [
          { name: "Thakurgaon Sadar", bn_name: "ঠাকুরগাঁও সদর" },
          { name: "Baliadangi", bn_name: "বালিয়াডাঙ্গী" },
          { name: "Haripur", bn_name: "হরিপুর" },
          { name: "Pirganj", bn_name: "পীরগঞ্জ" },
          { name: "Ranisankail", bn_name: "রাণীশংকৈল" }
        ]
      },
      {
        id: "lalmonirhat",
        name: "Lalmonirhat",
        bn_name: "লালমনিরহাট",
        upazilas: [
          { name: "Lalmonirhat Sadar", bn_name: "লালমনিরহাট সদর" },
          { name: "Aditmari", bn_name: "আদিতমারী" },
          { name: "Hatibandha", bn_name: "হাতীবান্ধা" },
          { name: "Kaliganj", bn_name: "কালীগঞ্জ" },
          { name: "Patgram", bn_name: "পাটগ্রাম" }
        ]
      }
    ]
  },
  {
    id: "mymensingh",
    name: "Mymensingh",
    bn_name: "ময়মনসিংহ",
    districts: [
      {
        id: "mymensingh",
        name: "Mymensingh",
        bn_name: "ময়মনসিংহ",
        upazilas: [
          { name: "Mymensingh Sadar", bn_name: "ময়মনসিংহ সদর" },
          { name: "Bhaluka", bn_name: "ভালুকা" },
          { name: "Dhobaura", bn_name: "ধোবাউড়া" },
          { name: "Fulbaria", bn_name: "ফুলবাড়ীয়া" },
          { name: "Gafargaon", bn_name: "গফরগাঁও" },
          { name: "Gauripur", bn_name: "গৌরীপুর" },
          { name: "Haluaghat", bn_name: "হালুয়াঘাট" },
          { name: "Ishwarganj", bn_name: "ঈশ্বরগঞ্জ" },
          { name: "Muktagachha", bn_name: "মুক্তাগাছা" },
          { name: "Nandail", bn_name: "নান্দাইল" },
          { name: "Phulpur", bn_name: "ফুলপুর" },
          { name: "Trishal", bn_name: "ত্রিশাল" },
          { name: "Tara Khanda", bn_name: "তারাকান্দা" }
        ]
      },
      {
        id: "jamalpur",
        name: "Jamalpur",
        bn_name: "জামালপুর",
        upazilas: [
          { name: "Jamalpur Sadar", bn_name: "জামালপুর সদর" },
          { name: "Baksiganj", bn_name: "বকশীগঞ্জ" },
          { name: "Dewanganj", bn_name: "দেওয়ানগঞ্জ" },
          { name: "Islampur", bn_name: "ইসলামপুর" },
          { name: "Madarganj", bn_name: "মাদারগঞ্জ" },
          { name: "Melandaha", bn_name: "মেলান্দহ" },
          { name: "Sarishabari", bn_name: "সরিষাবাড়ী" }
        ]
      },
      {
        id: "netrokona",
        name: "Netrokona",
        bn_name: "নেত্রকোণা",
        upazilas: [
          { name: "Netrokona Sadar", bn_name: "নেত্রকোণা সদর" },
          { name: "Atpara", bn_name: "আটপাড়া" },
          { name: "Barhatta", bn_name: "বারহাট্টা" },
          { name: "Durgapur", bn_name: "দুর্গাপুর" },
          { name: "Khaliajuri", bn_name: "খালিয়াজুরী" },
          { name: "Kalmakanda", bn_name: "কলমাকান্দা" },
          { name: "Kendua", bn_name: "কেন্দুয়া" },
          { name: "Madan", bn_name: "মদন" },
          { name: "Mohanganj", bn_name: "মোহনগঞ্জ" },
          { name: "Purbadhala", bn_name: "পূর্বধলা" }
        ]
      },
      {
        id: "sherpur",
        name: "Sherpur",
        bn_name: "শেরপুর",
        upazilas: [
          { name: "Sherpur Sadar", bn_name: "শেরপুর সদর" },
          { name: "Jhenaigati", bn_name: "ঝিনাইগাতী" },
          { name: "Nakla", bn_name: "নকলা" },
          { name: "Nalitabari", bn_name: "নালিতাবাড়ী" },
          { name: "Sreebardi", bn_name: "শ্রীবরদী" }
        ]
      }
    ]
  }
];

export function getDivisions() {
  return BANGLADESH_DIVISIONS.map((d) => ({
    id: d.id,
    name: d.name,
    bn_name: d.bn_name,
    label: `${d.bn_name} (${d.name})`
  }));
}

export function getDistricts(divisionNameOrId) {
  if (!divisionNameOrId) return [];
  const div = BANGLADESH_DIVISIONS.find(
    (d) =>
      d.id.toLowerCase() === divisionNameOrId.toLowerCase() ||
      d.name.toLowerCase() === divisionNameOrId.toLowerCase() ||
      d.bn_name === divisionNameOrId
  );
  if (!div) return [];
  return div.districts.map((dst) => ({
    id: dst.id,
    name: dst.name,
    bn_name: dst.bn_name,
    label: `${dst.bn_name} (${dst.name})`
  }));
}

export function getUpazilas(districtNameOrId) {
  if (!districtNameOrId) return [];
  for (const div of BANGLADESH_DIVISIONS) {
    const dst = div.districts.find(
      (d) =>
        d.id.toLowerCase() === districtNameOrId.toLowerCase() ||
        d.name.toLowerCase() === districtNameOrId.toLowerCase() ||
        d.bn_name === districtNameOrId
    );
    if (dst) {
      return dst.upazilas.map((u) => ({
        name: u.name,
        bn_name: u.bn_name,
        label: `${u.bn_name} (${u.name})`
      }));
    }
  }
  return [];
}
