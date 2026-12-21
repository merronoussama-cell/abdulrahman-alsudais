import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ActivityIndicator, FlatList, Image, SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { useFonts } from '@expo-google-fonts/amiri-quran/useFonts';
import { AmiriQuran_400Regular } from '@expo-google-fonts/amiri-quran/400Regular';

const ADHKAR_CATEGORIES = [
 {
  "id": "morning",
  "title": "أذكار الصباح",
  "subtitle": "أذكار الصباح من حصن المسلم",
  "icon": "☀",
  "items": [
   {
    "id": "m1",
    "text": "اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ لَهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ مَنْ ذَا الَّذِي يَشْفَعُ عِنْدَهُ إِلَّا بِإِذْنِهِ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ وَلَا يُحِيطُونَ بِشَيْءٍ مِنْ عِلْمِهِ إِلَّا بِمَا شَاءَ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ وَلَا يَئُودُهُ حِفْظُهُمَا وَهُوَ الْعَلِيُّ الْعَظِيمُ",
    "count": 1,
    "reference": "آية الكرسي؛ سورة البقرة: 255. حصن المسلم، باب أذكار الصباح والمساء."
   },
   {
    "id": "m2",
    "text": "قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ",
    "count": 3,
    "reference": "سورة الإخلاص؛ حصن المسلم، باب أذكار الصباح والمساء."
   },
   {
    "id": "m3",
    "text": "قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۝ مِنْ شَرِّ مَا خَلَقَ ۝ وَمِنْ شَرِّ غَاسِقٍ إِذَا وَقَبَ ۝ وَمِنْ شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ۝ وَمِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ",
    "count": 3,
    "reference": "سورة الفلق؛ حصن المسلم، باب أذكار الصباح والمساء."
   },
   {
    "id": "m4",
    "text": "قُلْ أَعُوذُ بِرَبِّ النَّاسِ ۝ مَلِكِ النَّاسِ ۝ إِلَٰهِ النَّاسِ ۝ مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ۝ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ۝ مِنَ الْجِنَّةِ وَالنَّاسِ",
    "count": 3,
    "reference": "سورة الناس؛ حصن المسلم، باب أذكار الصباح والمساء."
   },
   {
    "id": "m5",
    "text": "أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَذَا الْيَوْمِ وَخَيْرَ مَا بَعْدَهُ، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَذَا الْيَوْمِ وَشَرِّ مَا بَعْدَهُ، رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ",
    "count": 1,
    "reference": "صحيح مسلم 2723؛ حصن المسلم، باب أذكار الصباح والمساء."
   },
   {
    "id": "m6",
    "text": "اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ",
    "count": 1,
    "reference": "حصن المسلم، باب أذكار الصباح والمساء؛ وتُقرأ صيغة المساء: اللهم بك أمسينا... وإليك المصير."
   },
   {
    "id": "m7",
    "text": "اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي، فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ",
    "count": 1,
    "reference": "صحيح البخاري 6306."
   },
   {
    "id": "m8",
    "text": "اللَّهُمَّ إِنِّي أَصْبَحْتُ أُشْهِدُكَ، وَأُشْهِدُ حَمَلَةَ عَرْشِكَ، وَمَلَائِكَتَكَ، وَجَمِيعَ خَلْقِكَ، أَنَّكَ أَنْتَ اللَّهُ لَا إِلَهَ إِلَّا أَنْتَ وَحْدَكَ لَا شَرِيكَ لَكَ، وَأَنَّ مُحَمَّدًا عَبْدُكَ وَرَسُولُكَ",
    "count": 4,
    "reference": "حصن المسلم، باب أذكار الصباح والمساء؛ تُبدّل أصبحت بأمسيت في المساء."
   },
   {
    "id": "m9",
    "text": "اللَّهُمَّ مَا أَصْبَحَ بِي مِنْ نِعْمَةٍ أَوْ بِأَحَدٍ مِنْ خَلْقِكَ فَمِنْكَ وَحْدَكَ لَا شَرِيكَ لَكَ، فَلَكَ الْحَمْدُ وَلَكَ الشُّكْرُ",
    "count": 1,
    "reference": "حصن المسلم، باب أذكار الصباح والمساء؛ تُبدّل أصبح بأمسى في المساء."
   },
   {
    "id": "m10",
    "text": "اللَّهُمَّ عَافِنِي فِي بَدَنِي، اللَّهُمَّ عَافِنِي فِي سَمْعِي، اللَّهُمَّ عَافِنِي فِي بَصَرِي، لَا إِلَهَ إِلَّا أَنْتَ. اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْكُفْرِ وَالْفَقْرِ، وَأَعُوذُ بِكَ مِنْ عَذَابِ الْقَبْرِ، لَا إِلَهَ إِلَّا أَنْتَ",
    "count": 3,
    "reference": "أبو داود 5090؛ حصن المسلم، باب أذكار الصباح والمساء."
   },
   {
    "id": "m11",
    "text": "حَسْبِيَ اللَّهُ لَا إِلَهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ",
    "count": 7,
    "reference": "أبو داود 5081؛ حصن المسلم، باب أذكار الصباح والمساء."
   },
   {
    "id": "m12",
    "text": "اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ، اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي دِينِي وَدُنْيَايَ وَأَهْلِي وَمَالِي، اللَّهُمَّ اسْتُرْ عَوْرَاتِي وَآمِنْ رَوْعَاتِي، اللَّهُمَّ احْفَظْنِي مِنْ بَيْنِ يَدَيَّ وَمِنْ خَلْفِي وَعَنْ يَمِينِي وَعَنْ شِمَالِي وَمِنْ فَوْقِي، وَأَعُوذُ بِعَظَمَتِكَ أَنْ أُغْتَالَ مِنْ تَحْتِي",
    "count": 1,
    "reference": "أبو داود 5074؛ حصن المسلم، باب أذكار الصباح والمساء."
   },
   {
    "id": "m13",
    "text": "اللَّهُمَّ عَالِمَ الْغَيْبِ وَالشَّهَادَةِ فَاطِرَ السَّمَاوَاتِ وَالْأَرْضِ، رَبَّ كُلِّ شَيْءٍ وَمَلِيكَهُ، أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا أَنْتَ، أَعُوذُ بِكَ مِنْ شَرِّ نَفْسِي وَمِنْ شَرِّ الشَّيْطَانِ وَشِرْكِهِ، وَأَنْ أَقْتَرِفَ عَلَى نَفْسِي سُوءًا أَوْ أَجُرَّهُ إِلَى مُسْلِمٍ",
    "count": 1,
    "reference": "أبو داود 5067؛ الترمذي 3529؛ حصن المسلم، باب أذكار الصباح والمساء."
   },
   {
    "id": "m14",
    "text": "بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ",
    "count": 3,
    "reference": "أبو داود 5088؛ الترمذي 3388؛ حصن المسلم، باب أذكار الصباح والمساء."
   },
   {
    "id": "m15",
    "text": "رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ ﷺ نَبِيًّا",
    "count": 3,
    "reference": "أبو داود 5072؛ الترمذي 3389؛ حصن المسلم، باب أذكار الصباح والمساء."
   },
   {
    "id": "m16",
    "text": "يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ، أَصْلِحْ لِي شَأْنِيَ كُلَّهُ، وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ",
    "count": 1,
    "reference": "النسائي في الكبرى؛ حصن المسلم، باب أذكار الصباح والمساء."
   },
   {
    "id": "m17",
    "text": "أَصْبَحْنَا عَلَى فِطْرَةِ الْإِسْلَامِ، وَعَلَى كَلِمَةِ الْإِخْلَاصِ، وَعَلَى دِينِ نَبِيِّنَا مُحَمَّدٍ ﷺ، وَعَلَى مِلَّةِ أَبِينَا إِبْرَاهِيمَ حَنِيفًا مُسْلِمًا وَمَا كَانَ مِنَ الْمُشْرِكِينَ",
    "count": 1,
    "reference": "أحمد؛ حصن المسلم، باب أذكار الصباح والمساء."
   },
   {
    "id": "m18",
    "text": "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ",
    "count": 100,
    "reference": "صحيح مسلم 2692؛ حصن المسلم، باب أذكار الصباح والمساء."
   },
   {
    "id": "m19",
    "text": "لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ",
    "count": 10,
    "reference": "صحيح البخاري 6403؛ صحيح مسلم 2691؛ وردت أيضاً مائة مرة في الصباح."
   },
   {
    "id": "m20",
    "text": "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، عَدَدَ خَلْقِهِ، وَرِضَا نَفْسِهِ، وَزِنَةَ عَرْشِهِ، وَمِدَادَ كَلِمَاتِهِ",
    "count": 3,
    "reference": "صحيح مسلم 2726؛ يقال حين يصبح."
   },
   {
    "id": "m21",
    "text": "اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا",
    "count": 1,
    "reference": "سنن ابن ماجه 925؛ يقال حين يصبح."
   },
   {
    "id": "m22",
    "text": "أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ",
    "count": 100,
    "reference": "صحيح البخاري 6307؛ ورد في اليوم."
   }
  ]
 },
 {
  "id": "evening",
  "title": "أذكار المساء",
  "subtitle": "أذكار المساء من حصن المسلم",
  "icon": "☾",
  "items": [
   {
    "id": "e1",
    "text": "اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ لَهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ مَنْ ذَا الَّذِي يَشْفَعُ عِنْدَهُ إِلَّا بِإِذْنِهِ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ وَلَا يُحِيطُونَ بِشَيْءٍ مِنْ عِلْمِهِ إِلَّا بِمَا شَاءَ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ وَلَا يَئُودُهُ حِفْظُهُمَا وَهُوَ الْعَلِيُّ الْعَظِيمُ",
    "count": 1,
    "reference": "آية الكرسي؛ سورة البقرة: 255. حصن المسلم، باب أذكار الصباح والمساء."
   },
   {
    "id": "e2",
    "text": "قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ",
    "count": 3,
    "reference": "سورة الإخلاص؛ حصن المسلم، باب أذكار الصباح والمساء."
   },
   {
    "id": "e3",
    "text": "قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۝ مِنْ شَرِّ مَا خَلَقَ ۝ وَمِنْ شَرِّ غَاسِقٍ إِذَا وَقَبَ ۝ وَمِنْ شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ۝ وَمِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ",
    "count": 3,
    "reference": "سورة الفلق؛ حصن المسلم، باب أذكار الصباح والمساء."
   },
   {
    "id": "e4",
    "text": "قُلْ أَعُوذُ بِرَبِّ النَّاسِ ۝ مَلِكِ النَّاسِ ۝ إِلَٰهِ النَّاسِ ۝ مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ۝ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ۝ مِنَ الْجِنَّةِ وَالنَّاسِ",
    "count": 3,
    "reference": "سورة الناس؛ حصن المسلم، باب أذكار الصباح والمساء."
   },
   {
    "id": "e5",
    "text": "أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَذِهِ اللَّيْلَةِ وَخَيْرَ مَا بَعْدَهُ، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَذِهِ اللَّيْلَةِ وَشَرِّ مَا بَعْدَهُ، رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ",
    "count": 1,
    "reference": "صحيح مسلم 2723؛ حصن المسلم، باب أذكار الصباح والمساء."
   },
   {
    "id": "e6",
    "text": "اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ الْمَصِيرُ",
    "count": 1,
    "reference": "حصن المسلم، باب أذكار الصباح والمساء؛ وتُقرأ صيغة المساء: اللهم بك أمسينا... وإليك المصير."
   },
   {
    "id": "e7",
    "text": "اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي، فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ",
    "count": 1,
    "reference": "صحيح البخاري 6306."
   },
   {
    "id": "e9",
    "text": "اللَّهُمَّ مَا أَمْسَى بِي مِنْ نِعْمَةٍ أَوْ بِأَحَدٍ مِنْ خَلْقِكَ فَمِنْكَ وَحْدَكَ لَا شَرِيكَ لَكَ، فَلَكَ الْحَمْدُ وَلَكَ الشُّكْرُ",
    "count": 1,
    "reference": "حصن المسلم، باب أذكار الصباح والمساء؛ تُبدّل أصبح بأمسى في المساء."
   },
   {
    "id": "e10",
    "text": "اللَّهُمَّ عَافِنِي فِي بَدَنِي، اللَّهُمَّ عَافِنِي فِي سَمْعِي، اللَّهُمَّ عَافِنِي فِي بَصَرِي، لَا إِلَهَ إِلَّا أَنْتَ. اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْكُفْرِ وَالْفَقْرِ، وَأَعُوذُ بِكَ مِنْ عَذَابِ الْقَبْرِ، لَا إِلَهَ إِلَّا أَنْتَ",
    "count": 3,
    "reference": "أبو داود 5090؛ حصن المسلم، باب أذكار الصباح والمساء."
   },
   {
    "id": "e11",
    "text": "حَسْبِيَ اللَّهُ لَا إِلَهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ",
    "count": 7,
    "reference": "أبو داود 5081؛ حصن المسلم، باب أذكار الصباح والمساء."
   },
   {
    "id": "e12",
    "text": "اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ، اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي دِينِي وَدُنْيَايَ وَأَهْلِي وَمَالِي، اللَّهُمَّ اسْتُرْ عَوْرَاتِي وَآمِنْ رَوْعَاتِي، اللَّهُمَّ احْفَظْنِي مِنْ بَيْنِ يَدَيَّ وَمِنْ خَلْفِي وَعَنْ يَمِينِي وَعَنْ شِمَالِي وَمِنْ فَوْقِي، وَأَعُوذُ بِعَظَمَتِكَ أَنْ أُغْتَالَ مِنْ تَحْتِي",
    "count": 1,
    "reference": "أبو داود 5074؛ حصن المسلم، باب أذكار الصباح والمساء."
   },
   {
    "id": "e13",
    "text": "اللَّهُمَّ عَالِمَ الْغَيْبِ وَالشَّهَادَةِ فَاطِرَ السَّمَاوَاتِ وَالْأَرْضِ، رَبَّ كُلِّ شَيْءٍ وَمَلِيكَهُ، أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا أَنْتَ، أَعُوذُ بِكَ مِنْ شَرِّ نَفْسِي وَمِنْ شَرِّ الشَّيْطَانِ وَشِرْكِهِ، وَأَنْ أَقْتَرِفَ عَلَى نَفْسِي سُوءًا أَوْ أَجُرَّهُ إِلَى مُسْلِمٍ",
    "count": 1,
    "reference": "أبو داود 5067؛ الترمذي 3529؛ حصن المسلم، باب أذكار الصباح والمساء."
   },
   {
    "id": "e14",
    "text": "بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ",
    "count": 3,
    "reference": "أبو داود 5088؛ الترمذي 3388؛ حصن المسلم، باب أذكار الصباح والمساء."
   },
   {
    "id": "e15",
    "text": "رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ ﷺ نَبِيًّا",
    "count": 3,
    "reference": "أبو داود 5072؛ الترمذي 3389؛ حصن المسلم، باب أذكار الصباح والمساء."
   },
   {
    "id": "e16",
    "text": "يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ، أَصْلِحْ لِي شَأْنِيَ كُلَّهُ، وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ",
    "count": 1,
    "reference": "النسائي في الكبرى؛ حصن المسلم، باب أذكار الصباح والمساء."
   },
   {
    "id": "e17",
    "text": "أَمْسَيْنَا عَلَى فِطْرَةِ الْإِسْلَامِ، وَعَلَى كَلِمَةِ الْإِخْلَاصِ، وَعَلَى دِينِ نَبِيِّنَا مُحَمَّدٍ ﷺ، وَعَلَى مِلَّةِ أَبِينَا إِبْرَاهِيمَ حَنِيفًا مُسْلِمًا وَمَا كَانَ مِنَ الْمُشْرِكِينَ",
    "count": 1,
    "reference": "أحمد؛ حصن المسلم، باب أذكار الصباح والمساء."
   },
   {
    "id": "e18",
    "text": "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ",
    "count": 100,
    "reference": "صحيح مسلم 2692؛ حصن المسلم، باب أذكار الصباح والمساء."
   },
   {
    "id": "e23",
    "text": "أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ",
    "count": 3,
    "reference": "صحيح مسلم 2709؛ يقال حين يمسي."
   }
  ]
 },
 {
  "id": "sleep",
  "title": "أذكار النوم",
  "subtitle": "الأذكار والأدعية والآيات قبل النوم",
  "icon": "✦",
  "items": [
   {
    "id": "s1",
    "text": "يجمع كفيه وينفث فيهما، ثم يقرأ: قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ. قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۝ مِنْ شَرِّ مَا خَلَقَ ۝ وَمِنْ شَرِّ غَاسِقٍ إِذَا وَقَبَ ۝ وَمِنْ شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ۝ وَمِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ. قُلْ أَعُوذُ بِرَبِّ النَّاسِ ۝ مَلِكِ النَّاسِ ۝ إِلَٰهِ النَّاسِ ۝ مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ۝ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ۝ مِنَ الْجِنَّةِ وَالنَّاسِ. ثم يمسح بهما ما استطاع من جسده، يبدأ برأسه ووجهه وما أقبل من جسده، ويفعل ذلك ثلاث مرات.",
    "count": 3,
    "reference": "صحيح البخاري 5017؛ صحيح مسلم 2192."
   },
   {
    "id": "s2",
    "text": "اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ لَهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ مَنْ ذَا الَّذِي يَشْفَعُ عِنْدَهُ إِلَّا بِإِذْنِهِ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ وَلَا يُحِيطُونَ بِشَيْءٍ مِنْ عِلْمِهِ إِلَّا بِمَا شَاءَ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ وَلَا يَئُودُهُ حِفْظُهُمَا وَهُوَ الْعَلِيُّ الْعَظِيمُ",
    "count": 1,
    "reference": "صحيح البخاري 2311."
   },
   {
    "id": "s3",
    "text": "آمَنَ الرَّسُولُ بِمَا أُنْزِلَ إِلَيْهِ مِنْ رَبِّهِ وَالْمُؤْمِنُونَ كُلٌّ آمَنَ بِاللَّهِ وَمَلَائِكَتِهِ وَكُتُبِهِ وَرُسُلِهِ لَا نُفَرِّقُ بَيْنَ أَحَدٍ مِنْ رُسُلِهِ وَقَالُوا سَمِعْنَا وَأَطَعْنَا غُفْرَانَكَ رَبَّنَا وَإِلَيْكَ الْمَصِيرُ ۝ لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا لَهَا مَا كَسَبَتْ وَعَلَيْهَا مَا اكْتَسَبَتْ رَبَّنَا لَا تُؤَاخِذْنَا إِنْ نَسِينَا أَوْ أَخْطَأْنَا رَبَّنَا وَلَا تَحْمِلْ عَلَيْنَا إِصْرًا كَمَا حَمَلْتَهُ عَلَى الَّذِينَ مِنْ قَبْلِنَا رَبَّنَا وَلَا تُحَمِّلْنَا مَا لَا طَاقَةَ لَنَا بِهِ وَاعْفُ عَنَّا وَاغْفِرْ لَنَا وَارْحَمْنَا أَنْتَ مَوْلَانَا فَانْصُرْنَا عَلَى الْقَوْمِ الْكَافِرِينَ",
    "count": 1,
    "reference": "صحيح البخاري 5009؛ صحيح مسلم 808."
   },
   {
    "id": "s4",
    "text": "بِاسْمِكَ رَبِّي وَضَعْتُ جَنْبِي، وَبِكَ أَرْفَعُهُ، فَإِنْ أَمْسَكْتَ نَفْسِي فَارْحَمْهَا، وَإِنْ أَرْسَلْتَهَا فَاحْفَظْهَا بِمَا تَحْفَظُ بِهِ عِبَادَكَ الصَّالِحِينَ",
    "count": 1,
    "reference": "صحيح البخاري 6320؛ صحيح مسلم 2714."
   },
   {
    "id": "s5",
    "text": "اللَّهُمَّ إِنَّكَ خَلَقْتَ نَفْسِي وَأَنْتَ تَوَفَّاهَا، لَكَ مَمَاتُهَا وَمَحْيَاهَا، إِنْ أَحْيَيْتَهَا فَاحْفَظْهَا، وَإِنْ أَمَتَّهَا فَاغْفِرْ لَهَا، اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَافِيَةَ",
    "count": 1,
    "reference": "صحيح مسلم 2712."
   },
   {
    "id": "s6",
    "text": "اللَّهُمَّ قِنِي عَذَابَكَ يَوْمَ تَبْعَثُ عِبَادَكَ",
    "count": 3,
    "reference": "أبو داود 5045؛ الترمذي 3398."
   },
   {
    "id": "s7",
    "text": "بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا",
    "count": 1,
    "reference": "صحيح البخاري 6324."
   },
   {
    "id": "s-tasbih",
    "text": "سُبْحَانَ اللَّهِ",
    "count": 33,
    "reference": "تسبيح النوم؛ صحيح البخاري 6318 وصحيح مسلم 2727."
   },
   {
    "id": "s-tahmid",
    "text": "الْحَمْدُ لِلَّهِ",
    "count": 33,
    "reference": "تحميد النوم؛ صحيح البخاري 6318 وصحيح مسلم 2727."
   },
   {
    "id": "s-takbir",
    "text": "اللَّهُ أَكْبَرُ",
    "count": 34,
    "reference": "تكبير النوم؛ صحيح البخاري 6318 وصحيح مسلم 2727."
   },
   {
    "id": "s9",
    "text": "اللَّهُمَّ رَبَّ السَّمَاوَاتِ السَّبْعِ وَرَبَّ الْأَرْضِ وَرَبَّ الْعَرْشِ الْعَظِيمِ، رَبَّنَا وَرَبَّ كُلِّ شَيْءٍ، فَالِقَ الْحَبِّ وَالنَّوَى، وَمُنْزِلَ التَّوْرَاةِ وَالْإِنْجِيلِ وَالْفُرْقَانِ، أَعُوذُ بِكَ مِنْ شَرِّ كُلِّ شَيْءٍ أَنْتَ آخِذٌ بِنَاصِيَتِهِ، اللَّهُمَّ أَنْتَ الْأَوَّلُ فَلَيْسَ قَبْلَكَ شَيْءٌ، وَأَنْتَ الْآخِرُ فَلَيْسَ بَعْدَكَ شَيْءٌ، وَأَنْتَ الظَّاهِرُ فَلَيْسَ فَوْقَكَ شَيْءٌ، وَأَنْتَ الْبَاطِنُ فَلَيْسَ دُونَكَ شَيْءٌ، اقْضِ عَنَّا الدَّيْنَ وَأَغْنِنَا مِنَ الْفَقْرِ",
    "count": 1,
    "reference": "صحيح مسلم 2713."
   },
   {
    "id": "s10",
    "text": "الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنَا وَسَقَانَا وَكَفَانَا وَآوَانَا، فَكَمْ مِمَّنْ لَا كَافِيَ لَهُ وَلَا مُؤْوِيَ",
    "count": 1,
    "reference": "صحيح مسلم 2715."
   },
   {
    "id": "s11",
    "text": "اللَّهُمَّ عَالِمَ الْغَيْبِ وَالشَّهَادَةِ فَاطِرَ السَّمَاوَاتِ وَالْأَرْضِ، رَبَّ كُلِّ شَيْءٍ وَمَلِيكَهُ، أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا أَنْتَ، أَعُوذُ بِكَ مِنْ شَرِّ نَفْسِي وَمِنْ شَرِّ الشَّيْطَانِ وَشِرْكِهِ، وَأَنْ أَقْتَرِفَ عَلَى نَفْسِي سُوءًا أَوْ أَجُرَّهُ إِلَى مُسْلِمٍ",
    "count": 1,
    "reference": "أبو داود 5067؛ الترمذي 3529."
   },
   {
    "id": "s12",
    "text": "يقرأ سورة السجدة (الم تنزيل) وسورة الملك (تبارك الذي بيده الملك).",
    "count": 1,
    "reference": "الترمذي 2892؛ ورد في حصن المسلم ضمن أذكار النوم."
   },
   {
    "id": "s13",
    "text": "اللَّهُمَّ أَسْلَمْتُ نَفْسِي إِلَيْكَ، وَفَوَّضْتُ أَمْرِي إِلَيْكَ، وَوَجَّهْتُ وَجْهِي إِلَيْكَ، وَأَلْجَأْتُ ظَهْرِي إِلَيْكَ، رَغْبَةً وَرَهْبَةً إِلَيْكَ، لَا مَلْجَأَ وَلَا مَنْجَا مِنْكَ إِلَّا إِلَيْكَ، آمَنْتُ بِكِتَابِكَ الَّذِي أَنْزَلْتَ، وَبِنَبِيِّكَ الَّذِي أَرْسَلْتَ",
    "count": 1,
    "reference": "صحيح البخاري 6313؛ صحيح مسلم 2710."
   }
  ]
 },
 {
  "id": "wake",
  "title": "أذكار الاستيقاظ",
  "subtitle": "ما يقال عند الاستيقاظ من النوم",
  "icon": "☼",
  "items": [
   {
    "id": "w1",
    "text": "الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا، وَإِلَيْهِ النُّشُورُ",
    "count": 1,
    "reference": "صحيح البخاري 6312؛ صحيح مسلم 2711."
   },
   {
    "id": "w2",
    "text": "لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، سُبْحَانَ اللَّهِ، وَالْحَمْدُ لِلَّهِ، وَلَا إِلَهَ إِلَّا اللَّهُ، وَاللَّهُ أَكْبَرُ، وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ الْعَلِيِّ الْعَظِيمِ، رَبِّ اغْفِرْ لِي",
    "count": 1,
    "reference": "صحيح البخاري 1154؛ أبو داود 5060."
   },
   {
    "id": "w3",
    "text": "الْحَمْدُ لِلَّهِ الَّذِي عَافَانِي فِي جَسَدِي، وَرَدَّ عَلَيَّ رُوحِي، وَأَذِنَ لِي بِذِكْرِهِ",
    "count": 1,
    "reference": "الترمذي 3401؛ حصن المسلم، أذكار الاستيقاظ."
   }
  ]
 }
];
const ADHKAR_SOURCE = 'المصدر الأساسي: حصن المسلم من أذكار الكتاب والسنة، أبواب أذكار الصباح والمساء والنوم والاستيقاظ، مع ذكر التخريج عند توفره. قد تختلف بعض الألفاظ أو الأعداد باختلاف الروايات؛ راجع مرجع كل ذكر.';

