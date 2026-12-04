'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  AnimatePresence,
} from 'framer-motion';
import Lenis from 'lenis';
import { Heart, ArrowLeft } from 'lucide-react';

interface StoryBeat {
  id: number;
  era: string;
  title: string;
  storyText: string;
  images: [number] | [number, number];
  frameFlower: string;
  secondaryFlower: string;
  frameStyle: 'sunset' | 'berry' | 'peach';
  defaultReaction: string;
  reactions: string[];
}

interface BurstEffect {
  id: number;
  x: number;
  y: number;
  emoji: string;
}

const CLICK_FLOWERS = ['🌸', '🌷', '🌺', '💖', '🌹', '😂'];

const STORY_BEATS: StoryBeat[] = [
  {
    id: 1,
    era: 'एक साल से भी कम • नन्ही शुरुआत',
    title: 'ये कहानी है एक ऐसी लड़की की...',
    storyText:
      'सुनने में नाम जितना प्यारा और शांत लगता है ना... असलियत में बचपन से ही वो उतना ही बड़ा तूफ़ान थी! बात तब की है, जब वो एक साल की भी पूरी नहीं हुई थी!',
    images: [48, 53],
    frameFlower: '🌸',
    secondaryFlower: '🌷',
    frameStyle: 'sunset',
    defaultReaction: '🥺',
    reactions: ['🥺', '🌸', '😂', '❤️'],
  },
  {
    id: 2,
    era: 'प्लास्टिक की कुर्सी • नन्ही टॉफी',
    title: 'नन्हे हाथ में टॉफी और आँखों की चमक',
    storyText:
      'इतनी सी उम्र... और एक साधारण सी प्लास्टिक की कुर्सी पर बैठी हुई, अपने नन्हे से हाथ में एक टॉफी कस के पकड़े हुए! जो किसी अंकल ने प्यार से दी थी। देखने में बिल्कुल गुड़िया जैसी... लेकिन आँखों की चमक बता रही थी कि आगे चलकर ये पूरे मोहल्ले की नाक में दम करने वाली है!',
    images: [49, 51],
    frameFlower: '🍬',
    secondaryFlower: '🌸',
    frameStyle: 'berry',
    defaultReaction: '🤭',
    reactions: ['🤭', '🥺', '👀', '💖'],
  },
  {
    id: 3,
    era: 'लगभग छह साल • फुल टॉमबॉय',
    title: 'छोटे बाल और बेफिक्र टॉमबॉय अंदाज़',
    storyText:
      'जैसे-जैसे थोड़ी बड़ी हुई... लगभग छह साल की उम्र तक, उसके बाल बिल्कुल लड़कों जैसे छोटे-छोटे थे! फुल टॉमबॉय स्टाइल!',
    images: [1, 2],
    frameFlower: '🌼',
    secondaryFlower: '🌺',
    frameStyle: 'peach',
    defaultReaction: '😂',
    reactions: ['😂', '🔥', '😎', '🌼'],
  },
  {
    id: 4,
    era: 'अमरूद की चोरी • हाथ में माल',
    title: 'अमरूद चुराना और जेबें भर के भागना',
    storyText:
      'और उसका सबसे बड़ा काम क्या था? लोगों के हाते में घुस के... अमरूद चुराना! दीवारें कूदना, पेड़ से अमरूद तोड़ना, और जेबें भर के भाग जाना!',
    images: [26, 27],
    frameFlower: '🍏',
    secondaryFlower: '🌿',
    frameStyle: 'sunset',
    defaultReaction: '🏃‍♀️',
    reactions: ['🏃‍♀️', '😂', '🍏', '💀'],
  },
  {
    id: 5,
    era: 'दीवार और पगडंडी • तेज़ कदम',
    title: 'हाथों में अमरूद और बचपन की रफ़्तार',
    storyText:
      'अमरूद लिए हुए दीवारों और पेड़ों के बीच से निकल जाना उसके लिए रोज़ का एडवेंचर था—कोई भी आसानी से हाथ नहीं लगा सकता था।',
    images: [29, 30],
    frameFlower: '🍃',
    secondaryFlower: '🌸',
    frameStyle: 'berry',
    defaultReaction: '😅',
    reactions: ['😅', '🍃', '😂', '🌷'],
  },
  {
    id: 6,
    era: 'घर का दरवाज़ा • शिकायतों का दौर',
    title: 'दरवाज़े पर शिकायतें और दादाजी का गुस्सा',
    storyText:
      'अब भाई, चोरी करेगी तो शिकायत तो आएगी ही! रोज़ मोहल्ले वाले घर के दरवाज़े पर खड़े होकर शिकायत करते! दादाजी उससे इतना परेशान रहते कि उनका गुस्सा हर वक़्त सातवें आसमान पर रहता!',
    images: [18, 25],
    frameFlower: '🌺',
    secondaryFlower: '🌸',
    frameStyle: 'peach',
    defaultReaction: '😭',
    reactions: ['😭', '💀', '😅', '🌺'],
  },
  {
    id: 7,
    era: 'मम्मी-दादाजी की डांट • हरकतों का हिसाब',
    title: 'जब पानी सिर से ऊपर जाता...',
    storyText:
      'मम्मी भी रोज़ की इन हरकतों से तंग आ जातीं... और जब पानी सिर से ऊपर जाता, तो मम्मी और दादाजी दोनों से अच्छी-खासी मार भी पड़ती थी!',
    images: [4, 12],
    frameFlower: '🌷',
    secondaryFlower: '🌸',
    frameStyle: 'sunset',
    defaultReaction: '🙈',
    reactions: ['🙈', '😭', '😂', '🌷'],
  },
  {
    id: 8,
    era: 'जासूसी दिमाग • ड्रम के अंदर',
    title: 'जासूस भी फेल... ड्रम में छिपकर फिल्मी बचाव!',
    storyText:
      'लेकिन वो किसी के हाथ आने वाली कहाँ थी?! एक दिन जब उसने कोई बड़ा कांड किया, और दादाजी गुस्से में लाल-पीले होकर उसे ढूंढने निकले... तो इस छोटी सी शैतान ने ऐसा दिमाग लगाया कि बड़े-बड़े जासूस भी फेल हो जाएं! वो सीधा घर के अंदर रखे अनाज वाले बड़े से ड्रम में घुस के छिप गई! दादाजी गुस्से में भड़कते हुए बिल्कुल उस ड्रम के पास से गुज़रे... लेकिन साँस रोके बैठी वो पकड़ी ही नहीं गई! उस दिन वो बिल्कुल फिल्मी अंदाज़ में बच निकली!',
    images: [14, 15],
    frameFlower: '🪷',
    secondaryFlower: '🌺',
    frameStyle: 'berry',
    defaultReaction: '🤫',
    reactions: ['🤫', '😂', '💀', '👏'],
  },
  {
    id: 9,
    era: 'जामुन का मौसम • पत्थर का निशाना',
    title: 'निशाना चूका और सीधा सिर पर धड़ाम!',
    storyText:
      'और रुको... कहानी यहीं खत्म नहीं होती! जब जामुन का मौसम आता, तो वो रोज़ बगीचे में जामुन तोड़ने पहुँच जाती! पेड़ पर चढ़ना मुश्किल होता, तो सीधा पत्थर मार के जामुन तोड़ती! लेकिन एक दिन... निशाना ऐसा चूका कि पत्थर जामुन को लगने के बजाय, सीधा किसी के सिर पर जा लगा! धड़ाम! बस फिर क्या था... मोहल्ले में हंगामा, घर पर ज़बरदस्त डांट, और मम्मी से एक और ज़ोरदार मार!',
    images: [22, 23],
    frameFlower: '🫐',
    secondaryFlower: '🌸',
    frameStyle: 'peach',
    defaultReaction: '💀',
    reactions: ['💀', '😂', '🙈', '😭'],
  },
  {
    id: 10,
    era: 'कर्म का हिसाब • माथे की चोट',
    title: 'माथे पर लगा पत्थर और वो लड़का जो भागा नहीं',
    storyText:
      'पर कहते हैं ना... कर्म लौट कर ज़रूर आता है! कुछ ही दिन बाद, बगीचे में खेलते-खेलते किसी लड़के का फेंका हुआ पत्थर... सीधा उसके खुद के माथे पर आ लगा! चोट लगी, दर्द हुआ... लेकिन वो लड़का भागा नहीं! वो खुद उसको साथ लेकर उसके घर आया, और उसकी मम्मी को सारी बात बताई। फिर मम्मी ने उसके माथे पर दवाई लगाई और उसका इलाज किया। उस दिन शायद पहली बार उसे पता चला कि पत्थर लगने पर कैसा लगता है!',
    images: [13, 35],
    frameFlower: '🪷',
    secondaryFlower: '💗',
    frameStyle: 'sunset',
    defaultReaction: '🥺',
    reactions: ['🥺', '💔', '💗', '🙏'],
  },
  {
    id: 11,
    era: 'क्लास फोर • हादसा और ओवरथिंकिंग',
    title: 'क्या मैं अच्छी नहीं दिखती?',
    storyText:
      'इसके बाद जब वो क्लास फोर में पहुँची... तब एक हादसा हो गया। गरम चावल के माड़ से उसके चेहरे के एक साइड में थोड़ा सा जल गया। चोट तो वक़्त के साथ भर गई... लेकिन उसके दिमाग में एक गहरी ओवरथिंकिंग बैठ गई! वो अक्सर यही सोचती रहती — क्या मैं अच्छी नहीं दिखती? क्या मुझे कोई पसंद नहीं करेगा?',
    images: [11, 19],
    frameFlower: '🥀',
    secondaryFlower: '🌸',
    frameStyle: 'berry',
    defaultReaction: '😔',
    reactions: ['😔', '🥺', '🤗', '🥀'],
  },
  {
    id: 12,
    era: 'आईने के पल • खामोश सवाल',
    title: 'खुद को परखती हुई बढ़ती उम्र',
    storyText:
      'धीरे-धीरे दिन बदलते गए, लेकिन खुद को लेकर मन में उठने वाले छोटे-छोटे सवाल कभी-कभी उसे रोक देते थे।',
    images: [20, 28],
    frameFlower: '🌷',
    secondaryFlower: '💕',
    frameStyle: 'peach',
    defaultReaction: '💭',
    reactions: ['💭', '💕', '🥺', '🌷'],
  },
  {
    id: 13,
    era: 'सबसे प्यारी कमज़ोरी • गोलगप्पे',
    title: 'सारा ग़म चुटकियों में गायब — गोलगप्पे!',
    storyText:
      'लेकिन एक चीज़ थी जो उसका सारा ग़म चुटकियों में गायब कर देती थी — गोलगप्पे! गोलगप्पे उसकी कमज़ोरी थे! जब वो ट्यूशन जाती, तो मम्मी थोड़े पैसे देतीं और वो सीधा गोलगप्पे खाने पहुँच जाती!',
    images: [3, 21],
    frameFlower: '🌺',
    secondaryFlower: '😋',
    frameStyle: 'sunset',
    defaultReaction: '🤤',
    reactions: ['🤤', '😋', '😂', '🌺'],
  },
  {
    id: 14,
    era: 'ट्यूशन की फीस • दो सौ रुपये',
    title: 'पूरा महीना सिर्फ गोलगप्पे खा-खा कर उड़ा दिए!',
    storyText:
      'और एक बार तो उसने हद ही पार कर दी! मम्मी ने ट्यूशन की फीस के लिए दो सौ रुपये दिए थे... और उसने पूरे के पूरे दो सौ रुपये, पूरा महीना सिर्फ गोलगप्पे खा-खा कर उड़ा दिए!',
    images: [5, 16],
    frameFlower: '🌸',
    secondaryFlower: '🎉',
    frameStyle: 'berry',
    defaultReaction: '🤣',
    reactions: ['🤣', '💀', '💸', '🤤'],
  },
  {
    id: 15,
    era: 'चटोरापन • मीठी-तीखी यादें',
    title: 'एक प्लेट नहीं, पूरा महीना गोलगप्पों के नाम!',
    storyText:
      'गोलगप्पों के आगे उसका चटोरापन और खुशी दोनों बेहिसाब थे—हर बाइट के साथ बचपन की एक नई मस्ती जुड़ी थी।',
    images: [6, 8],
    frameFlower: '🌼',
    secondaryFlower: '💖',
    frameStyle: 'peach',
    defaultReaction: '😋',
    reactions: ['😋', '💖', '😂', '🌼'],
  },
  {
    id: 16,
    era: 'रोलरकोस्टर बचपन • बेर और शरारत',
    title: 'इतनी मार, इतनी डांट... लेकिन क्या वो सुधरी?',
    storyText:
      'इतनी मार, इतनी डांट... लेकिन क्या वो सुधरी? बिल्कुल नहीं! खेत में बेर का पेड़ था, वहाँ जाकर बेर तोड़ती... कोई देख लेता तो फिर घर आकर शिकायत! दीवारें कूद कर अमरूद चुराना, खेत में पेड़ पर चढ़ के बेर तोड़ना, और पत्थर मार के जामुन गिराना... उसका बचपन किसी रोलरकोस्टर से कम नहीं था!',
    images: [31, 32],
    frameFlower: '🌺',
    secondaryFlower: '🌷',
    frameStyle: 'sunset',
    defaultReaction: '🎢',
    reactions: ['🎢', '😂', '🙌', '🌺'],
  },
  {
    id: 17,
    era: 'लगभग पंद्रह साल • फ्री फायर की एंट्री',
    title: 'नई दोस्तें, बदलता वक़्त और फ्री फायर!',
    storyText:
      'फिर धीरे-धीरे समय बदला। उसकी कुछ दोस्त बनीं, जो थोड़ा-बहुत उसकी ही तरह मस्ती करती थीं। और जब वो लगभग पंद्रह साल की हुई... तब उसकी ज़िंदगी में एंट्री हुई — फ्री फायर की! शुरुआत में वो थोड़ा नूब, थोड़ा प्रो थी।',
    images: [36, 37],
    frameFlower: '🌸',
    secondaryFlower: '⚡',
    frameStyle: 'berry',
    defaultReaction: '🎮',
    reactions: ['🎮', '🔥', '😂', '🌸'],
  },
  {
    id: 18,
    era: 'चालाक जुगाड़ • नई आईडी',
    title: 'प्रो बंदों से बचकर नूब-बॉट lobbies में धमाल',
    storyText:
      'उसे प्रो बंदों के हाथों मरना बिल्कुल पसंद नहीं था! जैसे ही गेम में प्रो प्लेयर्स आते, वो तुरंत नई आईडी बना लेती! ताकि गेम में नूब और बॉट बंदे आएं... और वो उन्हें धड़ाधड़ मार के खुश हो जाए!',
    images: [38, 39],
    frameFlower: '🌷',
    secondaryFlower: '😄',
    frameStyle: 'peach',
    defaultReaction: '😏',
    reactions: ['😏', '🤣', '👾', '🔥'],
  },
  {
    id: 19,
    era: 'लॉबी का पहला जादू • डांस इमोट',
    title: 'फ्रेंड लिस्ट में वो लड़का और "चलो, डांस करो!"',
    storyText:
      'बस ऐसे ही एक दिन गेम खेलते-खेलते... उसकी फ्रेंड लिस्ट में एक लड़का आ गया! दोनों कैसे जुड़े, ये तो खुद उन दोनों को भी नहीं पता! लेकिन पहली बार जब वो लॉबी में साथ आए... तो उसने सीधा बोल दिया — चलो, डांस करो! और उस लड़के ने इमोट के ज़रिए ज़बरदस्त डांस करके दिखा दिया! वो खुद कहती है... उसे वही बात सबसे ज़्यादा पसंद आई थी!',
    images: [40, 41],
    frameFlower: '💃',
    secondaryFlower: '🌸',
    frameStyle: 'sunset',
    defaultReaction: '💃',
    reactions: ['💃', '🤭', '😍', '🌸'],
  },
  {
    id: 20,
    era: 'दोस्ती से प्यार तक • रिलेशनशिप',
    title: 'दोस्त, बेस्ट फ्रेंड, बेस्टी, बेस्टू... और प्यार',
    storyText:
      'धीरे-धीरे बातें बढ़ीं... दोनों दोस्त बने, फिर बेस्ट फ्रेंड, बेस्टी, बेस्टू... और फिर क्या था, दोनों रिलेशनशिप में आ गए!',
    images: [42, 43],
    frameFlower: '💖',
    secondaryFlower: '🌷',
    frameStyle: 'berry',
    defaultReaction: '🥰',
    reactions: ['🥰', '💖', '🫶', '🌷'],
  },
  {
    id: 21,
    era: 'सच्चा प्यार • अटेंशन की चाह',
    title: 'वो लड़का जो उसे गलत साबित करते-करते सच्चा प्यार कर बैठा',
    storyText:
      'लेकिन उसका ओवरथिंकिंग वाला दिमाग कहाँ शांत होने वाला था?! वो उस लड़के को भी हमेशा यही बोलती रहती — मैं अच्छी नहीं दिखती हूँ, कौन ही पसंद करेगा मुझे? और इसी चक्कर में... उसे गलत साबित करने के लिए, वो लड़का उससे सच्चा प्यार कर बैठा!',
    images: [44, 45],
    frameFlower: '🌹',
    secondaryFlower: '💗',
    frameStyle: 'peach',
    defaultReaction: '❤️',
    reactions: ['❤️', '🥺', '🌹', '😭'],
  },
  {
    id: 22,
    era: 'आज भी वही सिलसिला • प्रीति',
    title: 'मीठी नोक-झोंक, प्यारा पागलपन और हीरो — प्रीति!',
    storyText:
      'वो लड़का आज भी उसे रोज़ समझाता है, प्यार से यकीन दिलाता है... शायद प्यार और अटेंशन इतना पसंद है कि जानबूझकर ऐसी बातें करती है ताकि बार-बार तारीफ़ मिले! आज भी वही प्यार, वही केयरिंग, वही मीठी सी नोक-झोंक और वही प्यारा सा पागलपन चल रहा है—और इस पूरी तूफ़ानी, शैतान और मासूम सी कहानी की हीरो का नाम है — प्रीति!',
    images: [46, 47],
    frameFlower: '💐',
    secondaryFlower: '💖',
    frameStyle: 'sunset',
    defaultReaction: '💐',
    reactions: ['💐', '💖', '😂', '🥰'],
  },
];

