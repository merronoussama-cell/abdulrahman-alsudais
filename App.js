import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Image, SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { useFonts } from '@expo-google-fonts/amiri-quran/useFonts';
import { AmiriQuran_400Regular } from '@expo-google-fonts/amiri-quran/400Regular';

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
      const chosen = recitations.find(item => (item.riwayahs || []).some(riwayah => riwayah.code === 'hafs_an_asim')) || recitations[0];
      if (!chosen?.code) throw new Error('لا توجد تلاوة متاحة لهذا القارئ حالياً.');
      setReciterLabel(reciter.name || 'عبد الرحمن السديس');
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
      setScreen('audio');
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
      <View style={styles.topbar}>
        <TouchableOpacity style={styles.topAction} onPress={() => setScreen('more')}><Text style={styles.topActionText}>•••</Text></TouchableOpacity>
        <View style={styles.brandLockup}>
          <Image source={require('./assets/nabta-mark.png')} style={styles.brandMark} resizeMode="contain" />
          <View><Text style={styles.brandName}>NABTA</Text><Text style={styles.brandArabic}>نبتة</Text></View>
        </View>
        <TouchableOpacity style={styles.topAction} onPress={() => setScreen('plant')}><Text style={styles.topActionText}>◌</Text></TouchableOpacity>
      </View>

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

          <TouchableOpacity style={styles.continueCard} activeOpacity={0.85} onPress={() => current ? setScreen('audio') : playSurah(ALL_SURAHS[0])}>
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
      {screen === 'adhkar' && <ModulePlaceholder title="الأذكار" subtitle="وردك اليومي" description="تُجهّز مكتبة الأذكار مع النصوص والمراجع وعدد التكرارات، دون إنشاء نصوص أو نسبتها بلا مصدر." icon="۞" />}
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

      {screen !== 'audio' && current && (
        <TouchableOpacity style={styles.miniPlayer} onPress={() => setScreen('audio')} activeOpacity={0.9}>
          <TouchableOpacity style={styles.miniPlay} onPress={togglePlayback}><Text style={styles.miniPlayText}>{playing ? 'Ⅱ' : '▶'}</Text></TouchableOpacity>
          <View style={styles.miniCopy}><Text style={styles.miniTitle}>سورة {current.name}</Text><Text style={styles.miniSub}>{reciterLabel}</Text></View>
          <Text style={styles.miniOpen}>المشغل ‹</Text>
        </TouchableOpacity>
      )}

      <View style={styles.bottomNav}>
        <NavItem label="الرئيسية" icon="⌂" active={screen === 'home'} onPress={() => setScreen('home')} />
        <NavItem label="استماع" icon="♫" active={screen === 'audio'} onPress={() => setScreen('audio')} />
        <NavItem label="نبتتي" icon="♧" active={screen === 'plant'} onPress={() => setScreen('plant')} />
        <NavItem label="المزيد" icon="•••" active={screen === 'more'} onPress={() => setScreen('more')} />
      </View>

      {screen === 'audio' && (
        <View style={styles.audioDock}>
          <View style={styles.dockTop}><View style={{ flex: 1 }}><Text style={styles.dockEyebrow}>يُشغَّل الآن</Text><Text style={styles.dockTitle}>{current ? 'سورة ' + current.name : 'اختر سورة للاستماع'}</Text></View><Text style={styles.dockReciter}>{reciterLabel}</Text></View>
          <View style={styles.progress}><View style={[styles.progressFill, { width: duration ? Math.min(100, position / duration * 100) + '%' : '0%' }]} /></View>
          <View style={styles.controls}><Text style={styles.time}>{time(position)}</Text><TouchableOpacity style={styles.control} onPress={() => moveTrack(-1)}><Text style={styles.controlText}>«</Text></TouchableOpacity><TouchableOpacity style={styles.control} onPress={() => { if (current) { finishedRef.current = true; player.seekTo(0).then(() => player.play()); } }}><Text style={styles.controlText}>↻</Text></TouchableOpacity><TouchableOpacity style={styles.mainControl} onPress={togglePlayback} disabled={audioLoading || loading}>{audioLoading ? <ActivityIndicator color={PAPER} /> : <Text style={styles.mainControlText}>{playing ? 'Ⅱ' : '▶'}</Text>}</TouchableOpacity><TouchableOpacity style={styles.control} onPress={() => moveTrack(1)}><Text style={styles.controlText}>»</Text></TouchableOpacity><Text style={styles.time}>{time(duration)}</Text></View>
        </View>
      )}
    </SafeAreaView>
  );
}

function NavItem({ label, icon, active, onPress }) {
  return <TouchableOpacity style={styles.navItem} onPress={onPress} activeOpacity={0.75}><Text style={[styles.navIcon, active && styles.navActive]}>{icon}</Text><Text style={[styles.navLabel, active && styles.navActive]}>{label}</Text></TouchableOpacity>;
}

function ModulePlaceholder({ title, subtitle, description, icon }) {
  return <View style={styles.placeholderPage}><View style={styles.placeholderIcon}><Text style={styles.placeholderIconText}>{icon}</Text></View><Text style={styles.pageTitle}>{title}</Text><Text style={styles.pageSub}>{subtitle}</Text><View style={styles.placeholderCard}><Text style={styles.placeholderHeading}>قيد الإعداد والتحقق</Text><Text style={styles.placeholderText}>{description}</Text></View><Text style={styles.placeholderFoot}>لن نعرض محتوى دينياً غير موثّق أو نضع أزراراً شكلية لا تعمل.</Text></View>;
}

const styles = StyleSheet.create({
  splash: { flex: 1, backgroundColor: CREAM, alignItems: 'center', justifyContent: 'center' },
  splashLogo: { width: 132, height: 116, marginBottom: 18 },
  splashName: { color: INK, fontSize: 36, letterSpacing: 5, fontWeight: '800' },
  splashArabic: { color: INK, fontSize: 27, fontWeight: '700', marginTop: 1 },
  splashLine: { width: 54, height: 1, backgroundColor: '#B9AF9E', marginVertical: 24 },
  splashTag: { color: MUTED, fontSize: 14 },
  safe: { flex: 1, backgroundColor: CREAM },
  topbar: { height: 72, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: CREAM },
  topAction: { width: 40, height: 40, borderRadius: 20, backgroundColor: PAPER, borderWidth: 1, borderColor: LINE, alignItems: 'center', justifyContent: 'center' },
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
  moduleIcon: { width: 42, height: 42, borderRadius: 15, backgroundColor: CREAM, alignItems: 'center', justifyContent: 'center' },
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
  surahPlay: { width: 34, height: 34, borderRadius: 17, backgroundColor: INK, alignItems: 'center', justifyContent: 'center' },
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
  navIcon: { color: MUTED, fontSize: 21, fontWeight: '700' },
  navLabel: { color: MUTED, fontSize: 9, marginTop: 2 },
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