const API = 'https://api.mp3quran.net/v4';
const INK = '#171714';
const CREAM = '#F5F0E6';
const PAPER = '#FFFCF6';
const MUTED = '#827D72';
const LINE = '#E5DDCF';
const SURAH_NAMES = ['الفاتحة','البقرة','آل عمران','النساء','المائدة','الأنعام','الأعراف','الأنفال','التوبة','يونس','هود','يوسف','الرعد','إبراهيم','الحجر','النحل','الإسراء','الكهف','مريم','طه','الأنبياء','الحج','المؤمنون','النور','الفرقان','الشعراء','النمل','القصص','العنكبوت','الروم','لقمان','السجدة','الأحزاب','سبأ','فاطر','يس','الصافات','ص','الزمر','غافر','فصلت','الشورى','الزخرف','الدخان','الجاثية','الأحقاف','محمد','الفتح','الحجرات','ق','الذاريات','الطور','النجم','القمر','الرحمن','الواقعة','الحديد','المجادلة','الحشر','الممتحنة','الصف','الجمعة','المنافقون','التغابن','الطلاق','التحريم','الملك','القلم','الحاقة','المعارج','نوح','الجن','المزمل','المدثر','القيامة','الإنسان','المرسلات','النبأ','النازعات','عبس','التكوير','الانفطار','المطففين','الانشقاق','البروج','الطارق','الأعلى','الغاشية','الفجر','البلد','الشمس','الليل','الضحى','الشرح','التين','العلق','القدر','البينة','الزلزلة','العاديات','القارعة','التكاثر','العصر','الهمزة','الفيل','قريش','الماعون','الكوثر','الكافرون','النصر','المسد','الإخلاص','الفلق','الناس'];
const ALL_SURAHS = SURAH_NAMES.map((name, i) => ({ number: i + 1, name }));
const MODULES = [
  { id: 'audio', title: 'القرآن المسموع', subtitle: 'استمع إلى التلاوات', icon: '♫' },
  { id: 'quran', title: 'القرآن المكتوب', subtitle: 'رحلة القراءة والتدبر', icon: '▤' },
  { id: 'hadith', title: 'الأحاديث النبوية', subtitle: 'مكتبة الحديث ومراجعه', icon: '▥' },
  { id: 'adhkar', title: 'الأذكار', subtitle: 'وردك اليومي', icon: '۞' }
];