/**
 * 3D Thin Metallic Thread Bail:
 * - Delicate metallic thread-thin hanging strands (a bit shorter from the top)
 * - Very sparse, tiny metallic leaves
 * - Richly adorned with 3D metallic blossoms (rose gold, gold, pearl pink)
 */
function TreeBail3DCanvas() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const scrollOffsetRef = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight || 1;
      scrollOffsetRef.current = Math.min(
        1,
        Math.max(0, window.scrollY / maxScroll)
      );
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      45,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    camera.position.set(0, 0, 12);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.appendChild(renderer.domElement);

    // Specular lighting to highlight metallic PBR reflections
    const ambientLight = new THREE.AmbientLight(0xfff5f8, 1.1);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
    keyLight.position.set(6, 9, 10);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xffd6e7, 1.6);
    fillLight.position.set(-7, 4, 8);
    scene.add(fillLight);

    const rimLight = new THREE.PointLight(0xfbbf24, 2.0, 28);
    rimLight.position.set(0, 6, 7);
    scene.add(rimLight);

    const bailGroup = new THREE.Group();
    scene.add(bailGroup);

    // Tiny sparse metallic leaf geometry
    const tinyLeafShape = new THREE.Shape();
    tinyLeafShape.moveTo(0, 0);
    tinyLeafShape.quadraticCurveTo(0.11, 0.1, 0.07, 0.28);
    tinyLeafShape.quadraticCurveTo(0.02, 0.38, 0, 0.42);
    tinyLeafShape.quadraticCurveTo(-0.02, 0.38, -0.07, 0.28);
    tinyLeafShape.quadraticCurveTo(-0.11, 0.1, 0, 0);

    const tinyLeafGeo = new THREE.ExtrudeGeometry(tinyLeafShape, {
      depth: 0.015,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.008,
      bevelThickness: 0.008,
    });

    // Sculpted flower petal geometry for 3D metallic blossoms
    const petalShape = new THREE.Shape();
    petalShape.moveTo(0, 0);
    petalShape.bezierCurveTo(0.12, 0.08, 0.16, 0.26, 0, 0.34);
    petalShape.bezierCurveTo(-0.16, 0.26, -0.12, 0.08, 0, 0);

    const petalGeo = new THREE.ExtrudeGeometry(petalShape, {
      depth: 0.02,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.01,
      bevelThickness: 0.01,
    });

    const centerBudGeo = new THREE.SphereGeometry(0.055, 14, 14);

    // Metallic PBR Materials
    const metallicThreadMat = new THREE.MeshStandardMaterial({
      color: 0xd4af37, // Brushed gold metallic thread
      metalness: 0.92,
      roughness: 0.22,
    });

    const tinyLeafMat = new THREE.MeshStandardMaterial({
      color: 0x3b7a57,
      metalness: 0.78,
      roughness: 0.28,
    });

    const flowerMetallicMats = [
      new THREE.MeshStandardMaterial({
        color: 0xf472b6, // Metallic Rose Pink
        metalness: 0.86,
        roughness: 0.2,
      }),
      new THREE.MeshStandardMaterial({
        color: 0xe11d48, // Metallic Crimson Rose
        metalness: 0.85,
        roughness: 0.22,
      }),
      new THREE.MeshStandardMaterial({
        color: 0xfbcfe8, // Metallic Pearl Blush
        metalness: 0.88,
        roughness: 0.18,
      }),
      new THREE.MeshStandardMaterial({
        color: 0xf59e0b, // Metallic Rose-Gold
        metalness: 0.92,
        roughness: 0.18,
      }),
    ];

    const flowerCenterMat = new THREE.MeshStandardMaterial({
      color: 0xfde047,
      metalness: 0.95,
      roughness: 0.15,
    });

    function createMetallicFlower(petalMat: THREE.Material, scale: number) {
      const flower = new THREE.Group();
      const petalCount = 5;

      for (let k = 0; k < petalCount; k++) {
        const angle = (k / petalCount) * Math.PI * 2;
        const petal = new THREE.Mesh(petalGeo, petalMat);
        petal.rotation.z = angle;
        petal.rotation.x = 0.35; // Cupped 3D blossom tilt
        flower.add(petal);
      }

      const bud = new THREE.Mesh(centerBudGeo, flowerCenterMat);
      bud.position.z = 0.03;
      flower.add(bud);

      flower.scale.setScalar(scale);
      return flower;
    }

    interface HangingThreadItem {
      pivot: THREE.Group;
      baseY: number;
      phase: number;
      speed: number;
      swayAmp: number;
      flowers: Array<{ group: THREE.Group; phase: number; baseRotZ: number }>;
    }

    const threads: HangingThreadItem[] = [];
    const threadCount = 15;

    for (let i = 0; i < threadCount; i++) {
      const t = i / (threadCount - 1);
      const baseX = (t - 0.5) * 14.8;
      const baseY = 6.2 + Math.sin(i * 1.5) * 0.25;
      // Shorter delicate hanging thread length
      const length = 1.45 + ((i * 29) % 7) * 0.15;

      const pivot = new THREE.Group();
      pivot.position.set(baseX, baseY, (i % 3) * 0.35 - 0.35);
      bailGroup.add(pivot);

      // Ultra-thin metallic thread curve
      const curvePoints: THREE.Vector3[] = [];
      const segments = 10;
      for (let s = 0; s <= segments; s++) {
        const u = s / segments;
        const xWave = Math.sin(u * Math.PI * 1.8 + i) * 0.07;
        const zWave = Math.cos(u * Math.PI * 1.4 + i) * 0.06;
        curvePoints.push(new THREE.Vector3(xWave, -u * length, zWave));
      }
      const curve = new THREE.CatmullRomCurve3(curvePoints);
      const threadGeo = new THREE.TubeGeometry(curve, 16, 0.011, 6, false);
      const threadMesh = new THREE.Mesh(threadGeo, metallicThreadMat);
      pivot.add(threadMesh);

      // Very few, small metallic leaves (only 1 or 2 tiny leaves per thread)
      const tinyLeafSpots = i % 2 === 0 ? [0.35] : [0.28, 0.65];
      tinyLeafSpots.forEach((uSpot, idx) => {
        const pt = curve.getPoint(uSpot);
        const side = idx % 2 === 0 ? 1 : -1;
        const tinyLeaf = new THREE.Mesh(tinyLeafGeo, tinyLeafMat);
        tinyLeaf.scale.setScalar(0.55);
        tinyLeaf.position.copy(pt);
        tinyLeaf.rotation.set(0.15 * side, side * 0.3, side * 0.85);
        pivot.add(tinyLeaf);
      });

      // Full of metallic 3D blossoms attached closely along the thread
      const threadFlowers: Array<{
        group: THREE.Group;
        phase: number;
        baseRotZ: number;
      }> = [];
      const flowerCount = 6;

      for (let f = 0; f < flowerCount; f++) {
        const u = 0.16 + (f / (flowerCount - 1)) * 0.84;
        const pt = curve.getPoint(u);
        const mat = flowerMetallicMats[(i + f) % flowerMetallicMats.length];
        const fScale = f === flowerCount - 1 ? 0.72 : 0.56 + (f % 2) * 0.1;

        const flower = createMetallicFlower(mat, fScale);
        const sideOffset = (f % 2 === 0 ? 1 : -1) * 0.04;
        flower.position.set(pt.x + sideOffset, pt.y, pt.z + 0.04);
        const baseRotZ = (f * 0.9 + i) % (Math.PI * 2);
        flower.rotation.set(0.22, (f % 2 === 0 ? 1 : -1) * 0.25, baseRotZ);
        pivot.add(flower);

        threadFlowers.push({
          group: flower,
          phase: i * 0.6 + f * 0.8,
          baseRotZ,
        });
      }

      threads.push({
        pivot,
        baseY,
        phase: i * 0.68,
        speed: 1.2 + (i % 4) * 0.16,
        swayAmp: 0.075 + (i % 3) * 0.02,
        flowers: threadFlowers,
      });
    }

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    let frameId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();
      const scrollVal = scrollOffsetRef.current;

      for (let i = 0; i < threads.length; i++) {
        const item = threads[i];
        const breeze = Math.sin(elapsed * item.speed + item.phase) * item.swayAmp;
        const scrollSwing =
          Math.sin(scrollVal * Math.PI * 2 + item.phase) * 0.1;
        item.pivot.rotation.z = breeze + scrollSwing;
        item.pivot.rotation.x = Math.cos(elapsed * 0.9 + item.phase) * 0.05;
        item.pivot.position.y =
          item.baseY + Math.sin(elapsed * 1.15 + item.phase) * 0.045;

        for (let f = 0; f < item.flowers.length; f++) {
          const fl = item.flowers[f];
          fl.group.rotation.z =
            fl.baseRotZ + Math.sin(elapsed * 1.6 + fl.phase) * 0.18;
        }
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', handleResize);
      tinyLeafGeo.dispose();
      petalGeo.dispose();
      centerBudGeo.dispose();
      metallicThreadMat.dispose();
      tinyLeafMat.dispose();
      flowerCenterMat.dispose();
      flowerMetallicMats.forEach((m) => m.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-20 overflow-hidden"
    />
  );
}

