import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, SafeAreaView, StatusBar, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { useFonts } from '@expo-google-fonts/amiri-quran/useFonts';
import { AmiriQuran_400Regular } from '@expo-google-fonts/amiri-quran/400Regular';

const API = 'https://api.mp3quran.net/v4';
const SURAH_NAMES = ['الفاتحة','البقرة','آل عمران','النساء','المائدة','الأنعام','الأعراف','الأنفال','التوبة','يونس','هود','يوسف','الرعد','إبراهيم','الحجر','النحل','الإسراء','الكهف','مريم','طه','الأنبياء','الحج','المؤمنون','النور','الفرقان','الشعراء','النمل','القصص','العنكبوت','الروم','لقمان','السجدة','الأحزاب','سبأ','فاطر','يس','الصافات','ص','الزمر','غافر','فصلت','الشورى','الزخرف','الدخان','الجاثية','الأحقاف','محمد','الفتح','الحجرات','ق','الذاريات','الطور','النجم','القمر','الرحمن','الواقعة','الحديد','المجادلة','الحشر','الممتحنة','الصف','الجمعة','المنافقون','التغابن','الطلاق','التحريم','الملك','القلم','الحاقة','المعارج','نوح','الجن','المزمل','المدثر','القيامة','الإنسان','المرسلات','النبأ','النازعات','عبس','التكوير','الانفطار','المطففين','الانشقاق','البروج','الطارق','الأعلى','الغاشية','الفجر','البلد','الشمس','الليل','الضحى','الشرح','التين','العلق','القدر','البينة','الزلزلة','العاديات','القارعة','التكاثر','العصر','الهمزة','الفيل','قريش','الماعون','الكوثر','الكافرون','النصر','المسد','الإخلاص','الفلق','الناس'];
const ALL_SURAHS = SURAH_NAMES.map((name, i) => ({ number: i + 1, name }));

async function getJson(url) {
  const response = await fetch(url);
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = body?.error?.message || (response.status === 404 ? 'التسجيل غير متوفر لهذه السورة.' : 'تعذر الاتصال بمصدر التلاوات.');
    throw new Error(message);
  }
  return body;
}

