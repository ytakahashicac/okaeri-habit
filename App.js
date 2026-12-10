import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
  Animated,
  Easing,
  Dimensions,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';

const START_LANG = 'ja';
const STORAGE_KEY = 'okaeri_v1';

const C = {
  bg: '#fffaf0',
  orange: '#e8a33d',
  orangeDark: '#c9831a',
  brown: '#7a5c2e',
  soft: '#a07a3c',
  pale: '#f6d9a0',
  card: '#ffffff',
};

const I18N = {
  ja: {
    tagline: '戻ってきたら、おかえり。',
    tabToday: '今日',
    tabRecord: '記録',
    todayLabel: '今日の1つだけ',
    onlyThis: 'これだけでOK',
    doneBtn: 'できた！',
    doneAlready: '今日はできたよ ✓',
    doneAlreadyMsg: '今日はもう十分。ゆっくり休んでね 🌙',
    greetReturn: '{n}日ぶりだね、おかえり 🌿',
    greetNext: '今日もよろしくね ☀️',
    greetFirst: 'はじめの一歩、いっしょに 🌱',
    returnCount: '戻ってきた回数',
    unit: '回',
    last7: 'ここ7日間',
    changeHabit: 'ほかの習慣にする',
    closePicker: 'とじる',
    h_breath: '深呼吸を1回',
    h_water: '水を一口のむ',
    h_neck: '首をぐるっと回す',
    h_read: '本を1ページ読む',
    h_tidy: '机の上を1つ片づける',
    h_sky: '外に出て空を見る',
    demoNext: 'デモ：1日すすめる',
    demoReset: 'デモ：最初からやり直す',
    demoDate: 'いまの日付',
    recTitle: 'わたしの「おかえり」',
    recCount: '戻ってきた回数',
    recLongest: '🔥 最長 {n}日続いた',
    recTotal: '✅ できた日 {n}日',
    recList: 'これまでの再開',
    recGap: '{n}日ぶりに戻った',
    recEmpty: 'まだ記録はないよ。戻ってきた日が、ここに並びます。',
    recFoot: '「やめない」より「戻る」が大事',
    celReturnTitle: 'おかえり！',
    celReturnSub: '{n}日ぶりに戻ってきたね',
    celReturnBadge: '戻ってきた回数 +1',
    celOkTitle: 'やったね！',
    celOkSub: '{n}日つづいているよ',
    celClose: 'ありがとう',
    ret0: 'それがいちばんすごいこと',
    ret1: '戻ってこられた自分を、ほめてあげよう',
    ret2: 'ブランクなんて気にしない。また会えてうれしい',
    ok0: '今日もちゃんとできたね',
    ok1: '小さな一歩が、いちばん続く',
    ok2: 'その調子、その調子',
    langA: '日本語',
    langB: 'EN',
    langLabel: '言語を切り替える',
  },
  en: {
    tagline: 'When you come back, welcome home.',
    tabToday: 'Today',
    tabRecord: 'Journal',
    todayLabel: "Today's one thing",
    onlyThis: 'This is all you need',
    doneBtn: 'Done!',
    doneAlready: 'Done for today ✓',
    doneAlreadyMsg: "That's enough for today. Rest well 🌙",
    greetReturn: "It's been {n} days. Welcome back 🌿",
    greetNext: 'Glad to see you again ☀️',
    greetFirst: "Let's take the first step 🌱",
    returnCount: 'Times you came back',
    unit: ' times',
    last7: 'Last 7 days',
    changeHabit: 'Pick another habit',
    closePicker: 'Close',
    h_breath: 'Take one deep breath',
    h_water: 'Sip some water',
    h_neck: 'Roll your neck once',
    h_read: 'Read one page',
    h_tidy: 'Tidy one thing on your desk',
    h_sky: 'Step outside and look at the sky',
    demoNext: 'Demo: skip to next day',
    demoReset: 'Demo: start over',
    demoDate: 'Date now',
    recTitle: 'My "Okaeri" journal',
    recCount: 'Times you came back',
    recLongest: '🔥 Longest streak: {n} days',
    recTotal: '✅ Days done: {n}',
    recList: 'Your comebacks',
    recGap: 'Came back after {n} days',
    recEmpty: 'Nothing yet. The days you come back will appear here.',
    recFoot: 'Coming back matters more than never stopping',
    celReturnTitle: 'Welcome back!',
    celReturnSub: 'You came back after {n} days',
    celReturnBadge: 'Comebacks +1',
    celOkTitle: 'Nice!',
    celOkSub: '{n} days in a row',
    celClose: 'Thank you',
    ret0: "That's the most amazing part",
    ret1: 'Be proud of yourself for coming back',
    ret2: "Never mind the gap. I'm happy to see you again",
    ok0: 'You did it again today',
    ok1: 'Small steps last the longest',
    ok2: 'Keep going, just like this',
    langA: '日本語',
    langB: 'EN',
    langLabel: 'Switch language',
  },
};

