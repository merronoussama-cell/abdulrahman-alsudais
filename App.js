import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, SafeAreaView, StatusBar, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Audio } from 'expo-av';

const API = 'https://api.mp3quran.net/v4';
const SURAH_NAMES = ['الفاتحة','البقرة','آل عمران','النساء','المائدة','الأنعام','الأعراف','الأنفال','التوبة','يونس','هود','يوسف','الرعد','إبراهيم','الحجر','النحل','الإسراء','الكهف','مريم','طه','الأنبياء','الحج','المؤمنون','النور','الفرقان','الشعراء','النمل','القصص','العنكبوت','الروم','لقمان','السجدة','الأحزاب','سبأ','فاطر','يس','الصافات','ص','الزمر','غافر','فصلت','الشورى','الزخرف','الدخان','الجاثية','الأحقاف','محمد','الفتح','الحجرات','ق','الذاريات','الطور','النجم','القمر','الرحمن','الواقعة','الحديد','المجادلة','الحشر','الممتحنة','الصف','الجمعة','المنافقون','التغابن','الطلاق','التحريم','الملك','القلم','الحاقة','المعارج','نوح','الجن','المزمل','المدثر','القيامة','الإنسان','المرسلات','النبأ','النازعات','عبس','التكوير','الانفطار','المطففين','الانشقاق','البروج','الطارق','الأعلى','الغاشية','الفجر','البلد','الشمس','الليل','الضحى','الشرح','التين','العلق','القدر','البينة','الزلزلة','العاديات','القارعة','التكاثر','العصر','الهمزة','الفيل','قريش','الماعون','الكوثر','الكافرون','النصر','المسد','الإخلاص','الفلق','الناس'];