async function getJson(url) {
  const response = await fetch(url);
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body?.error?.message || 'تعذر الاتصال بمصدر التلاوات.');
  return body;
}

export default function App() {
  const [fontsLoaded, fontError] = useFonts({ AmiriQuran_400Regular });
  const [showIntro, setShowIntro] = useState(true);
  const [screen, setScreen] = useState('home');
  const player = useAudioPlayer(null, { updateInterval: 500 });
  const playerStatus = useAudioPlayerStatus(player);
  const finishedRef = useRef(false);
  const [recitationCode, setRecitationCode] = useState(null);
  const [reciterLabel, setReciterLabel] = useState('عبد الرحمن السديس');
  const [recitationLabel, setRecitationLabel] = useState('رواية حفص عن عاصم');
  const [seekWidth, setSeekWidth] = useState(1);
  const [surahs, setSurahs] = useState(ALL_SURAHS);
  const [current, setCurrent] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(true);
  const [audioLoading, setAudioLoading] = useState(false);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const currentRef = useRef(null);
  const surahsRef = useRef(ALL_SURAHS);
  const recitationCodeRef = useRef(null);
  const loadingRef = useRef(false);

  useEffect(() => {
    if (!fontsLoaded && !fontError) return;
    const timer = setTimeout(() => setShowIntro(false), 2200);
    return () => clearTimeout(timer);
  }, [fontsLoaded, fontError]);

  useEffect(() => { currentRef.current = current; }, [current]);
  useEffect(() => { surahsRef.current = surahs; }, [surahs]);
  useEffect(() => { recitationCodeRef.current = recitationCode; }, [recitationCode]);

  const discoverReciter = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const recitersJson = await getJson(API + '/reciters?q=' + encodeURIComponent('السديس'));
      const reciters = Array.isArray(recitersJson.data) ? recitersJson.data : [];
      const reciter = reciters.find(item => (item.name || '').includes('السديس')) || reciters.find(item => (item.name_latin || '').toLowerCase().includes('sudais')) || reciters[0];
      if (!reciter?.code) throw new Error('لم نعثر على تسجيل موثوق للشيخ عبد الرحمن السديس.');
      const recitationsJson = await getJson(API + '/recitations?reciter=' + encodeURIComponent(reciter.code));
      const recitations = Array.isArray(recitationsJson.data) ? recitationsJson.data : [];
      const hafsRecitation = recitations.find(item => (item.riwayahs || []).some(riwayah => riwayah.code === 'hafs_an_asim'));
      const chosen = hafsRecitation || recitations[0];
      if (!chosen?.code) throw new Error('لا توجد تلاوة متاحة لهذا القارئ حالياً.');
      setReciterLabel(reciter.name || 'عبد الرحمن السديس');
      setRecitationLabel(hafsRecitation ? 'رواية حفص عن عاصم' : ((chosen.riwayahs || []).map(item => item.name).filter(Boolean).join(' • ') || 'التلاوة المتاحة'));
      setRecitationCode(chosen.code);
      const available = chosen.coverage?.surahs;
      if (Array.isArray(available) && available.length) {
        const numbers = new Set(available.map(Number));
        setSurahs(ALL_SURAHS.filter(item => numbers.has(item.number)));
      } else setSurahs(ALL_SURAHS);
    } catch (e) {
      setError(e.message || 'حدث خطأ أثناء تحميل بيانات القارئ.');
    } finally { setLoading(false); }
  }, []);

  useEffect(() => {
    setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'doNotMix' }).catch(() => setError('تعذر تهيئة وضع الصوت بالخلفية.'));
    discoverReciter();
  }, [discoverReciter]);

  const playSurah = useCallback(async (item) => {
    const code = recitationCodeRef.current;
    if (!item || !code || loadingRef.current) {
      if (!code) setError('مصدر التلاوة غير جاهز. أعد المحاولة بعد لحظات.');
      return;
    }
    loadingRef.current = true;
    setAudioLoading(true);
    setError('');
    try {
      const payload = await getJson(API + '/recitations/' + code + '/surahs/' + item.number);
      const files = payload?.data?.files || {};
      const audioUrl = files.original?.url || files.mp3_64?.url || files.opus_48?.url;
      if (!audioUrl) throw new Error('لم يتم العثور على رابط صوتي لهذه السورة.');
      setCurrent(item);
      currentRef.current = item;
      setPosition(0);
      setDuration(0);
      player.replace(audioUrl);
      player.setActiveForLockScreen(true, { title: 'سورة ' + item.name, artist: 'عبد الرحمن السديس', albumTitle: 'NABTA | نبتة' });
      player.play();
      setScreen('player');
    } catch (e) {
      setPlaying(false);
      setError(e.message || 'تعذر تشغيل التلاوة.');
    } finally {
      loadingRef.current = false;
      setAudioLoading(false);
    }
  }, []);

  useEffect(() => {
    setPlaying(!!playerStatus.playing);
    setPosition(Math.floor((playerStatus.currentTime || 0) * 1000));
    setDuration(Math.floor((playerStatus.duration || 0) * 1000));
    if (playerStatus.error) setError('حدث خطأ أثناء تشغيل الملف الصوتي.');
    if (!playerStatus.didJustFinish) finishedRef.current = false;
    else if (!finishedRef.current) {
      finishedRef.current = true;
      const active = currentRef.current;
      const list = surahsRef.current;
      const index = active ? list.findIndex(s => s.number === active.number) : -1;
      const next = index >= 0 ? list[index + 1] : null;
      if (next) playSurah(next);
      else { setPlaying(false); player.setActiveForLockScreen(false); }
    }
  }, [playerStatus, player]);

  const togglePlayback = useCallback(() => {
    if (!currentRef.current) { playSurah(surahsRef.current[0]); return; }
    try { if (playerStatus.playing) player.pause(); else player.play(); }
    catch { setError('تعذر التحكم في مشغل الصوت.'); }
  }, [playSurah, player, playerStatus.playing]);

  const moveTrack = useCallback((direction) => {
    const list = surahsRef.current;
    const active = currentRef.current;
    const index = active ? list.findIndex(item => item.number === active.number) : -1;
    const nextIndex = index < 0 ? (direction > 0 ? 0 : list.length - 1) : index + direction;
    if (list[nextIndex]) playSurah(list[nextIndex]);
  }, [playSurah]);

  const seekBy = useCallback((deltaSeconds) => {
    const maxSeconds = duration > 0 ? duration / 1000 : Number.POSITIVE_INFINITY;
    const target = Math.max(0, Math.min(maxSeconds, (playerStatus.currentTime || 0) + deltaSeconds));
    player.seekTo(target).catch(() => setError('تعذر تغيير موضع التلاوة.'));
  }, [duration, player, playerStatus.currentTime]);

  const seekToTouch = useCallback((event) => {
    if (!duration || seekWidth < 1) return;
    const x = Math.max(0, Math.min(seekWidth, event.nativeEvent.locationX || 0));
    player.seekTo((x / seekWidth) * (duration / 1000)).catch(() => setError('تعذر تغيير موضع التلاوة.'));
  }, [duration, seekWidth, player]);

  const filtered = useMemo(() => {
    const value = query.trim();
    if (!value) return surahs;
    return surahs.filter(item => item.name.includes(value) || String(item.number).includes(value));
  }, [query, surahs]);

  const time = ms => {
    const seconds = Math.floor(ms / 1000);
    return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
  };

  const openModule = (id) => setScreen(id);
  const showBack = () => setScreen('home');

  const renderModuleCard = (item, wide) => (
    <TouchableOpacity key={item.id} activeOpacity={0.82} onPress={() => openModule(item.id)} style={[styles.moduleCard, wide && styles.moduleWide]}>
      <View style={styles.moduleIcon}><Text style={styles.moduleIconText}>{item.icon}</Text></View>
      <View style={styles.moduleCopy}>
        <Text style={styles.moduleTitle}>{item.title}</Text>
        <Text style={styles.moduleSubtitle}>{item.subtitle}</Text>
      </View>
      <Text style={styles.arrow}>‹</Text>
    </TouchableOpacity>
  );

  if (showIntro) {
    return (
      <SafeAreaView style={styles.splash}>
        <StatusBar barStyle="dark-content" backgroundColor={CREAM} />
        <Image source={require('./assets/nabta-mark.png')} style={styles.splashLogo} resizeMode="contain" />
        <Text style={styles.splashName}>NABTA</Text>
        <Text style={styles.splashArabic}>نبتة</Text>
        <View style={styles.splashLine} />
        <Text style={styles.splashTag}>رحلة تنمو بالقرب من القرآن</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={CREAM} />
      {screen === 'player' ? (
        <View style={styles.playerTopBar}>
          <TouchableOpacity style={styles.playerBackButton} onPress={() => setScreen('audio')} accessibilityLabel="العودة إلى قائمة السور">
            <Text style={styles.playerBackText}>‹</Text>
          </TouchableOpacity>
          <View style={styles.playerTopCopy}>
            <Text style={styles.playerTopTitle}>مشغل نبتة</Text>
            <Text style={styles.playerTopSub}>{recitationLabel}</Text>
          </View>
          <TouchableOpacity style={styles.playerBackButton} onPress={() => setScreen('home')} accessibilityLabel="الرئيسية">
            <Text style={styles.playerHomeText}>⌂</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.topbar}>
          <TouchableOpacity style={styles.topAction} onPress={() => setScreen('more')}><Text style={styles.topActionText}>•••</Text></TouchableOpacity>
          <View style={styles.brandLockup}>
            <Image source={require('./assets/nabta-mark.png')} style={styles.brandMark} resizeMode="contain" />
            <View><Text style={styles.brandName}>NABTA</Text><Text style={styles.brandArabic}>نبتة</Text></View>
          </View>
          <TouchableOpacity style={styles.topAction} onPress={() => setScreen('plant')}><Text style={styles.topActionText}>◌</Text></TouchableOpacity>
        </View>
      )}

      {screen === 'home' && (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.homeContent}>
          <View style={styles.welcome}>
            <View style={styles.welcomeText}>
              <Text style={styles.eyebrow}>أهلاً بك في نبتة</Text>
              <Text style={styles.welcomeTitle}>خطوة صغيرة،{ '\n' }وأثر ينمو كل يوم.</Text>
              <Text style={styles.welcomeSub}>اجعل للقرآن والذكر مكاناً في يومك.</Text>
            </View>
            <Image source={require('./assets/nabta-mark.png')} style={styles.welcomeLogo} resizeMode="contain" />
          </View>

          <TouchableOpacity style={styles.continueCard} activeOpacity={0.85} onPress={() => current ? setScreen('player') : playSurah(ALL_SURAHS[0])}>
            <View style={styles.continueIcon}><Text style={styles.continueIconText}>▶</Text></View>
            <View style={styles.continueCopy}>
              <Text style={styles.cardEyebrow}>{current ? 'تابع الاستماع' : 'ابدأ رحلتك'}</Text>
              <Text style={styles.continueTitle}>{current ? 'سورة ' + current.name : 'استمع إلى القرآن الكريم'}</Text>
              <Text style={styles.continueMeta}>{current ? reciterLabel : 'بصوت الشيخ عبد الرحمن السديس'}</Text>
            </View>
            <Text style={styles.cardArrow}>‹</Text>
          </TouchableOpacity>

          <View style={styles.sectionHeading}>
            <Text style={styles.sectionTitle}>اكتشف أقسام نبتة</Text>
            <Text style={styles.sectionHint}>رحلتك تبدأ هنا</Text>
          </View>
          <View style={styles.moduleGrid}>
            {MODULES.map(item => renderModuleCard(item, false))}
          </View>

          <TouchableOpacity style={styles.plantBanner} activeOpacity={0.88} onPress={() => setScreen('plant')}>
            <View style={styles.plantArt}><Image source={require('./assets/nabta-mark.png')} style={styles.plantLogo} resizeMode="contain" /></View>
            <View style={styles.plantCopy}>
              <Text style={styles.cardEyebrow}>رحلة نبتتك</Text>
              <Text style={styles.plantTitle}>ازرع بذرتك الأولى</Text>
              <Text style={styles.plantSub}>واعتنِ بها بخطواتك اليومية</Text>
            </View>
            <Text style={styles.cardArrow}>‹</Text>
          </TouchableOpacity>
          <View style={styles.footerNote}><Text style={styles.footerNoteText}>نبتة • مساحة هادئة للقرآن والذكر</Text></View>
        </ScrollView>
      )}

      {screen === 'player' && (
        <View style={styles.playerScreen}>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.playerContent}>
            <View style={styles.playerArtwork}>
              <View style={styles.playerArtworkInner}>
                <Image source={require('./assets/nabta-mark.png')} style={styles.playerArtworkLogo} resizeMode="contain" />
                <Text style={styles.playerArtworkBrand}>NABTA • نبتة</Text>
              </View>
            </View>

            <View style={styles.playerTrackInfo}>
              <Text style={styles.playerSurahTitle}>{current ? 'سورة ' + current.name : 'اختر سورة'}</Text>
              <Text style={styles.playerReciter}>{reciterLabel}</Text>
              <View style={styles.riwayahBadge}><Text style={styles.riwayahBadgeText}>{recitationLabel}</Text></View>
            </View>

            <View style={styles.seekBlock}>
              <TouchableOpacity
                activeOpacity={1}
                style={styles.seekTouchArea}
                onLayout={event => setSeekWidth(event.nativeEvent.layout.width)}
                onPress={seekToTouch}
                accessibilityRole="adjustable"
                accessibilityLabel="موضع التلاوة"
              >
                <View style={styles.seekTrack}>
                  <View style={[styles.seekFill, { width: duration ? Math.min(100, position / duration * 100) + '%' : '0%' }]} />
                  <View style={[styles.seekThumb, { left: duration ? Math.max(0, Math.min(100, position / duration * 100)) + '%' : '0%' }]} />
                </View>
              </TouchableOpacity>
              <View style={styles.seekTimes}>
                <Text style={styles.seekTimeText}>{time(position)}</Text>
                <Text style={styles.seekTimeText}>{duration ? time(duration) : '--:--'}</Text>
              </View>
            </View>

            <View style={styles.bigControls}>
              <TouchableOpacity style={styles.sideControl} onPress={() => moveTrack(-1)} accessibilityLabel="السورة السابقة">
                <Text style={styles.sideControlText}>⏮</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.sideControl} onPress={() => seekBy(-15)} accessibilityLabel="تأخير 15 ثانية">
                <Text style={styles.skipControlText}>−15</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.playControlLarge} onPress={togglePlayback} disabled={audioLoading || loading} accessibilityLabel={playing ? "إيقاف مؤقت" : "تشغيل"}>
                {audioLoading ? <ActivityIndicator color={PAPER} size="large" /> : <Text style={styles.playControlLargeText}>{playing ? 'Ⅱ' : '▶'}</Text>}
              </TouchableOpacity>
              <TouchableOpacity style={styles.sideControl} onPress={() => seekBy(15)} accessibilityLabel="تقديم 15 ثانية">
                <Text style={styles.skipControlText}>+15</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.sideControl} onPress={() => moveTrack(1)} accessibilityLabel="السورة التالية">
                <Text style={styles.sideControlText}>⏭</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.playerBottomActions}>
              <TouchableOpacity style={styles.playerActionButton} onPress={() => { if (current) { player.seekTo(0).then(() => player.play()).catch(() => setError('تعذر إعادة التلاوة.')); } }}>
                <Text style={styles.playerActionIcon}>↻</Text>
                <Text style={styles.playerActionLabel}>إعادة من البداية</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.playerActionButton} onPress={() => setScreen('audio')}>
                <Text style={styles.playerActionIcon}>☷</Text>
                <Text style={styles.playerActionLabel}>قائمة السور</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      )}

      {screen === 'audio' && (
        <View style={styles.page}>
          <View style={styles.pageHeading}>
            <Text style={styles.pageTitle}>القرآن المسموع</Text>
            <Text style={styles.pageSub}>تلاوات الشيخ عبد الرحمن السديس</Text>
          </View>
          <TextInput value={query} onChangeText={setQuery} placeholder="ابحث عن سورة..." placeholderTextColor={MUTED} style={styles.search} textAlign="right" returnKeyType="search" />
          {loading ? <View style={styles.center}><ActivityIndicator color={INK} size="large" /><Text style={styles.loadingText}>جارٍ تحميل قائمة التلاوات...</Text></View> : (
            <FlatList data={filtered} keyExtractor={item => String(item.number)} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 130 }} ListEmptyComponent={<Text style={styles.empty}>لا توجد سورة بهذا الاسم.</Text>} renderItem={({ item }) => (
              <TouchableOpacity style={[styles.surahRow, current?.number === item.number && styles.surahSelected]} onPress={() => playSurah(item)} activeOpacity={0.8}>
                <View style={styles.surahNumber}><Text style={styles.surahNumberText}>{String(item.number).padStart(3, '0')}</Text></View>
                <View style={styles.surahCopy}><Text style={styles.surahName}>{item.name}</Text><Text style={styles.surahMeta}>سورة رقم {item.number}</Text></View>
                <View style={styles.surahPlay}><Text style={styles.surahPlayText}>{current?.number === item.number && playing ? 'Ⅱ' : '▶'}</Text></View>
              </TouchableOpacity>
            )} />
          )}
        </View>
      )}

      {screen === 'quran' && <ModulePlaceholder title="القرآن المكتوب" subtitle="المصحف بالرسم العثماني" description="نعمل على إدراج نص قرآني موثّق من مصدره، مع مراجعة سلامة الرسم والآيات قبل إتاحته للقراءة." icon="▤" />}
      {screen === 'hadith' && <ModulePlaceholder title="الأحاديث النبوية" subtitle="مكتبة حديث موثّقة" description="لن نعرض أحاديث قبل استيراد نصوصها ومراجعها ودرجاتها من مصادر يمكن التحقق منها." icon="▥" />}
      {screen === 'adhkar' && <AdhkarScreen onBack={() => setScreen('home')} />}
      {screen === 'plant' && (
        <ScrollView contentContainerStyle={styles.plantPage}>
          <Text style={styles.pageTitle}>رحلة نبتتك</Text>
          <Text style={styles.pageSub}>كل نمو يبدأ ببذرة صغيرة</Text>
          <View style={styles.plantStage}>
            <Image source={require('./assets/nabta-mark.png')} style={styles.stageLogo} resizeMode="contain" />
            <Text style={styles.stageLabel}>البداية • بذرة</Text>
            <Text style={styles.stageText}>هذه بداية رحلتك. ستنمو نبتتك تدريجياً مع القراءة والاستماع والأذكار بعد تفعيل نظام التقدم.</Text>
          </View>
          <View style={styles.stageTrack}>
            <Text style={styles.stageTrackTitle}>مراحل النمو</Text>
            <View style={styles.stageSteps}><Text style={styles.stageStepActive}>● بذرة</Text><Text style={styles.stageStep}>○ نبتة</Text><Text style={styles.stageStep}>○ شجرة</Text><Text style={styles.stageStep}>○ ثمار</Text></View>
          </View>
          <Text style={styles.disclaimer}>لم يُفعّل احتساب النشاط أو الذبول بعد؛ هذه شاشة تعريفية ضمن المرحلة الأولى.</Text>
        </ScrollView>
      )}
      {screen === 'more' && (
        <ScrollView contentContainerStyle={styles.morePage}>
          <Text style={styles.pageTitle}>المزيد من نبتة</Text>
          <Text style={styles.pageSub}>اختر القسم الذي تريد زيارته</Text>
          {MODULES.filter(m => m.id !== 'audio').map(item => renderModuleCard(item, true))}
          <TouchableOpacity style={styles.moduleCard} onPress={() => setScreen('plant')}><View style={styles.moduleIcon}><Text style={styles.moduleIconText}>♧</Text></View><View style={styles.moduleCopy}><Text style={styles.moduleTitle}>رحلة نبتتك</Text><Text style={styles.moduleSubtitle}>تابع مراحل النمو</Text></View><Text style={styles.arrow}>‹</Text></TouchableOpacity>
          <View style={styles.aboutCard}><Text style={styles.aboutTitle}>عن NABTA</Text><Text style={styles.aboutText}>منصة إسلامية قيد التطوير، هدفها جمع القرآن والذكر والمعرفة في تجربة هادئة وموثوقة.</Text></View>
        </ScrollView>
      )}

      {!!error && <View style={styles.errorBox}><Text style={styles.errorText}>{error}</Text><TouchableOpacity onPress={discoverReciter}><Text style={styles.retry}>إعادة المحاولة</Text></TouchableOpacity></View>}

      {screen !== 'audio' && screen !== 'player' && current && (
        <TouchableOpacity style={styles.miniPlayer} onPress={() => setScreen('audio')} activeOpacity={0.9}>
          <TouchableOpacity style={styles.miniPlay} onPress={togglePlayback}><Text style={styles.miniPlayText}>{playing ? 'Ⅱ' : '▶'}</Text></TouchableOpacity>
          <View style={styles.miniCopy}><Text style={styles.miniTitle}>سورة {current.name}</Text><Text style={styles.miniSub}>{reciterLabel}</Text></View>
          <Text style={styles.miniOpen}>المشغل ‹</Text>
        </TouchableOpacity>
      )}

      {screen !== 'player' && (
        <View style={styles.bottomNav}>
          <NavItem label="الرئيسية" icon="⌂" active={screen === 'home'} onPress={() => setScreen('home')} />
          <NavItem label="استماع" icon="♫" active={screen === 'audio'} onPress={() => setScreen('audio')} />
          <NavItem label="نبتتي" icon="♧" active={screen === 'plant'} onPress={() => setScreen('plant')} />
          <NavItem label="المزيد" icon="•••" active={screen === 'more'} onPress={() => setScreen('more')} />
        </View>
      )}

      {screen === 'audio' && current && (
        <TouchableOpacity style={styles.audioCompactDock} onPress={() => setScreen('player')} activeOpacity={0.9}>
          <View style={styles.compactPlay}><Text style={styles.compactPlayText}>{playing ? 'Ⅱ' : '▶'}</Text></View>
          <View style={styles.compactCopy}><Text style={styles.compactTitle}>سورة {current.name}</Text><Text style={styles.compactSub}>{reciterLabel} • فتح المشغل</Text></View>
          <Text style={styles.compactArrow}>‹</Text>
        </TouchableOpacity>
      )}
    </SafeAreaView>
  );
}


