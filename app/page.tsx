'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  motion,
  useScroll,
  useSpring,
  AnimatePresence,
} from 'framer-motion';
import Lenis from 'lenis';
import {
  Heart,
  ArrowLeft,
  Film,
  Play,
  Pause,
  RotateCcw,
  X,
  Download,
  Smartphone,
  Monitor,
  CheckCircle2,
} from 'lucide-react';

type Lang = 'hi' | 'en' | 'bho';
type OrientationMode = 'horizontal' | 'vertical';

interface StoryBeat {
  id: number;
  images: [number] | [number, number];
  topEmoji: string;
  frameFlower: string;
  secondaryFlower: string;
  frameStyle: 'sunset' | 'berry' | 'peach';
  topicColor: string;
  topicBg: string;
  cinemaFilter: string;
  cinemaMotion: {
    scale: [number, number];
    x: [number, number];
    y: [number, number];
  };
  defaultReaction: string;
  reactions: string[];
  text: Record<Lang, { era: string; title: string; storyText: string }>;
}

interface BurstEffect {
  id: number;
  x: number;
  y: number;
  emoji: string;
}

const CLICK_FLOWERS = ['🌸', '🌷', '🌺', '💖', '🌹', '😂'];

const FALLING_BLOSSOMS = [
  { left: '6%', duration: 3.2, delay: 0, drift: 12, size: 'text-2xl' },
  { left: '18%', duration: 3.7, delay: 0.8, drift: -14, size: 'text-3xl' },
  { left: '30%', duration: 3.0, delay: 1.5, drift: 10, size: 'text-2xl' },
  { left: '42%', duration: 3.5, delay: 0.4, drift: -12, size: 'text-3xl' },
  { left: '54%', duration: 3.1, delay: 1.2, drift: 14, size: 'text-2xl' },
  { left: '66%', duration: 3.6, delay: 1.9, drift: -10, size: 'text-3xl' },
  { left: '78%', duration: 2.9, delay: 0.6, drift: 12, size: 'text-2xl' },
  { left: '90%', duration: 3.4, delay: 1.3, drift: -14, size: 'text-3xl' },
];

const HERO_COPY: Record<
  Lang,
  {
    badge: string;
    heading: string;
    subtitle: string;
    scrollHint: string;
    videoBtn: string;
    exportBtn: string;
  }
> = {
  hi: {
    badge: '🌸 बचपन से आज तक • प्रीति की कहानी 🌷',
    heading: 'ये कहानी है एक ऐसी लड़की की...',
    subtitle:
      'सुनने में नाम जितना प्यारा और शांत लगता है ना... बचपन से ही वो काफी शरारती और बेफिक्र थी!',
    scrollHint: 'धीरे-धीरे नीचे स्क्रॉल करें ↓',
    videoBtn: '40 सेकंड का ऑटो सिनेमैटिक वीडियो देखें',
    exportBtn: 'सभी 15 क्लिप्स को 40s MP4 में सेव करें',
  },
  en: {
    badge: '🌸 Childhood to Now • Priti’s Story 🌷',
    heading: 'This is the story of a girl...',
    subtitle:
      'As sweet and calm as the name sounds... she was quite mischievous and carefree right from childhood!',
    scrollHint: 'Scroll slowly to begin ↓',
    videoBtn: 'Watch 40s Auto Cinematic Video',
    exportBtn: 'Save All 15 Clips as 40s MP4',
  },
  bho: {
    badge: '🌸 बचपन से आज ले • प्रीति के कहानी 🌷',
    heading: 'ई एगो अइसन लइकी के कहानी ह...',
    subtitle:
      'सुनला में नाम जेतना पियार आ शांत लागेला ना... बचपन से ऊ ओतने शरारती आ बेफिक्र रहली!',
    scrollHint: 'धीरे-धीरे नीचे स्क्रॉल करीं ↓',
    videoBtn: '40 सेकंड के ऑटो सिनेमैटिक वीडियो देखीं',
    exportBtn: 'सभ 15 क्लिप के 40s MP4 में सेव करीं',
  },
};