const HABITS = [
  { id: 'breath', emoji: '🧘' },
  { id: 'water', emoji: '💧' },
  { id: 'neck', emoji: '🙆' },
  { id: 'read', emoji: '📖' },
  { id: 'tidy', emoji: '🧹' },
  { id: 'sky', emoji: '🌤️' },
];

// ---------- date helpers (day numbers) ----------
const todayBase = () => {
  const d = new Date();
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
};
const fmtDay = (n) => {
  const d = new Date(n * 86400000);
  return `${d.getUTCMonth() + 1}/${d.getUTCDate()}`;
};

const SEED_OFFSETS = [-40, -39, -38, -37, -32, -31, -27, -26, -25, -19, -18, -13, -12, -11, -10, -5, -4, -3];
const makeSeed = () => {
  const b = todayBase();
  return { done: SEED_OFFSETS.map((o) => b + o), habit: 'breath', offset: 0, base: b };
};

const computeStats = (done) => {
  const days = Array.from(new Set(done)).sort((a, b) => a - b);
  const returns = [];
  let longest = 0;
  let run = 0;
  for (let i = 0; i < days.length; i++) {
    if (i > 0 && days[i] - days[i - 1] === 1) run += 1;
    else run = 1;
    if (i > 0 && days[i] - days[i - 1] >= 2) returns.push({ day: days[i], gap: days[i] - days[i - 1] });
    if (run > longest) longest = run;
  }
  return { days, returns, longest, total: days.length };
};

const streakEndingAt = (days, end) => {
  let n = 0;
  let cur = end;
  const set = new Set(days);
  while (set.has(cur)) {
    n += 1;
    cur -= 1;
  }
  return n;
};

// ---------- Confetti ----------
const CONFETTI = ['🎉', '✨', '🌸', '🎊', '🌷', '⭐', '🧡', '🌼'];
function Confetti() {
  const { width, height } = Dimensions.get('window');
  const pieces = useRef(
    Array.from({ length: 18 }, (_, i) => ({
      x: Math.random() * (width - 30),
      delay: Math.random() * 1200,
      dur: 2600 + Math.random() * 1800,
      size: 18 + Math.random() * 14,
      emoji: CONFETTI[i % CONFETTI.length],
      anim: new Animated.Value(0),
    }))
  ).current;

  useEffect(() => {
    const loops = pieces.map((p) => {
      const l = Animated.loop(
        Animated.timing(p.anim, {
          toValue: 1,
          duration: p.dur,
          delay: p.delay,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      );
      l.start();
      return l;
    });
    return () => loops.forEach((l) => l.stop());
  }, []);

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {pieces.map((p, i) => (
        <Animated.Text
          key={i}
          style={{
            position: 'absolute',
            left: p.x,
            top: 0,
            fontSize: p.size,
            transform: [
              { translateY: p.anim.interpolate({ inputRange: [0, 1], outputRange: [-40, height + 20] }) },
              { rotate: p.anim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) },
            ],
          }}
        >
          {p.emoji}
        </Animated.Text>
      ))}
    </View>
  );
}