function getTrendyFrameClasses(style: StoryBeat['frameStyle']) {
  if (style === 'sunset') {
    return 'rounded-[2.4rem] p-[10px] bg-gradient-to-br from-rose-400 via-pink-300 to-amber-300 shadow-[0_26px_65px_rgba(244,63,94,0.25)]';
  }
  if (style === 'berry') {
    return 'rounded-[2.6rem] p-[10px] bg-gradient-to-tr from-fuchsia-500 via-pink-400 to-rose-300 shadow-[0_26px_65px_rgba(217,70,239,0.23)]';
  }
  return 'rounded-[2.4rem] p-[10px] bg-gradient-to-bl from-pink-500 via-rose-300 to-orange-200 shadow-[0_26px_65px_rgba(236,72,153,0.24)]';
}

function LovelyBeatCard({
  beat,
  index,
  onSpawnEmoji,
}: {
  beat: StoryBeat;
  index: number;
  onSpawnEmoji: (emoji: string, x: number, y: number) => void;
}) {
  const isEven = index % 2 === 0;
  const [activeIdx, setActiveIdx] = useState(0);
  const [selectedEmoji, setSelectedEmoji] = useState(beat.defaultReaction);

  useEffect(() => {
    beat.images.forEach((num) => {
      const preloader = new window.Image();
      preloader.src = `/image/${num}.png`;
    });
  }, [beat.images]);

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

  const risingStreams = [
    {
      emoji: selectedEmoji,
      left: '22%',
      duration: 2.8,
      delay: 0,
      drift: -10,
    },
    {
      emoji: beat.reactions[1] ?? selectedEmoji,
      left: '50%',
      duration: 3.2,
      delay: 0.9,
      drift: 12,
    },
    {
      emoji: beat.reactions[2] ?? beat.frameFlower,
      left: '74%',
      duration: 2.9,
      delay: 1.7,
      drift: -8,
    },
  ];

  return (
    <motion.article
      initial={{ opacity: 0, y: 52 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
      className={`flex flex-col ${
        isEven ? 'md:flex-row' : 'md:flex-row-reverse'
      } items-center justify-center gap-10 md:gap-14`}
    >
      <div className="relative shrink-0 w-full max-w-[348px] sm:max-w-[378px]">
        <motion.span
          animate={{ rotate: [-10, 14, -10], scale: [1, 1.15, 1] }}
          transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-4 -left-3 z-20 text-3xl drop-shadow-md select-none pointer-events-none"
        >
          {beat.frameFlower}
        </motion.span>

        <motion.span
          animate={{ scale: [1, 1.16, 1], rotate: [0, 8, -8, 0] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-4 -right-2 z-20 px-2.5 py-1 rounded-full bg-white/95 border border-pink-200 shadow-md text-2xl select-none pointer-events-none"
        >
          {selectedEmoji}
        </motion.span>

        <motion.span
          animate={{ rotate: [12, -12, 12], y: [0, -6, 0] }}
          transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -bottom-4 -right-3 z-20 text-3xl drop-shadow-md select-none pointer-events-none"
        >
          {beat.secondaryFlower}
        </motion.span>

        <motion.div
          animate={{
            y: [0, -7, 0],
            rotate: isEven ? [-1, 1, -1] : [1, -1, 1],
          }}
          transition={{
            duration: 5 + (index % 3),
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          whileHover={{ scale: 1.03, y: -10, rotate: 0 }}
          className={getTrendyFrameClasses(beat.frameStyle)}
        >
          <div className="bg-white/90 backdrop-blur-md p-2.5 rounded-[1.85rem]">
            <div className="relative w-full h-[460px] sm:h-[500px] rounded-[1.45rem] overflow-hidden bg-pink-100/70">
              <img
                src={`/image/${beat.images[0]}.png`}
                alt={beat.title}
                className="w-full h-full object-cover"
              />

              <AnimatePresence>
                <motion.img
                  key={`${beat.id}-${currentImageNumber}-${activeIdx}`}
                  src={`/image/${currentImageNumber}.png`}
                  alt={beat.title}
                  initial={{ opacity: 0, scale: 1.06 }}
                  animate={{ opacity: 1, scale: [1.02, 1.07, 1.02] }}
                  exit={{ opacity: 0 }}
                  transition={{
                    opacity: { duration: 0.55, ease: 'easeInOut' },
                    scale: { duration: 8, repeat: Infinity, ease: 'easeInOut' },
                  }}
                  className="absolute inset-0 w-full h-full object-cover"
                />
              </AnimatePresence>

              {risingStreams.map((stream, streamIdx) => (
                <motion.span
                  key={`${beat.id}-${streamIdx}-${stream.emoji}`}
                  initial={{
                    bottom: 10,
                    opacity: 0,
                    scale: 0.55,
                    x: 0,
                  }}
                  animate={{
                    bottom: [10, 120, 235],
                    opacity: [0, 1, 0.9, 0],
                    scale: [0.55, 1.25, 0.95],
                    x: [0, stream.drift, -stream.drift * 0.5],
                  }}
                  transition={{
                    duration: stream.duration,
                    repeat: Infinity,
                    delay: stream.delay,
                    ease: 'easeOut',
                  }}
                  style={{ left: stream.left }}
                  className="pointer-events-none absolute z-20 -translate-x-1/2 text-3xl drop-shadow-[0_4px_10px_rgba(0,0,0,0.28)] select-none"
                >
                  {stream.emoji}
                </motion.span>
              ))}

              <motion.div
                animate={{ x: ['-130%', '230%'] }}
                transition={{
                  duration: 4.2,
                  repeat: Infinity,
                  repeatDelay: 2.5,
                  ease: 'easeInOut',
                }}
                className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/30 to-transparent -skew-x-12"
              />

              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-pink-950/15 via-transparent to-white/10" />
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
                        : 'w-2.5 bg-pink-200 hover:bg-pink-300'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, x: isEven ? 26 : -26 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.65, delay: 0.1, ease: 'easeOut' }}
        className="max-w-md space-y-4 text-center md:text-left"
      >
        <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/90 text-xs font-bold tracking-wide text-rose-600 shadow-sm border border-pink-200/80">
          <span>{beat.frameFlower}</span>
          {beat.era}
        </span>

        <h2 className="text-2xl sm:text-3xl font-extrabold text-rose-950 leading-snug">
          {beat.title}
        </h2>

        <p className="text-base sm:text-lg text-slate-700 leading-relaxed">
          {beat.storyText}
        </p>

        <div className="pt-2 flex flex-wrap items-center justify-center md:justify-start gap-2">
          {beat.reactions.map((emoji) => {
            const isSelected = selectedEmoji === emoji;
            return (
              <motion.button
                key={emoji}
                type="button"
                whileHover={{ scale: 1.18, y: -2 }}
                whileTap={{ scale: 0.9 }}
                onClick={(e) => handleReactionClick(emoji, e)}
                className={`px-3 py-1.5 rounded-full text-lg transition-all border ${
                  isSelected
                    ? 'bg-pink-200/90 border-pink-400 shadow-sm scale-105'
                    : 'bg-white/85 border-pink-200/80 hover:bg-pink-100'
                }`}
              >
                {emoji}
              </motion.button>
            );
          })}
        </div>
      </motion.div>
    </motion.article>
  );
}

export default function StoryPage() {
  const [bursts, setBursts] = useState<BurstEffect[]>([]);
  const [heartPageOpen, setHeartPageOpen] = useState(false);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 130,
    damping: 22,
  });

  const backgroundColor = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    ['#FFF2F7', '#FFE6F0', '#FCD6E8']
  );

  useEffect(() => {
    const lenis = new Lenis({ duration: 1.25, smoothWheel: true });
    let rafId: number;

    function raf(time: number) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  function spawnEmoji(emoji: string, x: number, y: number) {
    const id = Date.now() + Math.random();
    setBursts((prev) => [...prev.slice(-18), { id, x, y, emoji }]);

    setTimeout(() => {
      setBursts((prev) => prev.filter((item) => item.id !== id));
    }, 950);
  }

  function handleCanvasClick(e: React.MouseEvent<HTMLElement>) {
    if (heartPageOpen) return;
    const target = e.target as HTMLElement;
    if (target.closest('button')) return;

    const emoji =
      CLICK_FLOWERS[Math.floor(Math.random() * CLICK_FLOWERS.length)];
    spawnEmoji(emoji, e.clientX, e.clientY);
  }

  return (
    <motion.main
      onClick={handleCanvasClick}
      style={{ backgroundColor }}
      className="min-h-screen text-slate-800 overflow-x-hidden selection:bg-pink-200 relative"
    >
      <TreeBail3DCanvas />

      <motion.div
        style={{ scaleX: smoothProgress, transformOrigin: '0% 50%' }}
        className="fixed top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-rose-500 via-pink-500 to-amber-400 z-40"
      />

      <button
        type="button"
        aria-label="Open Heart Page"
        onClick={(e) => {
          e.stopPropagation();
          setHeartPageOpen(true);
        }}
        className="fixed top-5 right-5 z-40 w-11 h-11 rounded-full bg-white/85 backdrop-blur-md border border-rose-200/90 shadow-[0_10px_28px_rgba(225,29,72,0.18)] flex items-center justify-center font-serif italic text-xl font-bold text-rose-600 hover:bg-rose-500 hover:text-white hover:scale-105 transition-all"
      >
        i
      </button>

      <AnimatePresence>
        {heartPageOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-gradient-to-br from-rose-100 via-pink-100 to-rose-200"
          >
            <button
              type="button"
              onClick={() => setHeartPageOpen(false)}
              className="fixed top-5 left-5 z-20 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/85 backdrop-blur-md border border-rose-200 text-sm font-semibold text-rose-700 shadow-md hover:bg-white transition"
            >
              <ArrowLeft size={16} />
              Back
            </button>

            <motion.div
              animate={{
                scale: [0.92, 1.14, 0.92],
                rotate: [-3, 3, -3],
              }}
              transition={{
                duration: 6.5,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="w-[88vmin] h-[88vmin] flex items-center justify-center pointer-events-none select-none"
            >
              <svg
                viewBox="0 0 24 24"
                className="w-full h-full fill-rose-500 drop-shadow-[0_24px_70px_rgba(225,29,72,0.38)]"
              >
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        animate={{
          scale: [1, 1.16, 1],
          x: [0, 30, 0],
          y: [0, -20, 0],
        }}
        transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
        className="fixed -top-32 -left-28 w-[28rem] h-[28rem] rounded-full bg-rose-200/40 blur-3xl pointer-events-none"
      />
      <motion.div
        animate={{
          scale: [1.1, 0.96, 1.1],
          x: [0, -28, 0],
          y: [0, 24, 0],
        }}
        transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
        className="fixed top-1/3 -right-32 w-[28rem] h-[28rem] rounded-full bg-pink-300/35 blur-3xl pointer-events-none"
      />
      <motion.div
        animate={{
          scale: [1, 1.14, 1],
          x: [0, 20, 0],
          y: [0, -22, 0],
        }}
        transition={{ duration: 13, repeat: Infinity, ease: 'easeInOut' }}
        className="fixed -bottom-32 left-1/4 w-[26rem] h-[26rem] rounded-full bg-amber-200/30 blur-3xl pointer-events-none"
      />

      <motion.span
        animate={{ y: [0, -18, 0], rotate: [0, 16, 0] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
        className="fixed top-20 left-7 text-3xl pointer-events-none opacity-85 z-10 select-none"
      >
        🌸
      </motion.span>

      <motion.span
        animate={{ y: [0, -14, 0], rotate: [0, -12, 0] }}
        transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
        className="fixed top-36 right-8 text-2xl pointer-events-none opacity-80 z-10 select-none"
      >
        😂
      </motion.span>

      <motion.span
        animate={{ y: [0, 16, 0], rotate: [0, -14, 0] }}
        transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
        className="fixed bottom-20 right-7 text-3xl pointer-events-none opacity-85 z-10 select-none"
      >
        🌷
      </motion.span>

      <motion.span
        animate={{ y: [0, 14, 0], rotate: [0, 12, 0] }}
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
            animate={{ opacity: 0, scale: 1.8, y: burst.y - 76 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
            className="fixed top-0 left-0 text-2xl pointer-events-none z-50 select-none"
          >
            {burst.emoji}
          </motion.span>
        ))}
      </AnimatePresence>

      <section className="min-h-screen flex flex-col items-center justify-center text-center px-6 py-20 relative z-10">
        <motion.div
          animate={{ y: [0, -5, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
          initial={{ opacity: 0, y: 26, scale: 0.96 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="max-w-2xl bg-white/80 backdrop-blur-md px-8 py-12 rounded-[2.5rem] shadow-[0_22px_65px_rgba(236,72,153,0.16)] border border-pink-200/90"
        >
          <motion.span
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-rose-50 text-xs sm:text-sm font-semibold text-rose-600 mb-6 border border-pink-200"
          >
            🌸 बचपन से टीनएज तक • प्रीति की कहानी 🌷
          </motion.span>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-rose-950 mb-6 leading-tight">
            ये कहानी है एक ऐसी लड़की की...
          </h1>

          <p className="text-lg sm:text-xl text-slate-700 mb-10 leading-relaxed">
            सुनने में नाम जितना प्यारा और शांत लगता है ना... असलियत में बचपन से ही वो उतना ही बड़ा तूफ़ान थी!
          </p>

          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 1.8, repeat: Infinity }}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold tracking-wider text-rose-500"
          >
            <Heart size={14} className="fill-rose-400 text-rose-400" />
            धीरे-धीरे नीचे स्क्रॉल करें ↓
          </motion.div>
        </motion.div>
      </section>

      <section className="max-w-5xl mx-auto px-6 pb-32 space-y-28 relative z-10">
        {STORY_BEATS.map((beat, index) => (
          <LovelyBeatCard
            key={beat.id}
            beat={beat}
            index={index}
            onSpawnEmoji={spawnEmoji}
          />
        ))}
      </section>
    </motion.main>
  );
}