function AdhkarScreen({ onBack }) {
 const [selected,setSelected]=useState(null),[index,setIndex]=useState(0),[counts,setCounts]=useState({}),[completed,setCompleted]=useState({}),[loaded,setLoaded]=useState(false),[finished,setFinished]=useState(false);
 const storageKey='nabta.adhkar.progress.v1';
 const d=new Date(),day=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
 useEffect(()=>{AsyncStorage.getItem(storageKey).then(raw=>{if(raw){const v=JSON.parse(raw);if(v.day===day){setCounts(v.counts||{});setCompleted(v.completed||{});}}}).catch(()=>{}).finally(()=>setLoaded(true));},[]);
 useEffect(()=>{if(loaded)AsyncStorage.setItem(storageKey,JSON.stringify({day,counts,completed})).catch(()=>{});},[loaded,counts,completed]);
 const open=c=>{setSelected(c);setIndex(0);setFinished(!!completed[c.id]);};
 const item=selected?.items[index],key=item&&selected.id+':'+item.id,count=item?(counts[key]||0):0;
 const add=()=>{if(!item)return;const n=Math.min(item.count,count+1);setCounts(p=>({...p,[key]:n}));if(n>=item.count){if(index<selected.items.length-1)setIndex(i=>i+1);else{setCompleted(p=>({...p,[selected.id]:true}));setFinished(true);}}};
 const reset=()=>{setCounts(p=>{const n={...p};selected.items.forEach(x=>delete n[selected.id+':'+x.id]);return n;});setCompleted(p=>({...p,[selected.id]:false}));setIndex(0);setFinished(false);};
 if(!loaded)return <View style={styles.placeholderPage}><ActivityIndicator color={INK}/><Text style={styles.pageSub}>جارٍ استعادة تقدمك...</Text></View>;
 if(!selected)return <ScrollView style={{flex:1}} contentContainerStyle={styles.adhkarPage}>
  <View style={styles.adhkarHeader}><TouchableOpacity style={styles.adhkarBack} onPress={onBack}><Text style={styles.adhkarBackText}>‹</Text></TouchableOpacity><View style={{flex:1,alignItems:'flex-end'}}><Text style={styles.pageTitle}>الأذكار</Text><Text style={styles.pageSub}>اختر وردك اليومي</Text></View></View>
  {ADHKAR_CATEGORIES.map(c=>{const done=!!completed[c.id],n=c.items.filter(x=>(counts[c.id+':'+x.id]||0)>=x.count).length;return <TouchableOpacity key={c.id} style={styles.adhkarCategory} onPress={()=>open(c)} activeOpacity={.82}><View style={styles.adhkarCategoryIcon}><Text style={styles.adhkarCategoryIconText}>{c.icon}</Text></View><View style={styles.adhkarCategoryCopy}><Text style={styles.adhkarCategoryTitle}>{c.title}</Text><Text style={styles.adhkarCategorySub}>{c.subtitle}</Text><Text style={styles.adhkarCategoryProgress}>{done?'اكتمل الورد':n+' من '+c.items.length+' أذكار مكتملة'}</Text></View><Text style={styles.adhkarChevron}>‹</Text></TouchableOpacity>;})}
  <View style={styles.adhkarSource}><Text style={styles.adhkarSourceTitle}>مصدر النصوص</Text><Text style={styles.adhkarSourceText}>{ADHKAR_SOURCE}</Text></View>
 </ScrollView>;
 if(finished)return <ScrollView style={{flex:1}} contentContainerStyle={styles.adhkarPage}><View style={styles.adhkarHeader}><TouchableOpacity style={styles.adhkarBack} onPress={()=>setSelected(null)}><Text style={styles.adhkarBackText}>‹</Text></TouchableOpacity><View style={{flex:1,alignItems:'flex-end'}}><Text style={styles.pageTitle}>{selected.title}</Text><Text style={styles.pageSub}>اكتمل الورد اليوم</Text></View></View><View style={styles.adhkarComplete}><Text style={styles.adhkarCompleteIcon}>✓</Text><Text style={styles.adhkarCompleteTitle}>أتممت هذا الورد</Text><Text style={styles.adhkarCompleteSub}>تقبّل الله منك. تم حفظ تقدمك على هذا الجهاز.</Text><TouchableOpacity style={styles.adhkarPrimaryButton} onPress={()=>setSelected(null)}><Text style={styles.adhkarPrimaryText}>العودة إلى الأذكار</Text></TouchableOpacity><TouchableOpacity style={styles.adhkarResetButton} onPress={reset}><Text style={styles.adhkarSecondaryText}>إعادة الورد</Text></TouchableOpacity></View></ScrollView>;
 return <ScrollView style={{flex:1}} contentContainerStyle={styles.adhkarPage}>
  <View style={styles.adhkarHeader}><TouchableOpacity style={styles.adhkarBack} onPress={()=>setSelected(null)}><Text style={styles.adhkarBackText}>‹</Text></TouchableOpacity><View style={{flex:1,alignItems:'flex-end'}}><Text style={styles.pageTitle}>{selected.title}</Text><Text style={styles.pageSub}>الذكر {index+1} من {selected.items.length}</Text></View></View>
  <View style={styles.adhkarProgressTrack}><View style={[styles.adhkarProgressFill,{width:((index+1)/selected.items.length*100)+'%'}]}/></View>
  <View style={styles.adhkarCard}><Text style={styles.adhkarNumber}>الذكر {index+1}</Text><Text style={styles.adhkarText}>{item.text}</Text><View style={styles.adhkarDivider}/><Text style={styles.adhkarRepeat}>عدد التكرارات: {item.count} {item.count===1?'مرة':'مرات'}</Text><Text style={styles.adhkarReference}>{item.reference}</Text></View>
  <View style={styles.adhkarCounterArea}><Text style={styles.adhkarCounterHint}>اقرأ الذكر كاملاً ثم اضغط على الدائرة</Text><TouchableOpacity style={styles.adhkarCounter} onPress={add} activeOpacity={.78}><Text style={styles.adhkarCounterValue}>{count}</Text><Text style={styles.adhkarCounterOf}>/ {item.count}</Text></TouchableOpacity><Text style={styles.adhkarCounterFoot}>{count>=item.count?'اكتمل الذكر':'اضغط بعد كل قراءة كاملة'}</Text></View>
  <View style={styles.adhkarActions}><TouchableOpacity style={styles.adhkarSecondaryButton} onPress={()=>setIndex(i=>Math.max(0,i-1))} disabled={index===0}><Text style={styles.adhkarSecondaryText}>الذكر السابق</Text></TouchableOpacity><TouchableOpacity style={styles.adhkarSecondaryButton} onPress={()=>setIndex(i=>Math.min(selected.items.length-1,i+1))} disabled={index===selected.items.length-1 || count<item.count}><Text style={styles.adhkarSecondaryText}>التالي</Text></TouchableOpacity></View>
  <Text style={styles.adhkarSaveNote}>يُحفظ تقدمك تلقائياً على هذا الجهاز خلال اليوم.</Text>
 </ScrollView>;
}