// ---------- App ----------
export default function App() {
  const [lang, setLang] = useState(START_LANG);
  const [data, setData] = useState(makeSeed());
  const [loaded, setLoaded] = useState(false);
  const [tab, setTab] = useState('today');
  const [picker, setPicker] = useState(false);
  const [cel, setCel] = useState(null);
  const pop = useRef(new Animated.Value(0)).current;

  const t = (key) => I18N[lang][key];
  const tn = (key, n) => I18N[lang][key].replace('{n}', String(n));

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const s = JSON.parse(raw);
          if (s && Array.isArray(s.done)) {
            setData({ done: s.done, habit: s.habit || 'breath', offset: s.offset || 0, base: s.base || todayBase() });
          }
          if (s && (s.lang === 'ja' || s.lang === 'en')) setLang(s.lang);
        }
      } catch (e) {}
      setLoaded(true);
    })();
  }, []);

  useEffect(() => {
    if (!loaded) return;
    (async () => {
      try {
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ ...data, lang }));
      } catch (e) {}
    })();
  }, [data, lang, loaded]);

  const today = todayBase() + data.offset;
  const stats = useMemo(() => computeStats(data.done), [data.done]);
  const doneToday = stats.days.includes(today);
  const lastDone = stats.days.length ? stats.days[stats.days.length - 1] : null;
  const gapNow = lastDone === null ? 0 : today - lastDone;
  const habit = HABITS.find((h) => h.id === data.habit) || HABITS[0];

  let greet = t('greetFirst');
  if (doneToday) greet = t('doneAlreadyMsg');
  else if (lastDone !== null && gapNow >= 2) greet = tn('greetReturn', gapNow);
  else if (lastDone !== null) greet = t('greetNext');

  const markDone = () => {
    if (doneToday) return;
    const isReturn = lastDone !== null && gapNow >= 2;
    const newDone = [...data.done, today];
    const ns = computeStats(newDone);
    const streak = streakEndingAt(ns.days, today);
    setData({ ...data, done: newDone });
    setCel({ isReturn, gap: gapNow, streak, msg: ns.returns.length % 3 });
    pop.setValue(0);
    Animated.spring(pop, { toValue: 1, friction: 5, tension: 60, useNativeDriver: true }).start();
  };

  const nextDay = () => setData({ ...data, offset: data.offset + 1 });
  const resetAll = () => {
    setData(makeSeed());
    setCel(null);
    setPicker(false);
  };

  const last7 = Array.from({ length: 7 }, (_, i) => today - 6 + i);

  const unitText = (n) => `${n}${t('unit')}`;

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.root}>
        <StatusBar style="dark" />
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.brand}>
            <View style={styles.logo}>
              <Text style={styles.logoEmoji}>☀️</Text>
            </View>
            <View>
              <Text style={styles.brandName}>Okaeri</Text>
              <Text style={styles.brandTag}>{t('tagline')}</Text>
            </View>
          </View>
          <View style={styles.langSwitch} testID="lang-switch">
            <Pressable
              testID="lang-ja"
              accessibilityLabel={t('langLabel') + ' 日本語'}
              onPress={() => setLang('ja')}
              style={[styles.langBtn, lang === 'ja' && styles.langBtnOn]}
            >
              <Text style={[styles.langText, lang === 'ja' && styles.langTextOn]}>{t('langA')}</Text>
            </Pressable>
            <Pressable
              testID="lang-en"
              accessibilityLabel={t('langLabel') + ' English'}
              onPress={() => setLang('en')}
              style={[styles.langBtn, lang === 'en' && styles.langBtnOn]}
            >
              <Text style={[styles.langText, lang === 'en' && styles.langTextOn]}>{t('langB')}</Text>
            </Pressable>
          </View>
        </View>

        {/* Body */}
        <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
          {tab === 'today' ? (
            <View testID="screen-today">
              <Text style={styles.greet} testID="greeting">{greet}</Text>
              <Text style={styles.sectionLabel}>{t('todayLabel')}</Text>

              <View style={styles.habitCard} testID="habit-card">
                <Text style={styles.habitEmoji}>{habit.emoji}</Text>
                <Text style={styles.habitName}>{t('h_' + habit.id)}</Text>
                <Text style={styles.habitHint}>{t('onlyThis')}</Text>
              </View>

              <Pressable
                testID="done-button"
                accessibilityLabel={doneToday ? t('doneAlready') : t('doneBtn')}
                onPress={markDone}
                disabled={doneToday}
                style={({ pressed }) => [
                  styles.doneBtn,
                  doneToday && styles.doneBtnOff,
                  pressed && !doneToday && { transform: [{ scale: 0.97 }] },
                ]}
              >
                <Text style={styles.doneText}>{doneToday ? t('doneAlready') : t('doneBtn')}</Text>
              </Pressable>

              <Text style={styles.countLine} testID="return-count-line">
                {t('returnCount')} {unitText(stats.returns.length)} 🎉
              </Text>

              <Text style={styles.miniLabel}>{t('last7')}</Text>
              <View style={styles.dots} testID="week-dots">
                {last7.map((d) => (
                  <View
                    key={d}
                    style={[styles.dot, stats.days.includes(d) ? styles.dotOn : styles.dotOff]}
                  />
                ))}
              </View>

              <Pressable
                testID="change-habit-button"
                accessibilityLabel={t('changeHabit')}
                onPress={() => setPicker(!picker)}
                style={styles.linkBtn}
              >
                <Text style={styles.linkText}>{picker ? t('closePicker') : t('changeHabit')}</Text>
              </Pressable>

              {picker && (
                <View style={styles.pickerWrap} testID="habit-picker">
                  {HABITS.map((h) => (
                    <Pressable
                      key={h.id}
                      testID={'habit-' + h.id}
                      accessibilityLabel={t('h_' + h.id)}
                      onPress={() => {
                        setData({ ...data, habit: h.id });
                        setPicker(false);
                      }}
                      style={[styles.chip, data.habit === h.id && styles.chipOn]}
                    >
                      <Text style={styles.chipText}>
                        {h.emoji} {t('h_' + h.id)}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              )}

              <View style={styles.demoBox}>
                <Text style={styles.demoDate} testID="demo-date">
                  {t('demoDate')}: {fmtDay(today)}
                </Text>
                <Pressable
                  testID="next-day-button"
                  accessibilityLabel={t('demoNext')}
                  onPress={nextDay}
                  style={styles.demoBtn}
                >
                  <Text style={styles.demoText}>{t('demoNext')}</Text>
                </Pressable>
                <Pressable
                  testID="reset-button"
                  accessibilityLabel={t('demoReset')}
                  onPress={resetAll}
                  style={styles.demoBtn}
                >
                  <Text style={styles.demoText}>{t('demoReset')}</Text>
                </Pressable>
              </View>
            </View>
          ) : (
            <View testID="screen-record">
              <Text style={styles.recTitle}>{t('recTitle')}</Text>
              <View style={styles.bigCard} testID="return-count-card">
                <Text style={styles.bigLabel}>{t('recCount')}</Text>
                <Text style={styles.bigNum}>
                  {stats.returns.length}
                  <Text style={styles.bigUnit}>{t('unit')}</Text>
                </Text>
              </View>

              <View style={styles.statsCard} testID="stats-card">
                <Text style={styles.statLine}>{tn('recLongest', stats.longest)}</Text>
                <Text style={styles.statLine}>{tn('recTotal', stats.total)}</Text>
              </View>

              <Text style={styles.sectionLabel}>{t('recList')}</Text>
              {stats.returns.length === 0 ? (
                <Text style={styles.empty} testID="record-empty">{t('recEmpty')}</Text>
              ) : (
                [...stats.returns].reverse().map((r) => (
                  <View key={r.day} style={styles.rowCard} testID={'record-' + r.day}>
                    <Text style={styles.rowText}>
                      🌿 {fmtDay(r.day)}　{tn('recGap', r.gap)}
                    </Text>
                  </View>
                ))
              )}
              <Text style={styles.foot}>{t('recFoot')}</Text>
            </View>
          )}
        </ScrollView>

        {/* Tab bar */}
        <View style={styles.tabBar}>
          <Pressable
            testID="tab-today"
            accessibilityLabel={t('tabToday')}
            onPress={() => setTab('today')}
            style={[styles.tab, tab === 'today' && styles.tabOn]}
          >
            <Text style={[styles.tabText, tab === 'today' && styles.tabTextOn]}>☀️ {t('tabToday')}</Text>
          </Pressable>
          <Pressable
            testID="tab-record"
            accessibilityLabel={t('tabRecord')}
            onPress={() => setTab('record')}
            style={[styles.tab, tab === 'record' && styles.tabOn]}
          >
            <Text style={[styles.tabText, tab === 'record' && styles.tabTextOn]}>🌿 {t('tabRecord')}</Text>
          </Pressable>
        </View>

        {/* Celebration overlay */}
        {cel && (
          <View style={styles.overlay} testID="celebration">
            <Confetti />
            <Animated.View
              style={[
                styles.celCard,
                { opacity: pop, transform: [{ scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] }) }] },
              ]}
            >
              <Text style={styles.celEmoji}>{cel.isReturn ? '🌷' : '☀️'}</Text>
              <Text style={styles.celTitle} testID="celebration-title">
                {cel.isReturn ? t('celReturnTitle') : t('celOkTitle')}
              </Text>
              <Text style={styles.celSub}>
                {cel.isReturn ? tn('celReturnSub', cel.gap) : tn('celOkSub', cel.streak)}
              </Text>
              <Text style={styles.celMsg}>{t((cel.isReturn ? 'ret' : 'ok') + cel.msg)}</Text>
              {cel.isReturn && (
                <View style={styles.badge} testID="celebration-badge">
                  <Text style={styles.badgeText}>{t('celReturnBadge')}</Text>
                </View>
              )}
              <Pressable
                testID="close-celebration"
                accessibilityLabel={t('celClose')}
                onPress={() => setCel(null)}
                style={styles.celClose}
              >
                <Text style={styles.celCloseText}>{t('celClose')}</Text>
              </Pressable>
            </Animated.View>
          </View>
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const shadow = {
  shadowColor: '#c8963c',
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.18,
  shadowRadius: 12,
  elevation: 3,
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 6,
  },
  brand: { flexDirection: 'row', alignItems: 'center' },
  logo: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: C.orange,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  logoEmoji: { fontSize: 22 },
  brandName: { fontSize: 20, fontWeight: '800', color: C.brown },
  brandTag: { fontSize: 11, color: C.soft, maxWidth: 190 },
  langSwitch: {
    flexDirection: 'row',
    backgroundColor: '#fdeccb',
    borderRadius: 22,
    padding: 3,
  },
  langBtn: { minHeight: 44, minWidth: 54, paddingHorizontal: 10, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  langBtnOn: { backgroundColor: C.orange },
  langText: { fontSize: 13, fontWeight: '700', color: C.brown },
  langTextOn: { color: '#fff' },
  body: { padding: 20, paddingBottom: 30 },
  greet: { textAlign: 'center', fontSize: 15, color: C.soft, marginBottom: 14, lineHeight: 22 },
  sectionLabel: { fontSize: 13, color: C.soft, fontWeight: '700', marginBottom: 8, marginTop: 6, textAlign: 'center' },
  habitCard: {
    backgroundColor: C.card,
    borderRadius: 28,
    paddingVertical: 32,
    paddingHorizontal: 16,
    alignItems: 'center',
    ...shadow,
  },
  habitEmoji: { fontSize: 60 },
  habitName: { fontSize: 22, fontWeight: '800', color: C.brown, marginTop: 10, textAlign: 'center' },
  habitHint: { fontSize: 13, color: C.soft, marginTop: 6 },
  doneBtn: {
    backgroundColor: C.orange,
    borderRadius: 34,
    minHeight: 60,
    marginTop: 26,
    marginHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow,
  },
  doneBtnOff: { backgroundColor: C.pale },
  doneText: { color: '#fff', fontSize: 20, fontWeight: '800' },
  countLine: { textAlign: 'center', marginTop: 20, fontSize: 14, color: C.brown, fontWeight: '700' },
  miniLabel: { textAlign: 'center', fontSize: 12, color: C.soft, marginTop: 18 },
  dots: { flexDirection: 'row', justifyContent: 'center', marginTop: 8 },
  dot: { width: 30, height: 8, borderRadius: 4, marginHorizontal: 3 },
  dotOn: { backgroundColor: C.orange },
  dotOff: { backgroundColor: C.pale },
  linkBtn: { minHeight: 44, alignItems: 'center', justifyContent: 'center', marginTop: 14 },
  linkText: { color: C.orangeDark, fontSize: 14, fontWeight: '700', textDecorationLine: 'underline' },
  pickerWrap: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' },
  chip: {
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: 22,
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: C.pale,
    margin: 4,
    justifyContent: 'center',
  },
  chipOn: { borderColor: C.orange, backgroundColor: '#fff3dc' },
  chipText: { color: C.brown, fontSize: 14, fontWeight: '600' },
  demoBox: {
    marginTop: 24,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: C.pale,
    alignItems: 'center',
  },
  demoDate: { fontSize: 12, color: C.soft, marginBottom: 4 },
  demoBtn: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 12 },
  demoText: { fontSize: 13, color: C.brown, fontWeight: '600' },
  recTitle: { fontSize: 18, fontWeight: '800', color: C.brown, textAlign: 'center' },
  bigCard: {
    backgroundColor: C.card,
    borderRadius: 24,
    padding: 22,
    marginTop: 16,
    alignItems: 'center',
    ...shadow,
  },
  bigLabel: { fontSize: 13, color: C.soft },
  bigNum: { fontSize: 64, color: C.orange, fontWeight: '800', marginTop: 2 },
  bigUnit: { fontSize: 20 },
  statsCard: {
    backgroundColor: '#fff3dc',
    borderRadius: 16,
    padding: 14,
    marginTop: 12,
    marginBottom: 12,
  },
  statLine: { fontSize: 14, color: C.brown, lineHeight: 26 },
  rowCard: { backgroundColor: C.card, borderRadius: 14, padding: 14, marginTop: 8, ...shadow, shadowOpacity: 0.1 },
  rowText: { fontSize: 14, color: C.brown },
  empty: { color: C.soft, textAlign: 'center', marginTop: 8, lineHeight: 22 },
  foot: { textAlign: 'center', color: C.soft, fontSize: 12, marginTop: 22 },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#f3e3c3',
    padding: 6,
  },
  tab: { flex: 1, minHeight: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginHorizontal: 4 },
  tabOn: { backgroundColor: '#fdeccb' },
  tabText: { fontSize: 15, color: C.soft, fontWeight: '700' },
  tabTextOn: { color: C.brown },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,250,240,0.97)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  celCard: { alignItems: 'center', width: '100%', maxWidth: 360 },
  celEmoji: { fontSize: 76 },
  celTitle: { fontSize: 30, color: C.orange, fontWeight: '800', marginTop: 10 },
  celSub: { fontSize: 17, color: C.brown, marginTop: 14, fontWeight: '700', textAlign: 'center' },
  celMsg: { fontSize: 15, color: C.brown, marginTop: 8, lineHeight: 24, textAlign: 'center' },
  badge: { backgroundColor: C.orange, borderRadius: 24, paddingVertical: 12, paddingHorizontal: 28, marginTop: 28 },
  badgeText: { color: '#fff', fontSize: 15, fontWeight: '800' },
  celClose: {
    minHeight: 48,
    minWidth: 140,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: C.orange,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 26,
    paddingHorizontal: 20,
  },
  celCloseText: { color: C.orangeDark, fontWeight: '800', fontSize: 15 },
});