export default function App() {
  const [fontsLoaded, fontError] = useFonts({ AmiriQuran_400Regular });
  const [showIntro, setShowIntro] = useState(true);
  const player = useAudioPlayer(null, { updateInterval: 500 });
  const playerStatus = useAudioPlayerStatus(player);
  const finishedRef = useRef(false);
  const [recitationCode, setRecitationCode] = useState(null);
  const [reciterLabel, setReciterLabel] = useState('عبد الرحمن السديس');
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
    const timer = setTimeout(() => setShowIntro(false), 2600);
    return () => clearTimeout(timer);
  }, [fontsLoaded, fontError]);

  useEffect(() => {
    currentRef.current = current;
  }, [current]);

  useEffect(() => {
    surahsRef.current = surahs;
  }, [surahs]);

  useEffect(() => {
    recitationCodeRef.current = recitationCode;
  }, [recitationCode]);

  const discoverReciter = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const recitersJson = await getJson(`${API}/reciters?q=${encodeURIComponent('السديس')}`);
      const reciters = Array.isArray(recitersJson.data) ? recitersJson.data : [];
      const reciter = reciters.find(item => (item.name || '').includes('السديس')) || reciters.find(item => (item.name_latin || '').toLowerCase().includes('sudais')) || reciters[0];
      if (!reciter?.code) throw new Error('لم نعثر على تسجيل موثوق للشيخ عبد الرحمن السديس.');

      const recitationsJson = await getJson(`${API}/recitations?reciter=${encodeURIComponent(reciter.code)}`);
      const recitations = Array.isArray(recitationsJson.data) ? recitationsJson.data : [];
      const chosen = recitations.find(item => (item.riwayahs || []).some(riwayah => riwayah.code === 'hafs_an_asim')) || recitations[0];
      if (!chosen?.code) throw new Error('لا توجد تلاوة متاحة لهذا القارئ حالياً.');

      setReciterLabel(reciter.name || 'عبد الرحمن السديس');
      setRecitationCode(chosen.code);
      const available = chosen.coverage?.surahs;
      if (Array.isArray(available) && available.length) {
        const numbers = new Set(available.map(Number));
        setSurahs(ALL_SURAHS.filter(item => numbers.has(item.number)));
      } else {
        setSurahs(ALL_SURAHS);
      }
    } catch (e) {
      setError(e.message || 'حدث خطأ أثناء تحميل بيانات القارئ.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: true,
      interruptionMode: 'doNotMix'
    }).catch(() => setError('تعذر تهيئة وضع الصوت بالخلفية.'));
    discoverReciter();
  }, [discoverReciter]);

  useEffect(() => {
    setPlaying(!!playerStatus.playing);
    setPosition(Math.floor((playerStatus.currentTime || 0) * 1000));
    setDuration(Math.floor((playerStatus.duration || 0) * 1000));
    if (playerStatus.error) setError('حدث خطأ أثناء تشغيل الملف الصوتي.');
    if (!playerStatus.didJustFinish) {
      finishedRef.current = false;
    } else if (!finishedRef.current) {
      finishedRef.current = true;
      const active = currentRef.current;
      const list = surahsRef.current;
      const index = active ? list.findIndex(surah => surah.number === active.number) : -1;
      const next = index >= 0 ? list[index + 1] : null;
      if (next) playSurah(next);
      else {
        setPlaying(false);
        player.setActiveForLockScreen(false);
      }
    }
  }, [playerStatus, player]);

  const playSurah = useCallback(async (item) => {
    const code = recitationCodeRef.current;
    if (!item || !code || loadingRef.current) {
      if (!code) setError('مصدر التلاوة غير جاهز. اسحب لتحديث التطبيق أو أعد فتحه.');
      return;
    }
    loadingRef.current = true;
    setAudioLoading(true);
    setError('');
    try {
      const payload = await getJson(`${API}/recitations/${code}/surahs/${item.number}`);
      const files = payload?.data?.files || {};
      const audioUrl = files.original?.url || files.mp3_64?.url || files.opus_48?.url;
      if (!audioUrl) throw new Error('لم يتم العثور على رابط صوتي لهذه السورة.');

      setCurrent(item);
      currentRef.current = item;
      setPosition(0);
      setDuration(0);
      player.replace(audioUrl);
      player.setActiveForLockScreen(true, {
        title: `سورة ${item.name}`,
        artist: 'عبد الرحمن السديس',
        albumTitle: 'القرآن الكريم'
      });
      player.play();
    } catch (e) {
      setPlaying(false);
      setError(e.message || 'تعذر تشغيل التلاوة.');
    } finally {
      loadingRef.current = false;
      setAudioLoading(false);
    }
  }, []);

  const togglePlayback = useCallback(async () => {
    if (!currentRef.current) {
      playSurah(surahsRef.current[0]);
      return;
    }
    try {
      if (playerStatus.playing) player.pause();
      else player.play();
    } catch {
      setError('تعذر التحكم في مشغل الصوت. حاول تشغيل السورة من جديد.');
    }
  }, [playSurah, player, playerStatus.playing]);

  const moveTrack = useCallback((direction) => {
    const list = surahsRef.current;
    const active = currentRef.current;
    const index = active ? list.findIndex(item => item.number === active.number) : -1;
    const nextIndex = index < 0 ? (direction > 0 ? 0 : list.length - 1) : index + direction;
    if (list[nextIndex]) playSurah(list[nextIndex]);
  }, [playSurah]);

  const filtered = useMemo(() => {
    const value = query.trim();
    if (!value) return surahs;
    return surahs.filter(item => item.name.includes(value) || String(item.number).includes(value));
  }, [query, surahs]);

  const time = ms => {
    const seconds = Math.floor(ms / 1000);
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  };

  if (showIntro) {
    return (
      <SafeAreaView style={styles.splashSafe}>
        <StatusBar barStyle="light-content" backgroundColor="#0B2A22" />
        <View style={styles.splashContent}>
          <View style={styles.splashMark}><Text style={styles.splashMarkText}>۞</Text></View>
          <Text style={styles.splashDhikr}>سبحان الله وبحمده{"\n"}سبحان الله العظيم</Text>
          <View style={styles.splashDivider} />
          <Text style={styles.splashBrand}>القرآن الكريم</Text>
          <Text style={styles.splashSubtitle}>بصوت الشيخ عبد الرحمن السديس</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor="#071D18" />
      <View style={styles.header}>
        <View style={styles.logo}><Text style={styles.logoText}>۞</Text></View>
        <Text style={styles.brand}>القرآن الكريم</Text>
        <Text style={styles.subtitle}>بصوت الشيخ عبد الرحمن السديس</Text>
        <View style={styles.rule} />
        <Text style={styles.greeting}>وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا</Text>
        <Text style={styles.small}>استمع إلى آيات الله بخشوع وطمأنينة</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.sectionHead}>
          <Text style={styles.sectionTitle}>سور القرآن الكريم</Text>
          <Text style={styles.count}>{surahs.length} سورة</Text>
        </View>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="ابحث عن سورة..."
          placeholderTextColor="#82958E"
          style={styles.search}
          textAlign="right"
          returnKeyType="search"
        />
        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator color="#D6B66D" size="large" />
            <Text style={styles.loadingText}>جارٍ تحميل تلاوات الشيخ...</Text>
          </View>
        ) : (
          <FlatList
            data={filtered}
            keyExtractor={item => String(item.number)}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 175 }}
            ListEmptyComponent={<Text style={styles.empty}>لا توجد سورة بهذا الاسم.</Text>}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[styles.surah, current?.number === item.number && styles.selected]}
                onPress={() => playSurah(item)}
                activeOpacity={0.75}
              >
                <View style={styles.number}><Text style={styles.numberText}>{String(item.number).padStart(2, '0')}</Text></View>
                <View style={styles.surahInfo}>
                  <Text style={styles.surahName}>{item.name}</Text>
                  <Text style={styles.surahMeta}>سورة رقم {item.number}</Text>
                </View>
                <Text style={styles.playIcon}>{current?.number === item.number && playing ? 'Ⅱ' : '▶'}</Text>
              </TouchableOpacity>
            )}
          />
        )}
      </View>

      {!!error && (
        <View style={styles.errorBox}>
          <Text style={styles.error}>{error}</Text>
          <TouchableOpacity onPress={discoverReciter}><Text style={styles.retry}>إعادة المحاولة</Text></TouchableOpacity>
        </View>
      )}

      <View style={styles.player}>
        <View style={styles.playerTop}>
          <View style={{ flex: 1 }}>
            <Text style={styles.now}>يُشغَّل الآن</Text>
            <Text style={styles.track}>{current ? `سورة ${current.name}` : 'اختر سورة للاستماع'}</Text>
          </View>
          <Text style={styles.reciter}>{reciterLabel}</Text>
        </View>
        <View style={styles.progress}>
          <View style={[styles.progressFill, { width: duration ? `${Math.min(100, position / duration * 100)}%` : '0%' }]} />
        </View>
        <View style={styles.controls}>
          <Text style={styles.time}>{time(position)}</Text>
          <TouchableOpacity style={styles.control} onPress={() => moveTrack(-1)}><Text style={styles.controlText}>«</Text></TouchableOpacity>
          <TouchableOpacity style={styles.control} onPress={() => { if (current) { finishedRef.current = true; player.seekTo(0).then(() => player.play()); } }}><Text style={styles.controlText}>↻</Text></TouchableOpacity>
          <TouchableOpacity style={styles.mainControl} onPress={togglePlayback} disabled={audioLoading || loading}>
            {audioLoading ? <ActivityIndicator color="#071D18" /> : <Text style={styles.mainControlText}>{playing ? 'Ⅱ' : '▶'}</Text>}
          </TouchableOpacity>
          <TouchableOpacity style={styles.control} onPress={() => moveTrack(1)}><Text style={styles.controlText}>»</Text></TouchableOpacity>
          <Text style={styles.time}>{time(duration)}</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  splashSafe: { flex: 1, backgroundColor: '#0B2A22' },
  splashContent: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28 },
  splashMark: { width: 62, height: 62, borderRadius: 31, borderWidth: 1, borderColor: '#B8A477', alignItems: 'center', justifyContent: 'center', marginBottom: 34 },
  splashMarkText: { color: '#E8DFC9', fontSize: 34 },
  splashDhikr: { color: '#F7F3E8', fontFamily: 'AmiriQuran_400Regular', fontSize: 34, lineHeight: 66, textAlign: 'center', writingDirection: 'rtl' },
  splashDivider: { width: 54, height: 1, backgroundColor: '#B8A477', marginTop: 30, marginBottom: 20 },
  splashBrand: { color: '#F7F3E8', fontSize: 22, fontWeight: '700' },
  splashSubtitle: { color: '#C5B994', fontSize: 12, marginTop: 7 },
  safe: { flex: 1, backgroundColor: '#071D18' },
  header: { alignItems: 'center', paddingTop: 24, paddingBottom: 22, backgroundColor: '#0B2A22', borderBottomLeftRadius: 28, borderBottomRightRadius: 28 },
  logo: { width: 58, height: 58, borderRadius: 29, borderWidth: 1, borderColor: '#B99A55', alignItems: 'center', justifyContent: 'center', marginBottom: 9 },
  logoText: { fontSize: 34, color: '#D6B66D' },
  brand: { fontSize: 27, color: '#F7F3E8', fontWeight: '800' },
  subtitle: { fontSize: 13, color: '#D6B66D', marginTop: 5 },
  rule: { height: 1, width: 80, backgroundColor: '#806B3E', marginVertical: 16 },
  greeting: { fontSize: 22, color: '#F7F3E8', fontWeight: '600' },
  small: { fontSize: 12, color: '#AFC0B8', marginTop: 8 },
  content: { flex: 1, paddingHorizontal: 18, paddingTop: 20 },
  sectionHead: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  sectionTitle: { color: '#F5F1E7', fontSize: 19, fontWeight: '700' },
  count: { color: '#D6B66D', fontSize: 12 },
  search: { height: 46, borderRadius: 14, backgroundColor: '#12352B', borderWidth: 1, borderColor: '#25483D', color: '#F7F3E8', paddingHorizontal: 15, marginBottom: 12 },
  surah: { minHeight: 66, flexDirection: 'row-reverse', alignItems: 'center', paddingHorizontal: 12, marginBottom: 8, borderRadius: 15, backgroundColor: '#0E2A22', borderWidth: 1, borderColor: '#1D4034' },
  selected: { borderColor: '#D6B66D', backgroundColor: '#17392E' },
  number: { width: 38, height: 38, borderRadius: 12, backgroundColor: '#183D31', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#45634D' },
  numberText: { color: '#D6B66D', fontWeight: '700' },
  surahInfo: { flex: 1, alignItems: 'flex-end', marginRight: 12 },
  surahName: { fontSize: 16, color: '#F7F3E8', fontWeight: '700' },
  surahMeta: { fontSize: 11, color: '#8FA69A', marginTop: 3 },
  playIcon: { color: '#D6B66D', fontSize: 15, paddingHorizontal: 8 },
  center: { alignItems: 'center', paddingTop: 50 },
  loadingText: { color: '#B7C6BE', marginTop: 12 },
  empty: { color: '#AFC0B8', textAlign: 'center', padding: 25 },
  player: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#102E25', borderTopWidth: 1, borderColor: '#345345', paddingHorizontal: 16, paddingTop: 14, paddingBottom: 20, borderTopLeftRadius: 22, borderTopRightRadius: 22 },
  playerTop: { flexDirection: 'row-reverse', alignItems: 'center' },
  now: { fontSize: 10, color: '#D6B66D', textAlign: 'right' },
  track: { fontSize: 15, color: '#F7F3E8', fontWeight: '700', textAlign: 'right', marginTop: 3 },
  reciter: { fontSize: 10, color: '#A9B9B0', marginLeft: 10 },
  progress: { height: 3, backgroundColor: '#345345', borderRadius: 5, marginTop: 13, overflow: 'hidden' },
  progressFill: { height: 3, backgroundColor: '#D6B66D' },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 },
  time: { fontSize: 10, color: '#A9B9B0' },
  control: { width: 30, height: 35, alignItems: 'center', justifyContent: 'center' },
  controlText: { fontSize: 22, color: '#D6B66D' },
  mainControl: { width: 46, height: 46, borderRadius: 23, backgroundColor: '#D6B66D', alignItems: 'center', justifyContent: 'center' },
  mainControlText: { fontSize: 19, color: '#071D18', fontWeight: '800' },
  errorBox: { position: 'absolute', bottom: 145, left: 18, right: 18, backgroundColor: '#512B27', padding: 10, borderRadius: 10, alignItems: 'center' },
  error: { color: '#FFD0C8', textAlign: 'center', fontSize: 12 },
  retry: { color: '#F4D28A', fontSize: 12, fontWeight: '700', marginTop: 7 }
});