const STORY_BEATS: StoryBeat[] = [
  {
    id: 1,
    images: [48, 53],
    topEmoji: '🌸',
    frameFlower: '🌸',
    secondaryFlower: '🌷',
    frameStyle: 'sunset',
    topicColor: '#be185d',
    topicBg: '#FFC8DF',
    cinemaFilter: 'saturate(1.12) contrast(1.03) brightness(1.03)',
    cinemaMotion: { scale: [1.02, 1.12], x: [-8, 10], y: [-5, 6] },
    defaultReaction: '😊',
    reactions: ['😊', '🌸', '😂', '❤️'],
    text: {
      hi: {
        era: 'शुरुआत • एक प्यारा सा नाम',
        title: 'ये कहानी है एक ऐसी लड़की की...',
        storyText:
          'सुनने में नाम जितना प्यारा और शांत लगता है ना... बचपन से ही वो काफी शरारती और बेफिक्र थी!',
      },
      en: {
        era: 'Beginning • A Sweet Name',
        title: 'This is the story of a girl...',
        storyText:
          'As sweet and calm as the name sounds... she was quite mischievous and carefree right from childhood!',
      },
      bho: {
        era: 'शुरुआत • एगो पियार नाम',
        title: 'ई एगो अइसन लइकी के कहानी ह...',
        storyText:
          'सुनला में नाम जेतना पियार आ शांत लागेला ना... बचपन से ऊ ओतने शरारती आ बेफिक्र रहली!',
      },
    },
  },
  {
    id: 2,
    images: [49, 51],
    topEmoji: '🍬',
    frameFlower: '🍬',
    secondaryFlower: '🌸',
    frameStyle: 'berry',
    topicColor: '#7e22ce',
    topicBg: '#FFB8D6',
    cinemaFilter: 'sepia(0.12) saturate(1.16) brightness(1.04)',
    cinemaMotion: { scale: [1.04, 1.15], x: [10, -8], y: [5, -6] },
    defaultReaction: '🥺',
    reactions: ['🥺', '🤭', '🍬', '❤️'],
    text: {
      hi: {
        era: 'एक साल से कम • कुर्सी और टॉफी',
        title: 'हाथ में टॉफी और आँखों में मासूम शरारत',
        storyText:
          'जब वो एक साल की भी पूरी नहीं हुई थी, तब एक साधारण सी कुर्सी पर बैठी हुई अपने छोटे से हाथ में एक टॉफी पकड़े हुए थी। जो किसी अंकल ने प्यार से दी थी। देखने में बिल्कुल मासूम सी... लेकिन उसकी आँखों में एक प्यारी सी शरारत दिखती थी।',
      },
      en: {
        era: 'Under One Year • Chair & Toffee',
        title: 'A Little Toffee and a Hint of Mischief',
        storyText:
          'When she wasn’t even one year old yet, she sat on a plain chair holding a toffee in her little hand—given lovingly by an uncle. She looked completely innocent... yet her eyes showed a sweet hint of mischief.',
      },
      bho: {
        era: 'एक साल से कम • कुरसी आ टॉफी',
        title: 'हाथ में टॉफी आ आँखिन में भोली शरारत',
        storyText:
          'जब ऊ एक साल के भी पूरा ना भइल रहली, तब एगो सीधा-सादा कुरसी पर बइठल रहली आ अपना छोटहन हाथ में एगो टॉफी धइले रहली—जे कवनो अंकल पियार से देले रहलन। देखे में एकदम भोली... बाकिर आँखिन में एगो पियारी-सी शरारत झलकत रहे।',
      },
    },
  },
  {
    id: 3,
    images: [26, 27],
    topEmoji: '🍏',
    frameFlower: '🍏',
    secondaryFlower: '🌿',
    frameStyle: 'peach',
    topicColor: '#047857',
    topicBg: '#FFD8E8',
    cinemaFilter: 'contrast(1.06) saturate(1.18) brightness(1.03)',
    cinemaMotion: { scale: [1.02, 1.14], x: [-12, 12], y: [6, -5] },
    defaultReaction: '😂',
    reactions: ['😂', '🍏', '🏃‍♀️', '😅'],
    text: {
      hi: {
        era: 'लगभग छह साल • टॉमबॉय स्टाइल',
        title: 'छोटे बाल और अमरूद तोड़ने की मस्ती',
        storyText:
          'लगभग छह साल की उम्र तक उसके बाल छोटे थे, बिल्कुल टॉमबॉय स्टाइल। उस समय वो लोगों के हाते में जाकर अमरूद तोड़ लेती थी, दीवारें कूद जाती थी, और भाग जाती थी।',
      },
      en: {
        era: 'Around Age Six • Tomboy Style',
        title: 'Short Hair, Guava Raids & Quick Escapes',
        storyText:
          'Until around age six, she had short hair in a full tomboy style. Back then, she would sneak into neighbors’ courtyards to pick guavas, hop over walls, and run off.',
      },
      bho: {
        era: 'लगभग छव साल • टॉमबॉय स्टाइल',
        title: 'छोट-छोट बार आ अमरुद तोड़े के मस्ती',
        storyText:
          'लगभग छव साल के उमिर तक उनकर बार छोट-छोट रहल, एकदम टॉमबॉय स्टाइल। ऊ घरी ऊ लोगन के हाता में जाके अमरुद तोड़ लेत रहली, दीवार फाँद जात रहली, आ भाग जात रहली।',
      },
    },
  },
  {
    id: 4,
    images: [18, 25],
    topEmoji: '😤',
    frameFlower: '🌺',
    secondaryFlower: '🌸',
    frameStyle: 'sunset',
    topicColor: '#b45309',
    topicBg: '#FFC8DF',
    cinemaFilter: 'contrast(1.08) saturate(1.1) sepia(0.1)',
    cinemaMotion: { scale: [1.03, 1.13], x: [8, -10], y: [-6, 5] },
    defaultReaction: '😅',
    reactions: ['😅', '😭', '🙈', '🌺'],
    text: {
      hi: {
        era: 'शिकायतें और डांट • घर का माहौल',
        title: 'दादाजी का गुस्सा और मम्मी की डांट',
        storyText:
          'रोज़ शिकायतें आती थीं, दादाजी गुस्सा करते थे, और मम्मी भी कभी-कभी डांटती या मार लगाती थीं।',
      },
      en: {
        era: 'Complaints & Scolding • At Home',
        title: 'Dadaji’s Anger and Mummy’s Scolding',
        storyText:
          'Complaints came in every day, Dadaji got angry, and Mummy would scold her or give her a slap now and then.',
      },
      bho: {
        era: 'शिकायत आ डाँट • घर के माहौल',
        title: 'दादाजी के गुस्सा आ मम्मी के डाँट',
        storyText:
          'रोज शिकायत आवत रहे, दादाजी खिसियात रहनी, आ मम्मी भी कबो-कबो डाँटत भा एगो-दुगो थप्पड़ लगा देत रहली।',
      },
    },
  },
  {
    id: 5,
    images: [14, 15],
    topEmoji: '🥁',
    frameFlower: '🪷',
    secondaryFlower: '🌷',
    frameStyle: 'berry',
    topicColor: '#0369a1',
    topicBg: '#FFB8D6',
    cinemaFilter: 'contrast(1.08) brightness(1.02) saturate(1.12)',
    cinemaMotion: { scale: [1.04, 1.15], x: [-7, 8], y: [-8, 8] },
    defaultReaction: '🤫',
    reactions: ['🤫', '😂', '😮‍💨', '👏'],
    text: {
      hi: {
        era: 'बचाव का अंदाज़ • अनाज का ड्रम',
        title: 'ड्रम में छिपकर चुपचाप बच निकलना',
        storyText:
          'लेकिन वो पकड़ी नहीं जाती थी। एक दिन दादाजी के गुस्से से बचने के लिए वो घर के अंदर रखे अनाज के बड़े ड्रम में छिप गई। दादाजी पास से निकल गए, पर उन्हें पता ही नहीं चला।',
      },
      en: {
        era: 'Clever Hideout • Inside the Grain Drum',
        title: 'Slipping Past Dadaji in a Grain Drum',
        storyText:
          'Still, she rarely got caught. One day, to escape Dadaji’s anger, she hid inside a big grain drum kept in the house. Dadaji walked right past without having a clue.',
      },
      bho: {
        era: 'बचे के जुगाड़ • अनाज के बड़का ड्रम',
        title: 'ड्रम में नुका के चुपचाप निकल गइल',
        storyText:
          'बाकिर ऊ पकड़ में ना आवत रहली। एगो दिन दादाजी के गुस्सा से बचे खातिर ऊ घर में रखल अनाज के बड़का ड्रम में नुका गइली। दादाजी बगल से निकल गइनी, बाकिर उनुका तनिको भनक ना लागल।',
      },
    },
  },
  {
    id: 6,
    images: [22, 23],
    topEmoji: '🫐',
    frameFlower: '🫐',
    secondaryFlower: '🌸',
    frameStyle: 'peach',
    topicColor: '#4338ca',
    topicBg: '#FFD8E8',
    cinemaFilter: 'saturate(1.15) contrast(1.05) brightness(1.03)',
    cinemaMotion: { scale: [1.02, 1.13], x: [10, -10], y: [-5, 6] },
    defaultReaction: '😳',
    reactions: ['😳', '😂', '🙈', '😭'],
    text: {
      hi: {
        era: 'जामुन का मौसम • पत्थर का निशाना',
        title: 'बगीचे में पत्थर और घर की डांट',
        storyText:
          'जामुन के मौसम में वो बगीचे में जाकर पत्थर मारती थी। एक दिन पत्थर किसी और के सिर पर जा लगा, जिससे घर में काफ़ी डांट और मार पड़ी।',
      },
      en: {
        era: 'Jamun Season • A Missed Aim',
        title: 'Stones in the Orchard and Trouble at Home',
        storyText:
          'During jamun season, she went to the orchard and threw stones at the branches. Once, a stone hit someone else’s head instead, bringing plenty of scolding and punishment at home.',
      },
      bho: {
        era: 'जामुन के मौसम • ढेला के निशाना',
        title: 'बगीचा में ढेला आ घर के डाँट',
        storyText:
          'जामुन के मौसम में ऊ बगीचा में जाके ढेला मारत रहली। एगो दिन ढेला केहू अउर के माथा पर जा लागल, जवना से घर में खूब डाँट आ मार परल।',
      },
    },
  },
  {
    id: 7,
    images: [13, 35],
    topEmoji: '🩹',
    frameFlower: '🪷',
    secondaryFlower: '💗',
    frameStyle: 'sunset',
    topicColor: '#0f766e',
    topicBg: '#FFC8DF',
    cinemaFilter: 'sepia(0.08) saturate(1.14) brightness(1.04)',
    cinemaMotion: { scale: [1.03, 1.13], x: [-8, 8], y: [6, -5] },
    defaultReaction: '🥺',
    reactions: ['🥺', '💗', '🙏', '😔'],
    text: {
      hi: {
        era: 'माथे की चोट • हमदर्दी का पल',
        title: 'पत्थर लगा, पर वो लड़का भागा नहीं',
        storyText:
          'कुछ समय बाद बगीचे में किसी लड़के का फेंका हुआ पत्थर खुद उसके माथे पर लग गया। पर वो लड़का भागा नहीं, बल्कि उसे घर लेकर आया और मम्मी को बताया, जिसके बाद मम्मी ने उसकी दवाई लगाई।',
      },
      en: {
        era: 'Forehead Injury • Kindness in Return',
        title: 'Hit by a Stone, Yet He Stayed to Help',
        storyText:
          'A little later in the orchard, a stone thrown by a boy hit her own forehead. The boy didn’t run away—he brought her home and told Mummy, and Mummy put medicine on her forehead.',
      },
      bho: {
        era: 'माथा के चोट • हमदर्दी के घरी',
        title: 'ढेला लागल, बाकिर ऊ लइका भागल ना',
        storyText:
          'कुछ दिन बाद बगीचा में एगो लइका के फेकल ढेला उनकर खुद के माथा पर लाग गइल। बाकिर ऊ लइका भागल ना—ऊ खुद उनका के घर ले आइल आ मम्मी के बतावलस, फेर मम्मी दवाई लगवली।',
      },
    },
  },
  {
    id: 8,
    images: [11, 19],
    topEmoji: '💭',
    frameFlower: '🥀',
    secondaryFlower: '🌸',
    frameStyle: 'berry',
    topicColor: '#6d28d9',
    topicBg: '#FFB8D6',
    cinemaFilter: 'saturate(1.02) contrast(1.04) brightness(1.03)',
    cinemaMotion: { scale: [1.02, 1.12], x: [7, -7], y: [-5, 5] },
    defaultReaction: '😔',
    reactions: ['😔', '🥺', '🤗', '💭'],
    text: {
      hi: {
        era: 'क्लास फोर • ओवरथिंकिंग की शुरुआत',
        title: 'चोट ठीक हुई, पर मन में सवाल बैठ गया',
        storyText:
          'क्लास फोर में गरम चावल के माड़ से उसके चेहरे के एक तरफ हल्का सा जल गया। चोट तो ठीक हो गई, पर उसके मन में यह सोच बैठ गई कि क्या वो अच्छी दिखती है या कोई उसे पसंद करेगा।',
      },
      en: {
        era: 'Class 4 • Quiet Overthinking',
        title: 'The Burn Healed, Yet Doubts Lingered',
        storyText:
          'In Class 4, hot rice starch splashed and left a slight burn on one side of her cheek. The injury healed over time, though the thought stayed with her about whether she looked good or if anyone would like her.',
      },
      bho: {
        era: 'क्लास चार • ओवरथिंकिंग के शुरुआत',
        title: 'चोट ठीक भइल, बाकिर मन में सोच बइठ गइल',
        storyText:
          'क्लास चार में गरम चाउर के माड़ छिटक के उनकर गाल के एगो ओर हल्का जर गइल। चोट त समय के संगे ठीक हो गइल, बाकिर मन में ई सोच बइठ गइल कि का हम नीक लउकनी भा केहू हमरा के पसंद करी।',
      },
    },
  },
  {
    id: 9,
    images: [5, 16],
    topEmoji: '😋',
    frameFlower: '🌺',
    secondaryFlower: '😋',
    frameStyle: 'peach',
    topicColor: '#be123c',
    topicBg: '#FFD8E8',
    cinemaFilter: 'saturate(1.2) contrast(1.05) brightness(1.04)',
    cinemaMotion: { scale: [1.03, 1.15], x: [-10, 10], y: [5, -6] },
    defaultReaction: '🤣',
    reactions: ['🤣', '🤤', '😋', '😅'],
    text: {
      hi: {
        era: 'सबसे प्यारी पसंद • गोलगप्पे',
        title: 'ट्यूशन के दो सौ रुपये और गोलगप्पे',
        storyText:
          'गोलगप्पे उसे बहुत पसंद थे। एक बार तो मम्मी ने ट्यूशन की फीस के लिए दो सौ रुपये दिए थे, और उसने पूरा महीना गोलगप्पे खाकर ही खर्च कर दिए।',
      },
      en: {
        era: 'Favorite Treat • Golgappas',
        title: 'Two Hundred Tuition Rupees on Golgappas',
        storyText:
          'She loved golgappas. Once, Mummy gave her two hundred rupees for tuition fees, and she spent the whole amount eating golgappas over the month.',
      },
      bho: {
        era: 'सबसे पियार पसंद • गोलगप्पा',
        title: 'ट्यूशन के दू सौ रुपिया आ गोलगप्पा',
        storyText:
          'गोलगप्पा उनुका बहुत नीक लागत रहे। एगो दिन मम्मी ट्यूशन के फीस खातिर दू सौ रुपिया देहली, आ ऊ पूरा महीना खाली गोलगप्पा खा-खा के उड़ा देहली।',
      },
    },
  },
  {
    id: 10,
    images: [31, 32],
    topEmoji: '🌿',
    frameFlower: '🌷',
    secondaryFlower: '🌸',
    frameStyle: 'sunset',
    topicColor: '#15803d',
    topicBg: '#FFC8DF',
    cinemaFilter: 'saturate(1.16) contrast(1.04) brightness(1.03)',
    cinemaMotion: { scale: [1.03, 1.14], x: [10, -8], y: [-5, 6] },
    defaultReaction: '😄',
    reactions: ['😄', '😂', '🌷', '🙌'],
    text: {
      hi: {
        era: 'पुरानी शरारतें • खेतों के बेर',
        title: 'बेर तोड़ना और पुरानी बेफिक्री',
        storyText:
          'खेतों में बेर तोड़ना और पुरानी शरारतें भी चलती रहीं, भले ही शिकायतें आती रहें।',
      },
      en: {
        era: 'Field Days • Picking Ber',
        title: 'Ber in the Fields and Unbothered Antics',
        storyText:
          'Picking ber in the fields and her usual antics kept going too, even when complaints followed.',
      },
      bho: {
        era: 'पुरान शरारत • खेत के बइरी',
        title: 'बइरी तोरल आ पुरान बेफिक्री',
        storyText:
          'खेत में बइरी तोरल आ पुरान शरारत भी चलत रहल, भले शिकायत आवत रहे।',
      },
    },
  },
  {
    id: 11,
    images: [36, 38],
    topEmoji: '🎮',
    frameFlower: '🌸',
    secondaryFlower: '🌺',
    frameStyle: 'berry',
    topicColor: '#a21caf',
    topicBg: '#FFB8D6',
    cinemaFilter: 'contrast(1.08) saturate(1.18) brightness(1.03)',
    cinemaMotion: { scale: [1.04, 1.15], x: [-12, 10], y: [-6, 5] },
    defaultReaction: '😏',
    reactions: ['😏', '😂', '🎮', '😄'],
    text: {
      hi: {
        era: 'लगभग पंद्रह साल • फ्री फायर की शुरुआत',
        title: 'नई आईडी और आसान-बॉट मैच',
        storyText:
          'लगभग पंद्रह साल की उम्र में उसने फ्री फायर खेलना शुरू किया। प्रो खिलाड़ियों से बचने के लिए वो नई आईडी बना लेती थी ताकि आसान और बॉट खिलाड़ियों के साथ खेल सके।',
      },
      en: {
        era: 'Around Age Fifteen • Free Fire Begins',
        title: 'Fresh IDs for Easier & Bot Lobbies',
        storyText:
          'Around age fifteen, she started playing Free Fire. To avoid tough pro players, she would make a new ID so she could play against easier and bot players.',
      },
      bho: {
        era: 'लगभग पंद्रह साल • फ्री फायर के शुरुआत',
        title: 'नया आईडी आ आसान-बॉट मैच',
        storyText:
          'लगभग पंद्रह साल के उमिर में ऊ फ्री फायर खेले लगली। तगड़ा प्रो खिलाड़ी से बचे खातिर ऊ नया आईडी बना लेत रहली ताकि आसान आ बॉट खिलाड़ी के संगे खेल सकस।',
      },
    },
  },
  {
    id: 12,
    images: [40, 41],
    topEmoji: '💃',
    frameFlower: '💃',
    secondaryFlower: '🌸',
    frameStyle: 'peach',
    topicColor: '#c2410c',
    topicBg: '#FFD8E8',
    cinemaFilter: 'saturate(1.18) brightness(1.04) contrast(1.03)',
    cinemaMotion: { scale: [1.02, 1.14], x: [8, -10], y: [6, -6] },
    defaultReaction: '😊',
    reactions: ['😊', '💃', '🤭', '💖'],
    text: {
      hi: {
        era: 'लॉबी की पहली मुलाकात • डांस इमोट',
        title: 'डांस करने को कहना और इमोट का अंदाज़',
        storyText:
          'वहीं गेम खेलते हुए उसकी एक लड़के से जान-पहचान हुई। लॉबी में पहली बार साथ आने पर उसने डांस करने को कहा, और उस लड़के ने इमोट से डांस करके दिखाया—जो उसे काफी अच्छा लगा।',
      },
      en: {
        era: 'First Lobby Moment • Emote Dance',
        title: 'Asking for a Dance in the Lobby',
        storyText:
          'While playing, she connected with a boy. The first time they joined the lobby together, she asked him to dance, and he did an emote dance—which she liked a lot.',
      },
      bho: {
        era: 'लॉबी के पहिला भेंट • नाच के इमोट',
        title: 'नाचे के कहल आ इमोट के अंदाज़',
        storyText:
          'उहे गेम खेलत-खेलत एगो लइका से जान-पहचान भइल। लॉबी में पहिला बेर संगे अइला पर ऊ नाचे के कहली, आ ऊ लइका इमोट से नाच के देखवलस—जे उनुका खूब नीक लागल।',
      },
    },
  },
  {
    id: 13,
    images: [42, 43],
    topEmoji: '💞',
    frameFlower: '💖',
    secondaryFlower: '🌷',
    frameStyle: 'sunset',
    topicColor: '#1d4ed8',
    topicBg: '#FFC8DF',
    cinemaFilter: 'saturate(1.15) brightness(1.04) sepia(0.06)',
    cinemaMotion: { scale: [1.03, 1.13], x: [-8, 10], y: [-5, 6] },
    defaultReaction: '🥰',
    reactions: ['🥰', '💖', '😊', '🌷'],
    text: {
      hi: {
        era: 'दोस्ती से आगे • एक नया रिश्ता',
        title: 'दोस्त, बेस्टी, बेस्टू और रिलेशनशिप',
        storyText:
          'धीरे-धीरे दोनों अच्छे दोस्त बने, बेस्टी और बेस्टू हुए, और फिर रिलेशनशिप में आ गए।',
      },
      en: {
        era: 'From Friendship • A New Bond',
        title: 'Good Friends, Bestie & Bestu, Then Together',
        storyText:
          'Gradually they became good friends, bestie and bestu, and then got into a relationship.',
      },
      bho: {
        era: 'दोस्ती से आगे • एगो नया रिश्ता',
        title: 'दोस्त, बेस्टी, बेस्टू आ रिलेशनशिप',
        storyText:
          'धीरे-धीरे दुनो नीक दोस्त बनलन, बेस्टी आ बेस्टू भइलन, आ फेर रिलेशनशिप में आ गइलन।',
      },
    },
  },
  {
    id: 14,
    images: [44, 45],
    topEmoji: '🌹',
    frameFlower: '🌹',
    secondaryFlower: '💗',
    frameStyle: 'berry',
    topicColor: '#0e7490',
    topicBg: '#FFB8D6',
    cinemaFilter: 'saturate(1.14) contrast(1.04) brightness(1.03)',
    cinemaMotion: { scale: [1.02, 1.13], x: [8, -8], y: [-6, 5] },
    defaultReaction: '❤️',
    reactions: ['❤️', '🥺', '🥰', '🌹'],
    text: {
      hi: {
        era: 'ओवरथिंकिंग और केयर • आज का दौर',
        title: 'अटेंशन, प्यार और साथ समझना',
        storyText:
          'आज भी वो अक्सर अपनी खूबसूरती और ज़िम्मेदारी को लेकर ओवरथिंक करती है, और सामने वाला उसे प्यार से समझाता है। शायद उसे अटेंशन और केयर अच्छी लगती है।',
      },
      en: {
        era: 'Overthinking & Care • Still Today',
        title: 'Patient Reassurance and Care',
        storyText:
          'Even now, she often overthinks about her looks and responsibility, and he patiently reassures her—maybe because she likes the care and attention.',
      },
      bho: {
        era: 'ओवरथिंकिंग आ केयर • आज के दौर',
        title: 'अटेंशन, पियार आ साथ समुझावल',
        storyText:
          'आज भी ऊ अक्सर अपना रूप आ ज़िम्मेदारी के लेके ओवरथिंक करेली, आ सामने वाला पियार से समुझावेला। शायद उनुका केयर आ अटेंशन नीक लागेला।',
      },
    },
  },
  {
    id: 15,
    images: [46, 47],
    topEmoji: '💐',
    frameFlower: '💐',
    secondaryFlower: '💖',
    frameStyle: 'peach',
    topicColor: '#9d174d',
    topicBg: '#FFD8E8',
    cinemaFilter: 'saturate(1.18) contrast(1.05) brightness(1.04)',
    cinemaMotion: { scale: [1.03, 1.15], x: [-8, 8], y: [5, -5] },
    defaultReaction: '💐',
    reactions: ['💐', '❤️', '😊', '💖'],
    text: {
      hi: {
        era: 'कुर्ती-जींस • हीरो — प्रीति',
        title: 'प्यार, नोक-झोंक और कहानी की हीरो — प्रीति',
        storyText:
          'अब वो कुर्ती और जींस में बेहद सहज और प्यारी दिखती है, और आज भी वही प्यार, केयरिंग और हल्की-फुल्की नोक-झोंक चल रही है। इस कहानी की हीरो का नाम है — प्रीति।',
      },
      en: {
        era: 'Kurti & Jeans • The Hero — Priti',
        title: 'Warmth, Banter & The Hero — Priti',
        storyText:
          'Now she looks natural and lovely in a kurti and jeans, and the same love, care, and light banter keep going. The hero of this story is Priti.',
      },
      bho: {
        era: 'कुरती-जींस • हीरो — प्रीति',
        title: 'पियार, नोक-झोंक आ कहानी के हीरो — प्रीति',
        storyText:
          'अब ऊ कुरती आ जींस में बड़ा सहज आ पियारी लउकेली, आ आज भी उहे पियार, केयरिंग आ हल्का-फुल्का नोक-झोंक चल रहल बा। ई कहानी के हीरो के नाम ह — प्रीति।',
      },
    },
  },
];