function NavItem({ label, icon, active, onPress }) {
  return <TouchableOpacity style={styles.navItem} onPress={onPress} activeOpacity={0.75}><Text style={[styles.navIcon, active && styles.navActive]}>{icon}</Text><Text style={[styles.navLabel, active && styles.navActive]}>{label}</Text></TouchableOpacity>;
}

function ModulePlaceholder({ title, subtitle, description, icon }) {
  return <View style={styles.placeholderPage}><View style={styles.placeholderIcon}><Text style={styles.placeholderIconText}>{icon}</Text></View><Text style={styles.pageTitle}>{title}</Text><Text style={styles.pageSub}>{subtitle}</Text><View style={styles.placeholderCard}><Text style={styles.placeholderHeading}>قيد الإعداد والتحقق</Text><Text style={styles.placeholderText}>{description}</Text></View><Text style={styles.placeholderFoot}>لن نعرض محتوى دينياً غير موثّق أو نضع أزراراً شكلية لا تعمل.</Text></View>;
}

const styles = StyleSheet.create({
 adhkarPage:{flexGrow:1,paddingHorizontal:18,paddingTop:16,paddingBottom:156},
 adhkarHeader:{flexDirection:'row-reverse',alignItems:'center',gap:14,marginBottom:18},
 adhkarBack:{width:46,height:46,borderRadius:23,backgroundColor:PAPER,borderWidth:1,borderColor:LINE,alignItems:'center',justifyContent:'center'},
 adhkarBackText:{color:INK,fontSize:30,lineHeight:34},
 adhkarCategory:{minHeight:104,backgroundColor:PAPER,borderWidth:1,borderColor:LINE,borderRadius:22,padding:14,flexDirection:'row-reverse',alignItems:'center',marginBottom:12},
 adhkarCategoryIcon:{width:56,height:56,borderRadius:18,backgroundColor:CREAM,alignItems:'center',justifyContent:'center'},
 adhkarCategoryIconText:{color:INK,fontSize:26},
 adhkarCategoryCopy:{flex:1,alignItems:'flex-end',marginHorizontal:12},
 adhkarCategoryTitle:{color:INK,fontSize:16,fontWeight:'900'},
 adhkarCategorySub:{color:MUTED,fontSize:11,marginTop:4},
 adhkarCategoryProgress:{color:MUTED,fontSize:10,marginTop:7},
 adhkarChevron:{color:INK,fontSize:30},
 adhkarSource:{backgroundColor:'#EAE3D7',borderRadius:18,padding:15,marginTop:8},
 adhkarSourceTitle:{color:INK,fontSize:12,fontWeight:'900',textAlign:'right'},
 adhkarSourceText:{color:MUTED,fontSize:10,lineHeight:18,textAlign:'right',marginTop:6},
 adhkarProgressTrack:{height:7,borderRadius:5,backgroundColor:'#E3DCCE',overflow:'hidden',marginBottom:16},
 adhkarProgressFill:{height:7,backgroundColor:INK,borderRadius:5},
 adhkarCard:{backgroundColor:PAPER,borderWidth:1,borderColor:LINE,borderRadius:24,padding:18,alignItems:'center'},
 adhkarNumber:{color:MUTED,fontSize:12,fontWeight:'800'},
 adhkarText:{color:INK,fontSize:22,lineHeight:40,textAlign:'center',marginTop:18},
 adhkarDivider:{width:50,height:1,backgroundColor:LINE,marginVertical:18},
 adhkarRepeat:{color:INK,fontSize:13,fontWeight:'900'},
 adhkarReference:{color:MUTED,fontSize:10,lineHeight:18,textAlign:'center',marginTop:10},
 adhkarCounterArea:{alignItems:'center',marginTop:18},
 adhkarCounterHint:{color:MUTED,fontSize:12,marginBottom:10,textAlign:'center'},
 adhkarCounter:{width:132,height:132,borderRadius:66,backgroundColor:INK,borderWidth:6,borderColor:'#DED6C8',alignItems:'center',justifyContent:'center'},
 adhkarCounterValue:{color:PAPER,fontSize:36,fontWeight:'900'},
 adhkarCounterOf:{color:'#D8D1C5',fontSize:12},
 adhkarCounterFoot:{color:MUTED,fontSize:11,marginTop:12},
 adhkarActions:{flexDirection:'row-reverse',gap:10,marginTop:20},
 adhkarSecondaryButton:{flex:1,minHeight:48,borderRadius:15,borderWidth:1,borderColor:LINE,backgroundColor:PAPER,alignItems:'center',justifyContent:'center',paddingHorizontal:10,marginTop:10},
 adhkarSecondaryText:{color:INK,fontSize:12,fontWeight:'800'},
 adhkarPrimaryButton:{width:'100%',minHeight:54,borderRadius:16,backgroundColor:INK,alignItems:'center',justifyContent:'center',marginTop:22,paddingHorizontal:16},
 adhkarPrimaryText:{color:PAPER,fontSize:13,fontWeight:'900'},
 adhkarResetButton:{width:'58%',minHeight:50,flexGrow:0,flexShrink:0,borderRadius:15,borderWidth:1,borderColor:LINE,backgroundColor:PAPER,alignItems:'center',justifyContent:'center',paddingHorizontal:12,marginTop:12},
 adhkarComplete:{minHeight:390,alignItems:'center',justifyContent:'center',paddingHorizontal:12,paddingBottom:18},
 adhkarCompleteIcon:{width:84,height:84,borderRadius:42,backgroundColor:INK,color:PAPER,textAlign:'center',textAlignVertical:'center',fontSize:42,overflow:'hidden'},
 adhkarCompleteTitle:{color:INK,fontSize:24,fontWeight:'900',marginTop:20},
 adhkarCompleteSub:{color:MUTED,fontSize:13,lineHeight:22,textAlign:'center',marginTop:9},
 adhkarSaveNote:{color:MUTED,fontSize:10,textAlign:'center',marginTop:15},

  playerTopBar: { height: 64, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: CREAM, borderBottomWidth: 1, borderBottomColor: LINE },
  playerBackButton: { width: 48, height: 48, borderRadius: 24, backgroundColor: PAPER, borderWidth: 1, borderColor: LINE, alignItems: 'center', justifyContent: 'center' },
  playerBackText: { color: INK, fontSize: 34, lineHeight: 38, marginTop: -4 },
  playerHomeText: { color: INK, fontSize: 25 },
  playerTopCopy: { alignItems: 'center', flex: 1 },
  playerTopTitle: { color: INK, fontSize: 16, fontWeight: '900' },
  playerTopSub: { color: MUTED, fontSize: 11, marginTop: 3 },
  playerScreen: { flex: 1, backgroundColor: CREAM },
  playerContent: { flexGrow: 1, alignItems: 'center', paddingHorizontal: 22, paddingTop: 18, paddingBottom: 28 },
  playerArtwork: { width: 218, height: 218, borderRadius: 34, backgroundColor: '#EAE3D7', borderWidth: 1, borderColor: '#D9D0C1', alignItems: 'center', justifyContent: 'center', marginTop: 4 },
  playerArtworkInner: { width: 190, height: 190, borderRadius: 28, borderWidth: 1, borderColor: '#D3C9B9', backgroundColor: PAPER, alignItems: 'center', justifyContent: 'center' },
  playerArtworkLogo: { width: 122, height: 122 },
  playerArtworkBrand: { color: MUTED, fontSize: 10, letterSpacing: 1.5, marginTop: 3 },
  playerTrackInfo: { alignItems: 'center', marginTop: 22 },
  playerSurahTitle: { color: INK, fontSize: 26, fontWeight: '900', textAlign: 'center' },
  playerReciter: { color: MUTED, fontSize: 14, marginTop: 7 },
  riwayahBadge: { marginTop: 10, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: '#EAE3D7', borderWidth: 1, borderColor: LINE },
  riwayahBadgeText: { color: INK, fontSize: 11, fontWeight: '700' },
  seekBlock: { width: '100%', marginTop: 26 },
  seekTouchArea: { height: 30, justifyContent: 'center', width: '100%' },
  seekTrack: { height: 7, width: '100%', borderRadius: 6, backgroundColor: '#DDD5C8', justifyContent: 'center' },
  seekFill: { height: 7, borderRadius: 6, backgroundColor: INK },
  seekThumb: { position: 'absolute', width: 17, height: 17, borderRadius: 9, backgroundColor: INK, borderWidth: 3, borderColor: PAPER, marginLeft: -8 },
  seekTimes: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  seekTimeText: { color: MUTED, fontSize: 12, fontVariant: ['tabular-nums'] },
  bigControls: { width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 28 },
  sideControl: { width: 48, height: 54, borderRadius: 17, backgroundColor: '#EAE3D7', borderWidth: 1, borderColor: LINE, alignItems: 'center', justifyContent: 'center' },
  sideControlText: { color: INK, fontSize: 21, fontWeight: '800' },
  skipControlText: { color: INK, fontSize: 13, fontWeight: '900' },
  playControlLarge: { width: 76, height: 76, borderRadius: 38, backgroundColor: INK, alignItems: 'center', justifyContent: 'center' },
  playControlLargeText: { color: PAPER, fontSize: 28, fontWeight: '900', marginLeft: 3 },
  playerBottomActions: { width: '100%', flexDirection: 'row', gap: 12, marginTop: 25 },
  playerActionButton: { flex: 1, minHeight: 58, borderRadius: 18, backgroundColor: PAPER, borderWidth: 1, borderColor: LINE, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 8 },
  playerActionIcon: { color: INK, fontSize: 20, fontWeight: '700' },
  playerActionLabel: { color: INK, fontSize: 11, fontWeight: '800' },
  audioCompactDock: { position: 'absolute', bottom: 68, left: 12, right: 12, height: 66, backgroundColor: PAPER, borderRadius: 18, borderWidth: 1, borderColor: LINE, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, zIndex: 4 },
  compactPlay: { width: 46, height: 46, borderRadius: 23, backgroundColor: INK, alignItems: 'center', justifyContent: 'center' },
  compactPlayText: { color: PAPER, fontSize: 16, fontWeight: '800' },
  compactCopy: { flex: 1, alignItems: 'flex-end', marginHorizontal: 12 },
  compactTitle: { color: INK, fontSize: 14, fontWeight: '900' },
  compactSub: { color: MUTED, fontSize: 10, marginTop: 4 },
  compactArrow: { color: INK, fontSize: 28 },
  splash: { flex: 1, backgroundColor: CREAM, alignItems: 'center', justifyContent: 'center' },
  splashLogo: { width: 132, height: 116, marginBottom: 18 },
  splashName: { color: INK, fontSize: 36, letterSpacing: 5, fontWeight: '800' },
  splashArabic: { color: INK, fontSize: 27, fontWeight: '700', marginTop: 1 },
  splashLine: { width: 54, height: 1, backgroundColor: '#B9AF9E', marginVertical: 24 },
  splashTag: { color: MUTED, fontSize: 14 },
  safe: { flex: 1, backgroundColor: CREAM },
  topbar: { height: 72, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: CREAM },
  topAction: { width: 46, height: 46, borderRadius: 23, backgroundColor: PAPER, borderWidth: 1, borderColor: LINE, alignItems: 'center', justifyContent: 'center' },
  topActionText: { color: INK, fontSize: 18, fontWeight: '700' },
  brandLockup: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  brandMark: { width: 38, height: 38 },
  brandName: { color: INK, fontSize: 17, fontWeight: '900', letterSpacing: 2, textAlign: 'center' },
  brandArabic: { color: MUTED, fontSize: 11, textAlign: 'center', marginTop: -2 },
  homeContent: { paddingHorizontal: 18, paddingBottom: 120 },
  welcome: { backgroundColor: PAPER, borderRadius: 26, borderWidth: 1, borderColor: LINE, minHeight: 164, padding: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', overflow: 'hidden' },
  welcomeText: { flex: 1, alignItems: 'flex-end' },
  eyebrow: { color: MUTED, fontSize: 12, fontWeight: '600', marginBottom: 10 },
  welcomeTitle: { color: INK, fontSize: 25, lineHeight: 36, fontWeight: '800', textAlign: 'right' },
  welcomeSub: { color: MUTED, fontSize: 12, marginTop: 8, textAlign: 'right' },
  welcomeLogo: { width: 76, height: 76, marginLeft: 8 },
  continueCard: { marginTop: 14, backgroundColor: INK, borderRadius: 22, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12 },
  continueIcon: { width: 46, height: 46, borderRadius: 23, backgroundColor: PAPER, alignItems: 'center', justifyContent: 'center' },
  continueIconText: { color: INK, fontSize: 17, marginLeft: 3 },
  continueCopy: { flex: 1, alignItems: 'flex-end' },
  cardEyebrow: { color: '#C9C2B6', fontSize: 11, marginBottom: 5 },
  continueTitle: { color: PAPER, fontSize: 16, fontWeight: '800', textAlign: 'right' },
  continueMeta: { color: '#C9C2B6', fontSize: 10, marginTop: 5, textAlign: 'right' },
  cardArrow: { color: PAPER, fontSize: 26 },
  sectionHeading: { flexDirection: 'row-reverse', alignItems: 'baseline', justifyContent: 'space-between', marginTop: 25, marginBottom: 12 },
  sectionTitle: { color: INK, fontSize: 18, fontWeight: '800' },
  sectionHint: { color: MUTED, fontSize: 11 },
  moduleGrid: { flexDirection: 'row-reverse', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10 },
  moduleCard: { width: '48.3%', minHeight: 126, backgroundColor: PAPER, borderWidth: 1, borderColor: LINE, borderRadius: 20, padding: 13, alignItems: 'flex-end', justifyContent: 'space-between' },
  moduleWide: { width: '100%', minHeight: 82, flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'flex-start', marginBottom: 10 },
  moduleIcon: { width: 50, height: 50, borderRadius: 15, backgroundColor: CREAM, alignItems: 'center', justifyContent: 'center' },
  moduleIconText: { color: INK, fontSize: 23, fontWeight: '700' },
  moduleCopy: { flex: 1, alignItems: 'flex-end', marginRight: 10 },
  moduleTitle: { color: INK, fontSize: 14, fontWeight: '800', textAlign: 'right' },
  moduleSubtitle: { color: MUTED, fontSize: 10, marginTop: 5, textAlign: 'right' },
  arrow: { color: MUTED, fontSize: 25, marginTop: -4 },
  plantBanner: { marginTop: 16, backgroundColor: '#E9E1D3', borderRadius: 22, padding: 15, flexDirection: 'row', alignItems: 'center', gap: 10 },
  plantArt: { width: 68, height: 68, backgroundColor: PAPER, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  plantLogo: { width: 50, height: 50 },
  plantCopy: { flex: 1, alignItems: 'flex-end' },
  plantTitle: { color: INK, fontSize: 16, fontWeight: '800' },
  plantSub: { color: MUTED, fontSize: 10, marginTop: 5 },
  footerNote: { alignItems: 'center', marginTop: 22 },
  footerNoteText: { color: MUTED, fontSize: 10 },
  page: { flex: 1, paddingHorizontal: 18, paddingTop: 12, paddingBottom: 118 },
  pageHeading: { alignItems: 'flex-end', marginBottom: 14 },
  pageTitle: { color: INK, fontSize: 23, fontWeight: '900', textAlign: 'right' },
  pageSub: { color: MUTED, fontSize: 12, marginTop: 5, textAlign: 'right' },
  search: { height: 48, backgroundColor: PAPER, borderRadius: 15, borderWidth: 1, borderColor: LINE, color: INK, paddingHorizontal: 15, marginBottom: 12 },
  center: { alignItems: 'center', paddingTop: 45 },
  loadingText: { color: MUTED, marginTop: 12, fontSize: 12 },
  empty: { color: MUTED, textAlign: 'center', padding: 25 },
  surahRow: { minHeight: 70, flexDirection: 'row-reverse', alignItems: 'center', paddingHorizontal: 13, marginBottom: 9, borderRadius: 18, backgroundColor: PAPER, borderWidth: 1, borderColor: LINE },
  surahSelected: { borderColor: INK, backgroundColor: '#EEE8DC' },
  surahNumber: { width: 43, height: 43, borderRadius: 14, backgroundColor: CREAM, alignItems: 'center', justifyContent: 'center' },
  surahNumberText: { color: INK, fontSize: 11, fontWeight: '800' },
  surahCopy: { flex: 1, alignItems: 'flex-end', marginRight: 12 },
  surahName: { color: INK, fontSize: 16, fontWeight: '800' },
  surahMeta: { color: MUTED, fontSize: 10, marginTop: 3 },
  surahPlay: { width: 48, height: 48, borderRadius: 24, backgroundColor: INK, alignItems: 'center', justifyContent: 'center' },
  surahPlayText: { color: PAPER, fontSize: 12 },
  placeholderPage: { flex: 1, padding: 24, alignItems: 'center', justifyContent: 'center', paddingBottom: 110 },
  placeholderIcon: { width: 74, height: 74, borderRadius: 25, backgroundColor: PAPER, borderWidth: 1, borderColor: LINE, alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  placeholderIconText: { color: INK, fontSize: 34 },
  placeholderCard: { width: '100%', backgroundColor: PAPER, borderWidth: 1, borderColor: LINE, borderRadius: 22, padding: 20, marginTop: 25 },
  placeholderHeading: { color: INK, fontSize: 16, fontWeight: '800', textAlign: 'right' },
  placeholderText: { color: MUTED, fontSize: 13, lineHeight: 23, textAlign: 'right', marginTop: 10 },
  placeholderFoot: { color: MUTED, fontSize: 10, lineHeight: 17, textAlign: 'center', marginTop: 18 },
  plantPage: { paddingHorizontal: 18, paddingTop: 18, paddingBottom: 130 },
  plantStage: { backgroundColor: INK, borderRadius: 26, padding: 25, alignItems: 'center', marginTop: 20 },
  stageLogo: { width: 150, height: 140, tintColor: PAPER },
  stageLabel: { color: PAPER, fontSize: 18, fontWeight: '800', marginTop: 8 },
  stageText: { color: '#D0CBC1', fontSize: 12, lineHeight: 22, textAlign: 'center', marginTop: 12 },
  stageTrack: { backgroundColor: PAPER, borderRadius: 20, borderWidth: 1, borderColor: LINE, padding: 18, marginTop: 15 },
  stageTrackTitle: { color: INK, fontWeight: '800', textAlign: 'right', marginBottom: 15 },
  stageSteps: { flexDirection: 'row-reverse', justifyContent: 'space-between' },
  stageStepActive: { color: INK, fontSize: 11, fontWeight: '800' },
  stageStep: { color: '#A7A094', fontSize: 11 },
  disclaimer: { color: MUTED, fontSize: 10, lineHeight: 18, textAlign: 'center', marginTop: 15 },
  morePage: { paddingHorizontal: 18, paddingTop: 18, paddingBottom: 130 },
  aboutCard: { backgroundColor: '#E9E1D3', borderRadius: 20, padding: 18, marginTop: 10 },
  aboutTitle: { color: INK, fontSize: 15, fontWeight: '800', textAlign: 'right' },
  aboutText: { color: MUTED, fontSize: 12, lineHeight: 21, textAlign: 'right', marginTop: 7 },
  errorBox: { position: 'absolute', bottom: 118, left: 18, right: 18, backgroundColor: '#E6DCD0', borderRadius: 14, padding: 11, alignItems: 'center', zIndex: 10 },
  errorText: { color: INK, fontSize: 11, textAlign: 'center' },
  retry: { color: INK, fontWeight: '800', marginTop: 5, fontSize: 11 },
  miniPlayer: { position: 'absolute', bottom: 74, left: 12, right: 12, height: 58, backgroundColor: INK, borderRadius: 18, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, zIndex: 4 },
  miniPlay: { width: 34, height: 34, borderRadius: 17, backgroundColor: PAPER, alignItems: 'center', justifyContent: 'center' },
  miniPlayText: { color: INK, fontSize: 12 },
  miniCopy: { flex: 1, alignItems: 'flex-end', marginRight: 10 },
  miniTitle: { color: PAPER, fontSize: 12, fontWeight: '800' },
  miniSub: { color: '#C9C2B6', fontSize: 9, marginTop: 3 },
  miniOpen: { color: PAPER, fontSize: 10 },
  bottomNav: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 68, backgroundColor: PAPER, borderTopWidth: 1, borderTopColor: LINE, flexDirection: 'row-reverse', justifyContent: 'space-around', alignItems: 'center', zIndex: 5 },
  navItem: { minWidth: 62, alignItems: 'center', justifyContent: 'center' },
  navIcon: { color: MUTED, fontSize: 25, fontWeight: '700' },
  navLabel: { color: MUTED, fontSize: 10, marginTop: 2 },
  navActive: { color: INK, fontWeight: '900' },
  audioDock: { position: 'absolute', bottom: 68, left: 0, right: 0, backgroundColor: PAPER, borderTopWidth: 1, borderColor: LINE, paddingHorizontal: 17, paddingTop: 12, paddingBottom: 12 },
  dockTop: { flexDirection: 'row-reverse', alignItems: 'center' },
  dockEyebrow: { color: MUTED, fontSize: 9, textAlign: 'right' },
  dockTitle: { color: INK, fontSize: 14, fontWeight: '800', textAlign: 'right', marginTop: 3 },
  dockReciter: { color: MUTED, fontSize: 9, marginLeft: 8 },
  progress: { height: 3, backgroundColor: LINE, borderRadius: 4, marginTop: 10, overflow: 'hidden' },
  progressFill: { height: 3, backgroundColor: INK },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 7 },
  time: { fontSize: 9, color: MUTED },
  control: { width: 30, height: 32, alignItems: 'center', justifyContent: 'center' },
  controlText: { fontSize: 20, color: INK },
  mainControl: { width: 40, height: 40, borderRadius: 20, backgroundColor: INK, alignItems: 'center', justifyContent: 'center' },
  mainControlText: { fontSize: 16, color: PAPER, fontWeight: '800' }
});