export default function App() {
  const [recitationCode, setRecitationCode] = useState(null);
  const [reciterLabel, setReciterLabel] = useState('عبد الرحمن السديس');
  const [surahs, setSurahs] = useState(SURAH_NAMES.map((name, i) => ({ number: i + 1, name })));
  const [current, setCurrent] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(true);
  const [audioLoading, setAudioLoading] = useState(false);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const soundRef = useRef(null);

  useEffect(() => {
    discoverReciter();
    return () => { if (soundRef.current) soundRef.current.unloadAsync(); };
  }, []);

  async function discoverReciter() {
    setLoading(true); setError('');
    try {
      const r = await fetch(`${API}/reciters?q=${encodeURIComponent('السديس')}`);
      if (!r.ok) throw new Error('تعذر الاتصال بمكتبة التلاوات.');
      const json = await r.json();
      const list = json.data || [];
      const reciter = list.find(x => (x.name || '').includes('السديس')) || list[0];
      if (!reciter?.code) throw new Error('لم نعثر على تسجيل متاح للشيخ في مصدر الصوت.');
      setReciterLabel(reciter.name || 'عبد الرحمن السديس');
      const rr = await fetch(`${API}/recitations?reciter=${encodeURIComponent(reciter.code)}`);
      if (!rr.ok) throw new Error('تعذر تحميل روايات التلاوة.');
      const recJson = await rr.json();
      const recs = recJson.data || [];
      const chosen = recs.find(x => (x.riwayahs || []).some(y => y.code === 'hafs_an_asim')) || recs[0];
      if (!chosen?.code) throw new Error('لا توجد رواية متاحة لهذا القارئ حالياً.');
      setRecitationCode(chosen.code);
      const sr = await fetch(`${API}/recitations/${encodeURIComponent(chosen.code)}/surahs`);
      if (sr.ok) {
        const sj = await sr.json();
        const rows = sj.data || [];
        if (rows.length) setSurahs(rows.map(row => ({ number: row.surah || row.number, name: SURAH_NAMES[(row.surah || row.number) - 1] || `سورة ${row.surah || row.number}`, available: true })));
      }
    } catch (e) { setError(e.message || 'حدث خطأ أثناء تحميل البيانات.'); }
    finally { setLoading(false); }
  }

  async function playSurah(item) {
    if (!recitationCode) { setError('مصدر التلاوة غير متاح حالياً. حاول تحديث القائمة.'); return; }
    setAudioLoading(true); setError('');
    try {
      if (soundRef.current) { await soundRef.current.unloadAsync(); soundRef.current = null; }
      const response = await fetch(`${API}/recitations/${encodeURIComponent(recitationCode)}/surahs/${item.number}`);
      if (!response.ok) throw new Error('التسجيل الصوتي لهذه السورة غير متاح في المصدر حالياً.');
      const payload = await response.json();
      const files = payload.data?.files || {};
      const url = files.mp3_64?.url || files.original?.url || files.opus_48?.url;
      if (!url) throw new Error('لم يتم العثور على رابط صوتي لهذه السورة.');
      const { sound } = await Audio.Sound.createAsync({ uri: url }, { shouldPlay: true }, status => {
        if (status.isLoaded) { setPlaying(status.isPlaying); setPosition(status.positionMillis || 0); setDuration(status.durationMillis || 0); }
      });
      soundRef.current = sound; setCurrent(item); setPlaying(true);
    } catch (e) { setError(e.message || 'تعذر تشغيل التلاوة.'); }
    finally { setAudioLoading(false); }
  }

  async function togglePlayback() {
    if (!soundRef.current) { if (current) playSurah(current); else playSurah(surahs[0]); return; }
    const status = await soundRef.current.getStatusAsync();
    if (status.isLoaded) { if (status.isPlaying) await soundRef.current.pauseAsync(); else await soundRef.current.playAsync(); }
  }
  const filtered = surahs.filter(s => s.name.includes(query.trim()) || String(s.number).includes(query.trim()));
  const time = ms => { const n = Math.floor(ms / 1000); return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`; };

  return <SafeAreaView style={styles.safe}>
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
      <View style={styles.sectionHead}><Text style={styles.sectionTitle}>سور القرآن الكريم</Text><Text style={styles.count}>١١٤ سورة</Text></View>
      <TextInput value={query} onChangeText={setQuery} placeholder="ابحث عن سورة..." placeholderTextColor="#82958E" style={styles.search} textAlign="right" />
      {loading ? <View style={styles.center}><ActivityIndicator color="#D6B66D" size="large"/><Text style={styles.loadingText}>جارٍ تحميل تلاوات الشيخ...</Text></View> : <FlatList data={filtered} keyExtractor={item => String(item.number)} showsVerticalScrollIndicator={false} contentContainerStyle={{paddingBottom: 170}} renderItem={({item}) => <TouchableOpacity style={[styles.surah, current?.number === item.number && styles.selected]} onPress={() => playSurah(item)}>
        <View style={styles.number}><Text style={styles.numberText}>{String(item.number).padStart(2,'0')}</Text></View>
        <View style={styles.surahInfo}><Text style={styles.surahName}>{item.name}</Text><Text style={styles.surahMeta}>سورة رقم {item.number}</Text></View>
        <Text style={styles.playIcon}>{current?.number === item.number && playing ? 'Ⅱ' : '▶'}</Text>
      </TouchableOpacity>} />}
    </View>
    {!!error && <Text style={styles.error}>{error}</Text>}
    <View style={styles.player}>
      <View style={styles.playerTop}><View style={{flex:1}}><Text style={styles.now}>يُشغَّل الآن</Text><Text style={styles.track}>{current ? `سورة ${current.name}` : 'اختر سورة للاستماع'}</Text></View><Text style={styles.reciter}>{reciterLabel}</Text></View>
      <View style={styles.progress}><View style={[styles.progressFill,{width: duration ? `${Math.min(100, position/duration*100)}%` : '0%'}]}/></View>
      <View style={styles.controls}><Text style={styles.time}>{time(position)}</Text><TouchableOpacity style={styles.control} onPress={() => current && playSurah(current)}><Text style={styles.controlText}>↻</Text></TouchableOpacity><TouchableOpacity style={styles.mainControl} onPress={togglePlayback} disabled={audioLoading || loading}>{audioLoading ? <ActivityIndicator color="#071D18"/> : <Text style={styles.mainControlText}>{playing ? 'Ⅱ' : '▶'}</Text>}</TouchableOpacity><TouchableOpacity style={styles.control} onPress={() => { const next = surahs.find(x => x.number === (current?.number || 0) + 1); if (next) playSurah(next); }}><Text style={styles.controlText}>»</Text></TouchableOpacity><Text style={styles.time}>{time(duration)}</Text></View>
    </View>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
 safe:{flex:1,backgroundColor:'#071D18'}, header:{alignItems:'center',paddingTop:24,paddingBottom:22,backgroundColor:'#0B2A22',borderBottomLeftRadius:28,borderBottomRightRadius:28},logo:{width:58,height:58,borderRadius:29,borderWidth:1,borderColor:'#B99A55',alignItems:'center',justifyContent:'center',marginBottom:9},logoText:{fontSize:34,color:'#D6B66D'},brand:{fontSize:27,color:'#F7F3E8',fontWeight:'800'},subtitle:{fontSize:13,color:'#D6B66D',marginTop:5},rule:{height:1,width:80,backgroundColor:'#806B3E',marginVertical:16},greeting:{fontSize:22,color:'#F7F3E8',fontWeight:'600'},small:{fontSize:12,color:'#AFC0B8',marginTop:8},content:{flex:1,paddingHorizontal:18,paddingTop:20},sectionHead:{flexDirection:'row-reverse',alignItems:'center',justifyContent:'space-between',marginBottom:12},sectionTitle:{color:'#F5F1E7',fontSize:19,fontWeight:'700'},count:{color:'#D6B66D',fontSize:12},search:{height:46,borderRadius:14,backgroundColor:'#12352B',borderWidth:1,borderColor:'#25483D',color:'#F7F3E8',paddingHorizontal:15,marginBottom:12},surah:{minHeight:66,flexDirection:'row-reverse',alignItems:'center',paddingHorizontal:12,marginBottom:8,borderRadius:15,backgroundColor:'#0E2A22',borderWidth:1,borderColor:'#1D4034'},selected:{borderColor:'#D6B66D',backgroundColor:'#17392E'},number:{width:38,height:38,borderRadius:12,backgroundColor:'#183D31',alignItems:'center',justifyContent:'center',borderWidth:1,borderColor:'#45634D'},numberText:{color:'#D6B66D',fontWeight:'700'},surahInfo:{flex:1,alignItems:'flex-end',marginRight:12},surahName:{fontSize:16,color:'#F7F3E8',fontWeight:'700'},surahMeta:{fontSize:11,color:'#8FA69A',marginTop:3},playIcon:{color:'#D6B66D',fontSize:15,paddingHorizontal:8},center:{alignItems:'center',paddingTop:50},loadingText:{color:'#B7C6BE',marginTop:12},player:{position:'absolute',bottom:0,left:0,right:0,backgroundColor:'#102E25',borderTopWidth:1,borderColor:'#345345',paddingHorizontal:20,paddingTop:14,paddingBottom:20,borderTopLeftRadius:22,borderTopRightRadius:22},playerTop:{flexDirection:'row-reverse',alignItems:'center'},now:{fontSize:10,color:'#D6B66D',textAlign:'right'},track:{fontSize:15,color:'#F7F3E8',fontWeight:'700',textAlign:'right',marginTop:3},reciter:{fontSize:10,color:'#A9B9B0',marginLeft:10},progress:{height:3,backgroundColor:'#345345',borderRadius:5,marginTop:13,overflow:'hidden'},progressFill:{height:3,backgroundColor:'#D6B66D'},controls:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginTop:10},time:{fontSize:10,color:'#A9B9B0'},control:{width:35,height:35,alignItems:'center',justifyContent:'center'},controlText:{fontSize:24,color:'#D6B66D'},mainControl:{width:46,height:46,borderRadius:23,backgroundColor:'#D6B66D',alignItems:'center',justifyContent:'center'},mainControlText:{fontSize:19,color:'#071D18',fontWeight:'800'},error:{position:'absolute',bottom:138,left:18,right:18,color:'#FFD0C8',backgroundColor:'#512B27',padding:9,borderRadius:10,textAlign:'center',fontSize:12}
});