const TOTAL_VIDEO_MS = 40_000;
const INTRO_FLOWER_MS = 2_000;
const CLIPS_TOTAL_MS = TOTAL_VIDEO_MS - INTRO_FLOWER_MS;
const PER_CLIP_MS = CLIPS_TOTAL_MS / STORY_BEATS.length;

function drawCoverImageNoStretch(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  frameX: number,
  frameY: number,
  frameW: number,
  frameH: number,
  zoomScale: number,
  offsetX: number,
  offsetY: number
) {
  const natW = img.naturalWidth || 1;
  const natH = img.naturalHeight || 1;
  const imgRatio = natW / natH;
  const frameRatio = frameW / frameH;

  let baseW = frameW;
  let baseH = frameH;

  if (imgRatio > frameRatio) {
    baseH = frameH;
    baseW = frameH * imgRatio;
  } else {
    baseW = frameW;
    baseH = frameW / imgRatio;
  }

  const drawW = baseW * zoomScale;
  const drawH = baseH * zoomScale;
  const drawX = frameX + (frameW - drawW) / 2 + offsetX;
  const drawY = frameY + (frameH - drawH) / 2 + offsetY;

  ctx.drawImage(img, drawX, drawY, drawW, drawH);
}

function FixedStackedBlossomBg() {
  const rows = Array.from({ length: 34 }, (_, rIdx) => rIdx);
  const packedLine = '🌸'.repeat(72);

  return (
    <div
      aria-hidden="true"
      style={{ backgroundAttachment: 'fixed' }}
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-gradient-to-b from-[#FFCEE3] via-[#FFB9D7] to-[#FFA2C9] select-none"
    >
      <div className="w-screen h-screen flex flex-col justify-between overflow-hidden opacity-30">
        {rows.map((rIdx) => (
          <div
            key={rIdx}
            className={`whitespace-nowrap text-[16px] sm:text-[18px] leading-[1.08] tracking-[-0.03em] ${
              rIdx % 2 === 1 ? '-ml-2' : ''
            }`}
          >
            {packedLine}
          </div>
        ))}
      </div>
    </div>
  );
}

function TopQuarterFallingBlossoms() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 h-[32vh] z-20 overflow-hidden"
    >
      {FALLING_BLOSSOMS.map((item, idx) => (
        <motion.span
          key={idx}
          initial={{ y: -24, opacity: 0, rotate: -10, x: 0 }}
          animate={{
            y: [-24, 90, 180],
            opacity: [0, 1, 0.7, 0],
            rotate: [-10, 12, -8],
            x: [0, item.drift, -item.drift * 0.4],
          }}
          transition={{
            duration: item.duration,
            repeat: Infinity,
            delay: item.delay,
            ease: 'easeIn',
          }}
          style={{ left: item.left }}
          className={`absolute top-0 ${item.size} select-none drop-shadow-sm`}
        >
          🌸
        </motion.span>
      ))}
    </div>
  );
}

function SitePreloadGate({
  imageUrls,
  onEnterSite,
  lang,
}: {
  imageUrls: string[];
  onEnterSite: () => void;
  lang: Lang;
}) {
  const [downloadedBytes, setDownloadedBytes] = useState(0);
  const [totalBytes, setTotalBytes] = useState(0);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isReady, setIsReady] = useState(false);

  async function startDownloadAll() {
    if (isDownloading) return;
    setIsDownloading(true);
    setDownloadedBytes(0);

    let knownTotal = 0;
    const headSizes = await Promise.all(
      imageUrls.map(async (url) => {
        try {
          const res = await fetch(url, { method: 'HEAD', cache: 'force-cache' });
          return Number(res.headers.get('content-length') || 0);
        } catch {
          return 0;
        }
      })
    );
    knownTotal = headSizes.reduce((acc, n) => acc + n, 0);
    if (knownTotal > 0) setTotalBytes(knownTotal);

    let runningBytes = 0;
    const perFileBytes = new Array<number>(imageUrls.length).fill(0);

    await Promise.all(
      imageUrls.map(async (url, idx) => {
        try {
          const res = await fetch(url, { cache: 'force-cache' });
          const headerLen = Number(res.headers.get('content-length') || 0);
          if (!res.body) {
            const blob = await res.blob();
            perFileBytes[idx] = blob.size;
            runningBytes = perFileBytes.reduce((a, b) => a + b, 0);
            setDownloadedBytes(runningBytes);
            return;
          }

          const reader = res.body.getReader();
          let fileLoaded = 0;
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            if (value) {
              fileLoaded += value.byteLength;
              perFileBytes[idx] = fileLoaded;
              runningBytes = perFileBytes.reduce((a, b) => a + b, 0);
              setDownloadedBytes(runningBytes);
              if (knownTotal === 0 && headerLen > 0) {
                setTotalBytes((prev) => Math.max(prev, runningBytes));
              }
            }
          }
        } catch {
          // Ignore individual asset error so preload completes cleanly
        }
      })
    );

    const finalTotal = Math.max(runningBytes, knownTotal, 1);
    setTotalBytes(finalTotal);
    setDownloadedBytes(finalTotal);
    setIsDownloading(false);
    setIsReady(true);
  }

  useEffect(() => {
    void startDownloadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const downloadedMB = (downloadedBytes / (1024 * 1024)).toFixed(2);
  const totalMB =
    totalBytes > 0 ? (totalBytes / (1024 * 1024)).toFixed(2) : '...';
  const pct =
    totalBytes > 0
      ? Math.min(100, Math.round((downloadedBytes / totalBytes) * 100))
      : isReady
        ? 100
        : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 overflow-hidden font-bold">
      <FixedStackedBlossomBg />

      <div className="relative z-10 w-full max-w-md bg-[#FFC8DF]/95 backdrop-blur-md p-8 rounded-[2.4rem] border border-rose-300 shadow-[0_24px_70px_rgba(236,72,153,0.28)] text-center space-y-6">
        <motion.div
          animate={{ scale: [1, 1.12, 1], rotate: [-5, 5, -5] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
          className="text-5xl select-none inline-block"
        >
          🌸
        </motion.div>

        <h2 className="text-2xl sm:text-3xl font-extrabold text-rose-950">
          {lang === 'hi'
            ? 'प्रीति स्टोरी मीडिया डाउनलोड'
            : lang === 'bho'
              ? 'प्रीति स्टोरी मीडिया डाउनलोड'
              : 'Priti Story Media Preloader'}
        </h2>

        <p className="text-sm sm:text-base font-bold text-rose-900">
          {lang === 'hi'
            ? 'बिना लैग के स्मूद स्क्रॉल और वीडियो के लिए सभी इमेज पहले लोड करें।'
            : lang === 'bho'
              ? 'बिना लैग के स्मूद स्क्रॉल आ वीडियो खातिर सभ इमेज पहिले लोड करीं।'
              : 'Download all story images first for lag-free scrolling and smooth video playback.'}
        </p>

        <div className="bg-[#FFD8E8] p-4 rounded-[1.6rem] border border-rose-300 space-y-2.5">
          <div className="flex items-center justify-between text-xs sm:text-sm font-extrabold text-rose-900">
            <span>
              {downloadedMB} MB / {totalMB} MB
            </span>
            <span>{pct}%</span>
          </div>

          <div className="w-full h-3 rounded-full bg-rose-200 overflow-hidden">
            <div
              style={{ width: `${pct}%` }}
              className="h-full rounded-full bg-gradient-to-r from-rose-500 via-pink-500 to-amber-400 transition-[width] duration-150"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            disabled={isDownloading}
            onClick={() => void startDownloadAll()}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#FFD8E8] text-rose-900 border border-rose-300 text-sm font-bold hover:bg-[#FFB8D6] disabled:opacity-60 transition"
          >
            <Download size={16} />
            <span>{isDownloading ? 'Downloading...' : 'Download All'}</span>
          </button>

          <button
            type="button"
            onClick={onEnterSite}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-rose-500 to-pink-600 text-white text-sm font-bold shadow-[0_12px_28px_rgba(225,29,72,0.28)] hover:brightness-105 transition"
          >
            <CheckCircle2 size={16} />
            <span>{isReady ? 'Open Site Smoothly' : 'Open Now'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Metallic heart with "PRITI 🌺" name badge, sticked flowers around the heart,
 * and a calm, subtle heartbeat pulse.
 */
function HeartbeatPulseModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          onClick={(e) => e.stopPropagation()}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden"
        >
          <FixedStackedBlossomBg />

          <button
            type="button"
            onClick={onClose}
            className="fixed top-5 left-5 z-20 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#FFC8DF]/95 backdrop-blur-md border border-rose-300 text-sm font-bold text-rose-900 shadow-md hover:bg-[#FFB8D6] transition"
          >
            <ArrowLeft size={16} />
            Back
          </button>

          <div className="relative z-10 w-[84vmin] h-[84vmin] flex items-center justify-center pointer-events-none select-none">
            {/* Subtle outer pulse ring */}
            <motion.div
              animate={{
                scale: [0.96, 1.08],
                opacity: [0.35, 0],
              }}
              transition={{
                duration: 1.7,
                repeat: Infinity,
                ease: 'easeOut',
              }}
              className="absolute inset-10 rounded-full border-2 border-rose-400/50"
            />

            {/* Gentle, subtle heartbeat */}
            <motion.div
              animate={{
                scale: [1, 1.045, 1.01, 1.06, 1],
              }}
              transition={{
                duration: 1.7,
                repeat: Infinity,
                times: [0, 0.18, 0.32, 0.5, 1],
                ease: 'easeInOut',
              }}
              className="relative w-full h-full flex items-center justify-center"
            >
              {/* Flowers Sticked Directly Around the Metallic Heart */}
              <span className="absolute top-[12%] left-[18%] -rotate-12 text-4xl sm:text-5xl z-20 drop-shadow-md">
                🌸
              </span>
              <span className="absolute top-[12%] right-[18%] rotate-12 text-4xl sm:text-5xl z-20 drop-shadow-md">
                🌷
              </span>
              <span className="absolute top-[36%] left-[8%] -rotate-20 text-4xl sm:text-5xl z-20 drop-shadow-md">
                🌺
              </span>
              <span className="absolute top-[36%] right-[8%] rotate-20 text-4xl sm:text-5xl z-20 drop-shadow-md">
                🌹
              </span>
              <span className="absolute bottom-[16%] left-[25%] -rotate-12 text-4xl sm:text-5xl z-20 drop-shadow-md">
                🪷
              </span>
              <span className="absolute bottom-[16%] right-[25%] rotate-12 text-4xl sm:text-5xl z-20 drop-shadow-md">
                🌸
              </span>

              {/* Metallic Gradient Heart SVG */}
              <svg
                viewBox="0 0 24 24"
                className="w-full h-full drop-shadow-[0_24px_65px_rgba(190,24,93,0.42)]"
              >
                <defs>
                  <linearGradient
                    id="metallicPritiHeart"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="100%"
                  >
                    <stop offset="0%" stopColor="#fda4af" />
                    <stop offset="28%" stopColor="#f43f5e" />
                    <stop offset="55%" stopColor="#be123c" />
                    <stop offset="80%" stopColor="#fb7185" />
                    <stop offset="100%" stopColor="#9f1239" />
                  </linearGradient>
                  <linearGradient
                    id="metallicSheen"
                    x1="15%"
                    y1="5%"
                    x2="85%"
                    y2="85%"
                  >
                    <stop offset="0%" stopColor="#ffffff" stopOpacity="0.55" />
                    <stop offset="45%" stopColor="#ffe4e6" stopOpacity="0.12" />
                    <stop offset="100%" stopColor="#881337" stopOpacity="0.25" />
                  </linearGradient>
                </defs>
                <path
                  d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
                  fill="url(#metallicPritiHeart)"
                  stroke="#ffe4e6"
                  strokeWidth="0.35"
                />
                <path
                  d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
                  fill="url(#metallicSheen)"
                />
              </svg>

              {/* Attractive Metallic Name Plate: PRITI 🌺 */}
              <div className="relative z-20 -mt-6 px-6 py-2.5 rounded-full bg-gradient-to-r from-rose-100 via-pink-50 to-rose-200 border-2 border-rose-200 shadow-[0_10px_28px_rgba(136,19,55,0.45)] flex items-center gap-2">
                <span className="text-2xl sm:text-4xl font-black tracking-[0.14em] text-rose-900">
                  PRITI
                </span>
                <span className="text-2xl sm:text-4xl">🌺</span>
              </div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function wrapCanvasLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function loadImageWithTimeout(
  num: number,
  timeoutMs = 1500
): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    let done = false;

    const finish = (result: HTMLImageElement | null) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      resolve(result);
    };

    const timer = setTimeout(() => finish(null), timeoutMs);

    img.onload = () => finish(img);
    img.onerror = () => finish(null);
    img.src = `/image/${num}.png`;
  });
}

function CinematicAutoVideoModal({
  open,
  onClose,
  lang,
  setLang,
}: {
  open: boolean;
  onClose: () => void;
  lang: Lang;
  setLang: (next: Lang) => void;
}) {
  const [orientation, setOrientation] = useState<OrientationMode>('horizontal');
  const [elapsedMs, setElapsedMs] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [exportStatus, setExportStatus] = useState('');

  const elapsedBeforePauseRef = useRef<number>(0);
  const playStartTimestampRef = useRef<number>(0);

  useEffect(() => {
    if (typeof navigator === 'undefined') return;
    const ua = navigator.userAgent || '';
    const isAndroidOrMobile =
      /Android|iPhone|iPad|iPod|Mobile/i.test(ua) ||
      window.innerWidth < 768;
    setOrientation(isAndroidOrMobile ? 'vertical' : 'horizontal');
  }, []);

  useEffect(() => {
    if (!open) return;
    elapsedBeforePauseRef.current = 0;
    playStartTimestampRef.current = performance.now();
    setElapsedMs(0);
    setIsPlaying(true);
    setExportStatus('');
  }, [open, orientation]);

  useEffect(() => {
    if (!open) return;
    if (isPlaying) {
      playStartTimestampRef.current = performance.now();
    } else {
      elapsedBeforePauseRef.current +=
        performance.now() - playStartTimestampRef.current;
    }
  }, [isPlaying, open]);

  useEffect(() => {
    if (!open || !isPlaying) return;

    let rafId = 0;
    playStartTimestampRef.current = performance.now();

    const tick = (now: number) => {
      const total = Math.min(
        TOTAL_VIDEO_MS,
        elapsedBeforePauseRef.current + (now - playStartTimestampRef.current)
      );
      setElapsedMs(total);

      if (total >= TOTAL_VIDEO_MS) {
        setIsPlaying(false);
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [open, isPlaying]);

  const isIntroFlower = elapsedMs < INTRO_FLOWER_MS;
  const clipElapsed = Math.max(0, elapsedMs - INTRO_FLOWER_MS);
  const sceneIndex = Math.min(
    STORY_BEATS.length - 1,
    Math.floor(clipElapsed / PER_CLIP_MS)
  );
  const clipLocalProgress = isIntroFlower
    ? elapsedMs / INTRO_FLOWER_MS
    : (clipElapsed % PER_CLIP_MS) / PER_CLIP_MS;
  const overallProgressPct = (elapsedMs / TOTAL_VIDEO_MS) * 100;

  const currentBeat = STORY_BEATS[sceneIndex] ?? STORY_BEATS[0];
  const caption = currentBeat.text[lang];
  const primaryImg = currentBeat.images[0];
  const secondaryImg = currentBeat.images[1] ?? currentBeat.images[0];
  const showSecondary = clipLocalProgress > 0.5 && secondaryImg !== primaryImg;

  const currentScale =
    currentBeat.cinemaMotion.scale[0] +
    (currentBeat.cinemaMotion.scale[1] - currentBeat.cinemaMotion.scale[0]) *
      clipLocalProgress;
  const currentX =
    currentBeat.cinemaMotion.x[0] +
    (currentBeat.cinemaMotion.x[1] - currentBeat.cinemaMotion.x[0]) *
      clipLocalProgress;
  const currentY =
    currentBeat.cinemaMotion.y[0] +
    (currentBeat.cinemaMotion.y[1] - currentBeat.cinemaMotion.y[0]) *
      clipLocalProgress;

  const isVertical = orientation === 'vertical';

  function selectOrientation(mode: OrientationMode) {
    setOrientation(mode);
    elapsedBeforePauseRef.current = 0;
    playStartTimestampRef.current = performance.now();
    setElapsedMs(0);
    setIsPlaying(true);
  }

  async function handleSaveAll15Video() {
    if (isExporting) return;
    setIsExporting(true);
    setIsPlaying(false);
    setExportStatus('4K Prep...');

    let stream: MediaStream | null = null;
    let recorder: MediaRecorder | null = null;

    try {
      const width = isVertical ? 2160 : 3840;
      const height = isVertical ? 3840 : 2160;
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) throw new Error('Canvas context unavailable');

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      stream = canvas.captureStream(30);

      const mp4Candidates = [
        'video/mp4;codecs=avc1.640033,mp4a.40.2',
        'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
        'video/mp4;codecs=avc1',
        'video/mp4',
      ];
      const chosenMp4Mime =
        typeof MediaRecorder !== 'undefined'
          ? mp4Candidates.find((m) => MediaRecorder.isTypeSupported(m))
          : undefined;

      recorder = chosenMp4Mime
        ? new MediaRecorder(stream, {
            mimeType: chosenMp4Mime,
            videoBitsPerSecond: 25_000_000,
          })
        : new MediaRecorder(stream, {
            videoBitsPerSecond: 25_000_000,
          });

      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data);
      };

      const donePromise = new Promise<Blob>((resolve) => {
        recorder!.onstop = () => {
          resolve(new Blob(chunks, { type: 'video/mp4' }));
        };
      });

      recorder.start(250);

      const uniqueNums = Array.from(
        new Set(STORY_BEATS.flatMap((b) => b.images))
      );
      const loadedImages = new Map<number, HTMLImageElement | null>();
      await Promise.all(
        uniqueNums.map(async (num) => {
          const loaded = await loadImageWithTimeout(num, 1500);
          loadedImages.set(num, loaded);
        })
      );

      const drawLightPinkFlowerBg = () => {
        ctx.save();
        ctx.filter = 'none';
        const bgGrad = ctx.createLinearGradient(0, 0, width, height);
        bgGrad.addColorStop(0, '#FFE4F0');
        bgGrad.addColorStop(0.5, '#FFD0E5');
        bgGrad.addColorStop(1, '#FFBDD9');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, width, height);

        ctx.font = 'bold 52px sans-serif';
        ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
        for (let y = 64; y < height; y += 92) {
          for (let x = 28; x < width; x += 88) {
            ctx.fillText('🌸', x + ((y / 92) % 2) * 22, y);
          }
        }
        ctx.restore();
      };

      await new Promise<void>((resolveIntro) => {
        const introStart = performance.now();
        const renderIntro = (now: number) => {
          const t = Math.min(1, (now - introStart) / INTRO_FLOWER_MS);
          setElapsedMs(t * INTRO_FLOWER_MS);
          setExportStatus('Intro 🌸 2s');

          drawLightPinkFlowerBg();

          ctx.save();
          const pulse = 0.92 + Math.sin(t * Math.PI) * 0.22;
          const flowerPx = Math.min(width, height) * 0.36 * pulse;
          ctx.translate(width / 2, height / 2);
          ctx.rotate(Math.sin(t * Math.PI * 2) * 0.08);
          ctx.font = `${Math.round(flowerPx)}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('🌸', 0, 0);
          ctx.restore();

          if (t < 1) {
            requestAnimationFrame(renderIntro);
          } else {
            resolveIntro();
          }
        };
        requestAnimationFrame(renderIntro);
      });

      for (let i = 0; i < STORY_BEATS.length; i++) {
        const beat = STORY_BEATS[i];
        setExportStatus(`${i + 1} / ${STORY_BEATS.length} (40s 4K)`);

        await new Promise<void>((resolveClip) => {
          const clipStart = performance.now();

          const renderFrame = (now: number) => {
            const elapsed = now - clipStart;
            const p = Math.min(1, elapsed / PER_CLIP_MS);
            setElapsedMs(INTRO_FLOWER_MS + i * PER_CLIP_MS + elapsed);

            drawLightPinkFlowerBg();

            ctx.save();
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';

            const imgNum =
              p > 0.5 ? (beat.images[1] ?? beat.images[0]) : beat.images[0];
            const imgEl = loadedImages.get(imgNum) ?? null;
            const scale =
              beat.cinemaMotion.scale[0] +
              (beat.cinemaMotion.scale[1] - beat.cinemaMotion.scale[0]) * p;
            const panX =
              beat.cinemaMotion.x[0] +
              (beat.cinemaMotion.x[1] - beat.cinemaMotion.x[0]) * p;
            const panY =
              beat.cinemaMotion.y[0] +
              (beat.cinemaMotion.y[1] - beat.cinemaMotion.y[0]) * p;

            const padX = isVertical ? 140 : 320;
            const frameY = isVertical ? 260 : 120;
            const frameW = width - padX * 2;
            const frameH = isVertical ? height - 1020 : height - 540;

            ctx.save();
            ctx.beginPath();
            ctx.roundRect(padX, frameY, frameW, frameH, 72);
            ctx.clip();

            if (imgEl && imgEl.complete && imgEl.naturalWidth > 0) {
              ctx.filter = beat.cinemaFilter;
              drawCoverImageNoStretch(
                ctx,
                imgEl,
                padX,
                frameY,
                frameW,
                frameH,
                scale,
                panX * 4,
                panY * 4
              );
            }

            ctx.filter = 'none';
            const sweepX = -frameW * 0.35 + p * frameW * 1.35;
            const shimmerGrad = ctx.createLinearGradient(
              sweepX,
              frameY,
              sweepX + 540,
              frameY + frameH
            );
            shimmerGrad.addColorStop(0, 'rgba(255,255,255,0)');
            shimmerGrad.addColorStop(0.5, 'rgba(255,255,255,0.22)');
            shimmerGrad.addColorStop(1, 'rgba(255,255,255,0)');
            ctx.fillStyle = shimmerGrad;
            ctx.fillRect(padX, frameY, frameW, frameH);
            ctx.restore();

            const beatText = beat.text[lang];
            const boxY = frameY + frameH + 64;
            const boxH = isVertical ? 480 : 290;

            ctx.fillStyle = beat.topicBg;
            ctx.beginPath();
            ctx.roundRect(padX, boxY, frameW, boxH, 56);
            ctx.fill();

            ctx.fillStyle = beat.topicColor;
            ctx.font = 'bold 54px sans-serif';
            ctx.textAlign = 'left';
            ctx.textBaseline = 'alphabetic';
            ctx.fillText(
              `${beat.defaultReaction} ${beatText.title}`,
              padX + 68,
              boxY + 95
            );

            ctx.font = 'bold 42px sans-serif';
            const wrapped = wrapCanvasLines(
              ctx,
              beatText.storyText,
              frameW - 136
            ).slice(0, isVertical ? 4 : 2);
            wrapped.forEach((line, lIdx) => {
              ctx.fillText(line, padX + 68, boxY + 175 + lIdx * 62);
            });

            ctx.restore();

            if (p < 1) {
              requestAnimationFrame(renderFrame);
            } else {
              resolveClip();
            }
          };

          requestAnimationFrame(renderFrame);
        });
      }

      if (recorder.state !== 'inactive') {
        recorder.stop();
      }
      stream.getTracks().forEach((tr) => tr.stop());

      const finalBlob = await donePromise;
      const url = URL.createObjectURL(finalBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `priti-story-40s-${orientation}.mp4`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      setExportStatus('40s MP4 Saved');
    } catch {
      setExportStatus('Retry MP4');
    } finally {
      try {
        if (recorder && recorder.state !== 'inactive') recorder.stop();
      } catch {
        // Ignore cleanup error
      }
      if (stream) {
        stream.getTracks().forEach((tr) => tr.stop());
      }
      setIsExporting(false);
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          onClick={(e) => e.stopPropagation()}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-hidden"
        >
          <FixedStackedBlossomBg />

          <div className="relative z-10 w-full max-w-4xl bg-[#FFC8DF]/95 backdrop-blur-md rounded-[2.4rem] overflow-hidden shadow-[0_30px_90px_rgba(236,72,153,0.38)] border border-rose-300 font-bold">
            <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 bg-[#FFB8D6] border-b border-rose-300">
              <div className="flex items-center gap-2 text-rose-900 text-xs sm:text-sm font-extrabold">
                <Film size={18} className="text-rose-600" />
                <span>
                  {isIntroFlower
                    ? 'Intro 🌸 (0s–2s)'
                    : `${sceneIndex + 1} / ${STORY_BEATS.length}`}{' '}
                  • {(elapsedMs / 1000).toFixed(1)}s / 40.0s
                </span>
              </div>

              <div
                role="group"
                aria-label="Video orientation"
                className="flex items-center gap-1.5 bg-[#FFD8E8] p-1 rounded-full border border-rose-300"
              >
                <button
                  type="button"
                  onClick={() => selectOrientation('horizontal')}
                  className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold transition ${
                    !isVertical
                      ? 'bg-rose-600 text-white shadow-sm'
                      : 'text-rose-900 hover:bg-[#FFC8DF]'
                  }`}
                >
                  <Monitor size={14} />
                  <span>Horizontal</span>
                </button>

                <button
                  type="button"
                  onClick={() => selectOrientation('vertical')}
                  className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold transition ${
                    isVertical
                      ? 'bg-rose-600 text-white shadow-sm'
                      : 'text-rose-900 hover:bg-[#FFC8DF]'
                  }`}
                >
                  <Smartphone size={14} />
                  <span>Vertical (9:16)</span>
                </button>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                {(
                  [
                    { code: 'hi', label: 'हिन्दी' },
                    { code: 'en', label: 'English' },
                    { code: 'bho', label: 'भोजपुरी' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => setLang(item.code)}
                    className={`px-3 py-1 rounded-full text-xs font-bold transition ${
                      lang === item.code
                        ? 'bg-rose-600 text-white'
                        : 'bg-[#FFD8E8] text-rose-900 border border-rose-300 hover:bg-[#FFC8DF]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}

                <button
                  type="button"
                  aria-label="Close Video Player"
                  onClick={onClose}
                  className="w-9 h-9 rounded-full bg-[#FFD8E8] border border-rose-300 flex items-center justify-center text-rose-900 hover:bg-rose-600 hover:text-white transition"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            <div className="p-4 sm:p-6 flex items-center justify-center bg-[#FFB8D6]/70">
              <div
                className={`relative overflow-hidden rounded-[2rem] border-2 border-rose-300 bg-gradient-to-b from-[#FFE4F0] via-[#FFD0E5] to-[#FFBDD9] shadow-xl transition-all duration-300 ${
                  isVertical
                    ? 'w-[270px] sm:w-[310px] h-[480px] sm:h-[540px]'
                    : 'w-full max-w-[740px] h-[340px] sm:h-[420px]'
                }`}
              >
                {isIntroFlower ? (
                  <div className="w-full h-full flex items-center justify-center select-none">
                    <span
                      style={{
                        transform: `scale(${0.92 + Math.sin(clipLocalProgress * Math.PI) * 0.22}) rotate(${Math.sin(clipLocalProgress * Math.PI * 2) * 8}deg)`,
                      }}
                      className="text-8xl sm:text-9xl drop-shadow-lg transition-transform duration-75"
                    >
                      🌸
                    </span>
                  </div>
                ) : (
                  <>
                    <img
                      src={`/image/${primaryImg}.png`}
                      alt={caption.title}
                      style={{
                        filter: currentBeat.cinemaFilter,
                        transform: `translate3d(${currentX}px, ${currentY}px, 0) scale(${currentScale})`,
                      }}
                      className="absolute inset-0 w-full h-full object-cover object-center will-change-transform"
                    />

                    {secondaryImg !== primaryImg && (
                      <img
                        src={`/image/${secondaryImg}.png`}
                        alt={caption.title}
                        style={{
                          filter: currentBeat.cinemaFilter,
                          opacity: showSecondary ? 1 : 0,
                          transform: `translate3d(${currentX}px, ${currentY}px, 0) scale(${currentScale})`,
                        }}
                        className="absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-500 will-change-transform"
                      />
                    )}

                    <motion.div
                      animate={{ x: ['-140%', '240%'] }}
                      transition={{
                        duration: 3.4,
                        repeat: Infinity,
                        repeatDelay: 1.5,
                        ease: 'easeInOut',
                      }}
                      className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-pink-100/35 to-transparent -skew-x-12"
                    />

                    <motion.div
                      animate={{ scale: [1, 1.12, 1], y: [0, -4, 0] }}
                      transition={{
                        duration: 1.8,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                      className="pointer-events-none absolute top-3 right-3 px-3 py-1 rounded-full bg-[#FFD8E8]/95 border border-rose-300 shadow-md text-xl select-none"
                    >
                      {currentBeat.defaultReaction} {currentBeat.frameFlower}
                    </motion.div>

                    <div
                      style={{ backgroundColor: `${currentBeat.topicBg}F5` }}
                      className="absolute inset-x-3 bottom-3 p-3.5 rounded-[1.4rem] border border-rose-300 shadow-lg"
                    >
                      <div
                        style={{ color: currentBeat.topicColor }}
                        className="text-[11px] font-extrabold tracking-wide mb-0.5"
                      >
                        {caption.era}
                      </div>
                      <div
                        style={{ color: currentBeat.topicColor }}
                        className="text-sm sm:text-base font-extrabold leading-snug mb-1"
                      >
                        {caption.title}
                      </div>
                      <p
                        style={{ color: currentBeat.topicColor }}
                        className="text-xs font-bold leading-relaxed line-clamp-2"
                      >
                        {caption.storyText}
                      </p>
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="px-5 py-4 bg-[#FFC8DF] space-y-3">
              <div className="w-full h-2 rounded-full bg-rose-300/70 overflow-hidden">
                <div
                  style={{ width: `${overallProgressPct}%` }}
                  className="h-full rounded-full bg-gradient-to-r from-rose-500 via-pink-500 to-amber-400 transition-[width] duration-75"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    disabled={isExporting}
                    onClick={() => setIsPlaying((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-rose-600 text-white text-sm font-bold hover:bg-rose-700 disabled:opacity-50 transition shadow-sm"
                  >
                    {isPlaying ? <Pause size={16} /> : <Play size={16} />}
                    {isPlaying ? 'Pause' : 'Play'}
                  </button>

                  <button
                    type="button"
                    disabled={isExporting}
                    onClick={() => {
                      elapsedBeforePauseRef.current = 0;
                      playStartTimestampRef.current = performance.now();
                      setElapsedMs(0);
                      setIsPlaying(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FFD8E8] text-rose-900 border border-rose-300 text-sm font-bold hover:bg-[#FFB8D6] disabled:opacity-50 transition"
                  >
                    <RotateCcw size={15} />
                    Restart
                  </button>

                  <button
                    type="button"
                    disabled={isExporting}
                    onClick={handleSaveAll15Video}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-rose-500 to-pink-600 text-white text-sm font-bold hover:brightness-105 disabled:opacity-60 transition shadow-sm"
                  >
                    <Download size={15} />
                    <span>
                      {isExporting
                        ? `Exporting ${exportStatus}...`
                        : exportStatus
                          ? exportStatus
                          : `Save All 15 Clips (${isVertical ? '9:16' : '16:9'} 40s MP4)`}
                    </span>
                  </button>
                </div>

                <span className="text-xs font-bold text-rose-800">
                  {isVertical ? '9:16 Vertical' : '16:9 Horizontal'} • 40s
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function getTrendyFrameClasses(style: StoryBeat['frameStyle']) {
  if (style === 'sunset') {
    return 'rounded-[2.6rem] p-[10px] bg-gradient-to-br from-rose-500 via-pink-400 to-amber-300 shadow-[0_22px_50px_rgba(244,63,94,0.24)]';
  }
  if (style === 'berry') {
    return 'rounded-[2.8rem] p-[10px] bg-gradient-to-tr from-fuchsia-600 via-pink-500 to-rose-300 shadow-[0_22px_50px_rgba(217,70,239,0.22)]';
  }
  return 'rounded-[2.6rem] p-[10px] bg-gradient-to-bl from-pink-600 via-rose-400 to-orange-200 shadow-[0_22px_50px_rgba(236,72,153,0.22)]';
}

function LovelyBeatCard({
  beat,
  index,
  lang,
  onSpawnEmoji,
}: {
  beat: StoryBeat;
  index: number;
  lang: Lang;
  onSpawnEmoji: (emoji: string, x: number, y: number) => void;
}) {
  const isEven = index % 2 === 0;
  const [activeIdx, setActiveIdx] = useState(0);
  const [selectedEmoji, setSelectedEmoji] = useState(beat.defaultReaction);
  const content = beat.text[lang];

  useEffect(() => {
    setActiveIdx(0);
    if (beat.images.length <= 1) return;

    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % beat.images.length);
    }, 3000);

    return () => clearInterval(timer);
  }, [beat.images]);

  const currentImageNumber = beat.images[activeIdx] ?? beat.images[0];

  function handleReactionClick(
    emoji: string,
    e: React.MouseEvent<HTMLButtonElement>
  ) {
    setSelectedEmoji(emoji);
    const rect = e.currentTarget.getBoundingClientRect();
    onSpawnEmoji(emoji, rect.left + rect.width / 2, rect.top);
  }

  const cardBobDuration = 4.6 + (index % 3) * 0.45;

  return (
    <motion.article
      initial={{ opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.55, ease: 'easeOut' }}
      className={`flex flex-col ${
        isEven ? 'md:flex-row' : 'md:flex-row-reverse'
      } items-center justify-center gap-10 md:gap-14`}
    >
      <div className="relative shrink-0 w-full max-w-[348px] sm:max-w-[378px]">
        <motion.span
          animate={{
            y: [7, -7, 7],
            rotate: [8, -8, 8],
            scale: [1.08, 0.96, 1.08],
          }}
          transition={{
            duration: cardBobDuration,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="absolute -top-6 left-1/2 -translate-x-1/2 z-30 text-5xl drop-shadow-[0_8px_16px_rgba(225,29,72,0.3)] select-none pointer-events-none"
        >
          {beat.topEmoji}
        </motion.span>

        <motion.span
          animate={{ scale: [1, 1.14, 1], rotate: [0, 8, -8, 0] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-4 -right-2 z-20 px-3 py-1 rounded-full bg-[#FFC8DF] border border-rose-300 shadow-md text-2xl select-none pointer-events-none"
        >
          {selectedEmoji}
        </motion.span>

        <motion.span
          animate={{ rotate: [10, -10, 10], y: [0, -5, 0] }}
          transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -bottom-4 -right-3 z-20 text-3xl drop-shadow-md select-none pointer-events-none"
        >
          {beat.secondaryFlower}
        </motion.span>

        <motion.div
          animate={{
            y: [-7, 7, -7],
            rotate: isEven ? [-1.5, 1.5, -1.5] : [1.5, -1.5, 1.5],
          }}
          transition={{
            duration: cardBobDuration,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          whileHover={{ scale: 1.025, y: -10, rotate: 0 }}
          className={getTrendyFrameClasses(beat.frameStyle)}
        >
          <div className="bg-[#FFC8DF]/95 p-2.5 rounded-[2rem]">
            <div className="relative w-full h-[460px] sm:h-[500px] rounded-[1.65rem] overflow-hidden bg-[#FFB8D6]">
              <img
                src={`/image/${currentImageNumber}.png`}
                alt={content.title}
                loading="eager"
                decoding="async"
                className="w-full h-full object-cover object-center rounded-[1.65rem]"
              />

              <motion.div
                animate={{ x: ['-135%', '235%'] }}
                transition={{
                  duration: 4.2,
                  repeat: Infinity,
                  repeatDelay: 2.6,
                  ease: 'easeInOut',
                }}
                className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-pink-100/35 to-transparent -skew-x-12"
              />
            </div>

            {beat.images.length > 1 && (
              <div className="mt-3 flex items-center justify-center gap-2.5">
                {beat.images.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`Moment ${idx + 1}`}
                    onClick={() => setActiveIdx(idx)}
                    className={`h-2.5 rounded-full transition-all duration-300 ${
                      idx === activeIdx
                        ? 'w-7 bg-gradient-to-r from-rose-500 via-pink-500 to-amber-400 shadow-sm'
                        : 'w-2.5 bg-rose-300 hover:bg-rose-400'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, x: isEven ? 20 : -20 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, amount: 'some' }}
        transition={{ duration: 0.55, ease: 'easeOut' }}
        animate={{ y: [-6, 6, -6] }}
        style={{ backgroundColor: beat.topicBg }}
        className="relative max-w-md w-full p-6 sm:p-7 pt-9 rounded-[2rem] space-y-4 text-center md:text-left border border-rose-300/80 shadow-[0_16px_42px_rgba(236,72,153,0.16)]"
      >
        <motion.span
          animate={{
            y: [6, -6, 6],
            rotate: [-8, 8, -8],
            scale: [1.06, 0.96, 1.06],
          }}
          transition={{
            duration: cardBobDuration,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="absolute -top-6 left-1/2 -translate-x-1/2 z-20 text-5xl drop-shadow-[0_8px_16px_rgba(225,29,72,0.25)] select-none pointer-events-none"
        >
          {beat.topEmoji}
        </motion.span>

        <div className="relative overflow-hidden rounded-[1.5rem] space-y-4">
          <motion.div
            animate={{ x: ['-140%', '240%'] }}
            transition={{
              duration: 4.6,
              repeat: Infinity,
              repeatDelay: 2.8,
              ease: 'easeInOut',
            }}
            className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-pink-100/35 to-transparent -skew-x-12"
          />

          <span
            style={{ color: beat.topicColor }}
            className="relative inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#FFD8E8] text-xs sm:text-sm font-bold tracking-wide shadow-sm border border-rose-300/80"
          >
            <span>{beat.frameFlower}</span>
            {content.era}
          </span>

          <h2
            style={{ color: beat.topicColor }}
            className="relative text-2xl sm:text-3xl font-extrabold leading-snug"
          >
            {content.title}
          </h2>

          <p
            style={{ color: beat.topicColor }}
            className="relative text-base sm:text-lg font-bold leading-relaxed opacity-95"
          >
            {content.storyText}
          </p>

          <div className="relative pt-2 flex flex-wrap items-center justify-center md:justify-start gap-2">
            {beat.reactions.map((emoji) => {
              const isSelected = selectedEmoji === emoji;
              return (
                <motion.button
                  key={emoji}
                  type="button"
                  whileHover={{ scale: 1.15, y: -2 }}
                  whileTap={{ scale: 0.92 }}
                  onClick={(e) => handleReactionClick(emoji, e)}
                  className={`px-3.5 py-1.5 rounded-full text-lg font-bold transition-colors border ${
                    isSelected
                      ? 'bg-[#FFA2C9] border-rose-500 shadow-sm scale-105'
                      : 'bg-[#FFD8E8] border-rose-300/80 hover:bg-[#FFB8D6]'
                  }`}
                >
                  {emoji}
                </motion.button>
              );
            })}
          </div>
        </div>
      </motion.div>
    </motion.article>
  );
}

export default function StoryPage() {
  const [lang, setLang] = useState<Lang>('hi');
  const [bursts, setBursts] = useState<BurstEffect[]>([]);
  const [heartPageOpen, setHeartPageOpen] = useState(false);
  const [videoOpen, setVideoOpen] = useState(false);
  const [siteEntered, setSiteEntered] = useState(false);

  const allImageUrls = useMemo(() => {
    const nums = Array.from(new Set(STORY_BEATS.flatMap((b) => b.images)));
    return nums.map((n) => `/image/${n}.png`);
  }, []);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 26,
  });

  useEffect(() => {
    if (!siteEntered) return;
    const lenis = new Lenis({ duration: 1.1, smoothWheel: true });
    let rafId = 0;

    function raf(time: number) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [siteEntered]);

  function spawnEmoji(emoji: string, x: number, y: number) {
    const id = Date.now() + Math.random();
    setBursts((prev) => [...prev.slice(-14), { id, x, y, emoji }]);

    setTimeout(() => {
      setBursts((prev) => prev.filter((item) => item.id !== id));
    }, 900);
  }

  function handleCanvasClick(e: React.MouseEvent<HTMLElement>) {
    if (heartPageOpen || videoOpen || !siteEntered) return;
    const target = e.target as HTMLElement;
    if (target.closest('button')) return;

    const emoji =
      CLICK_FLOWERS[Math.floor(Math.random() * CLICK_FLOWERS.length)];
    spawnEmoji(emoji, e.clientX, e.clientY);
  }

  const hero = HERO_COPY[lang];

  return (
    <main
      onClick={handleCanvasClick}
      className="min-h-screen font-bold overflow-x-hidden selection:bg-pink-200 relative"
    >
      <FixedStackedBlossomBg />

      {!siteEntered && (
        <SitePreloadGate
          imageUrls={allImageUrls}
          onEnterSite={() => setSiteEntered(true)}
          lang={lang}
        />
      )}

      <TopQuarterFallingBlossoms />

      <CinematicAutoVideoModal
        open={videoOpen}
        onClose={() => setVideoOpen(false)}
        lang={lang}
        setLang={setLang}
      />

      <HeartbeatPulseModal
        open={heartPageOpen}
        onClose={() => setHeartPageOpen(false)}
      />

      <motion.div
        style={{ scaleX: smoothProgress, transformOrigin: '0% 50%' }}
        className="fixed top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-rose-500 via-pink-500 to-amber-400 z-40"
      />

      <div className="fixed top-5 right-5 z-40 flex items-center gap-2 sm:gap-2.5 flex-wrap justify-end">
        <motion.button
          type="button"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={(e) => {
            e.stopPropagation();
            setVideoOpen(true);
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-gradient-to-r from-rose-500 to-pink-500 text-white text-xs sm:text-sm font-bold shadow-[0_10px_28px_rgba(225,29,72,0.22)] transition-all"
        >
          <Film size={15} />
          <span>Auto Video</span>
        </motion.button>

        <div
          role="group"
          aria-label="Language switcher"
          className="flex items-center rounded-full bg-[#FFC8DF]/95 backdrop-blur-md p-1 border border-rose-300 shadow-[0_10px_28px_rgba(225,29,72,0.18)]"
        >
          {(
            [
              { code: 'hi', label: 'हिन्दी' },
              { code: 'en', label: 'English' },
              { code: 'bho', label: 'भोजपुरी' },
            ] as const
          ).map((item) => {
            const active = lang === item.code;
            return (
              <button
                key={item.code}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLang(item.code);
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold transition-all ${
                  active
                    ? 'bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-sm'
                    : 'text-rose-900 hover:bg-[#FFB8D6]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <motion.button
          type="button"
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.94 }}
          aria-label="Open Heart Page"
          onClick={(e) => {
            e.stopPropagation();
            setHeartPageOpen(true);
          }}
          className="w-11 h-11 rounded-full bg-[#FFC8DF]/95 backdrop-blur-md border border-rose-300 shadow-[0_10px_28px_rgba(225,29,72,0.2)] flex items-center justify-center font-serif italic text-xl font-bold text-rose-700 hover:bg-rose-500 hover:text-white transition-all"
        >
          i
        </motion.button>
      </div>

      <motion.span
        animate={{ y: [0, -14, 0], rotate: [0, 12, 0] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
        className="fixed top-20 left-7 text-3xl pointer-events-none opacity-85 z-10 select-none"
      >
        🌸
      </motion.span>

      <motion.span
        animate={{ y: [0, -12, 0], rotate: [0, -10, 0] }}
        transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
        className="fixed top-36 right-8 text-2xl pointer-events-none opacity-80 z-10 select-none"
      >
        😂
      </motion.span>

      <motion.span
        animate={{ y: [0, 14, 0], rotate: [0, -12, 0] }}
        transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
        className="fixed bottom-20 right-7 text-3xl pointer-events-none opacity-85 z-10 select-none"
      >
        🌷
      </motion.span>

      <motion.span
        animate={{ y: [0, 12, 0], rotate: [0, 10, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        className="fixed bottom-24 left-8 text-2xl pointer-events-none opacity-80 z-10 select-none"
      >
        💖
      </motion.span>

      <AnimatePresence>
        {bursts.map((burst) => (
          <motion.span
            key={burst.id}
            initial={{
              opacity: 1,
              scale: 0.5,
              x: burst.x - 12,
              y: burst.y - 12,
            }}
            animate={{ opacity: 0, scale: 1.7, y: burst.y - 72 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.85, ease: 'easeOut' }}
            className="fixed top-0 left-0 text-2xl pointer-events-none z-50 select-none"
          >
            {burst.emoji}
          </motion.span>
        ))}
      </AnimatePresence>

      <section className="min-h-screen flex flex-col items-center justify-center text-center px-6 py-20 relative z-10">
        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
          className="relative overflow-hidden max-w-2xl bg-[#FFC8DF]/95 backdrop-blur-md px-8 py-12 rounded-[2.5rem] shadow-[0_22px_65px_rgba(236,72,153,0.18)] border border-rose-300/80"
        >
          <motion.div
            animate={{ x: ['-140%', '240%'] }}
            transition={{
              duration: 4.2,
              repeat: Infinity,
              repeatDelay: 2.2,
              ease: 'easeInOut',
            }}
            className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-pink-100/40 to-transparent -skew-x-12"
          />

          <motion.span
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
            className="relative inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFD8E8] text-xs sm:text-sm font-bold text-rose-700 mb-6 border border-rose-300/80"
          >
            {hero.badge}
          </motion.span>

          <h1 className="relative text-4xl sm:text-6xl font-extrabold tracking-tight text-rose-950 mb-6 leading-tight">
            {hero.heading}
          </h1>

          <p className="relative text-lg sm:text-xl text-rose-900 font-bold mb-8 leading-relaxed">
            {hero.subtitle}
          </p>

          <div className="relative mb-8 flex flex-wrap items-center justify-center gap-3">
            <motion.button
              type="button"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.96 }}
              onClick={(e) => {
                e.stopPropagation();
                setVideoOpen(true);
              }}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-rose-500 to-pink-500 text-white text-sm sm:text-base font-bold shadow-[0_14px_34px_rgba(225,29,72,0.28)] transition"
            >
              <Film size={18} />
              <span>{hero.videoBtn}</span>
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onClick={(e) => {
                e.stopPropagation();
                setVideoOpen(true);
              }}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#FFD8E8] text-rose-900 border border-rose-300 text-sm sm:text-base font-bold hover:bg-[#FFB8D6] transition"
            >
              <Download size={17} />
              <span>{hero.exportBtn}</span>
            </motion.button>
          </div>

          <motion.div
            animate={{ y: [0, 7, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            className="relative inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold tracking-wider text-rose-700"
          >
            <Heart size={14} className="fill-rose-500 text-rose-500" />
            {hero.scrollHint}
          </motion.div>
        </motion.div>
      </section>

      <section className="max-w-5xl mx-auto px-6 pb-32 space-y-28 relative z-10">
        {STORY_BEATS.map((beat, index) => (
          <LovelyBeatCard
            key={beat.id}
            beat={beat}
            index={index}
            lang={lang}
            onSpawnEmoji={spawnEmoji}
          />
        ))}
      </section>
    </main>
  );
}