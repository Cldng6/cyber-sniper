import React, { useEffect, useMemo, useState } from 'react';
import { SafeAreaView, View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MISSIONS } from './src/missions';
import { pickSession, promote, demote, MAX_BOX } from './src/leitner';

const KEY = 'cybersniper.v1';
const SESSION = 5;

export default function App() {
  const [prog, setProg] = useState({});
  const [screen, setScreen] = useState('home'); // home | play | over
  const [queue, setQueue] = useState([]);
  const [i, setI] = useState(0);
  const [phase, setPhase] = useState('shoot'); // shoot | fix | result
  const [lives, setLives] = useState(3);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [note, setNote] = useState('');
  const [won, setWon] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(KEY).then((v) => v && setProg(JSON.parse(v))).catch(() => {});
  }, []);
  const save = (p) => { setProg(p); AsyncStorage.setItem(KEY, JSON.stringify(p)).catch(() => {}); };

  const m = queue[i];
  const options = useMemo(() => (m ? [...m.fixes].sort(() => Math.random() - 0.5) : []), [m]);

  const start = () => {
    setQueue(pickSession(MISSIONS, prog, SESSION));
    setI(0); setPhase('shoot'); setLives(3); setScore(0); setStreak(0); setNote(''); setScreen('play');
  };

  const fail = (reveal) => {
    save(demote(prog, m.id));
    setStreak(0);
    const left = lives - 1;
    setLives(left);
    if (reveal) { setWon(false); setPhase('result'); } else setNote('Raté. Ce n’est pas la bonne ligne.');
    if (left <= 0) { setWon(false); setPhase('result'); }
  };

  const shoot = (n) => {
    if (n === m.vuln) { setNote(''); setPhase('fix'); } else fail(false);
  };

  const pickFix = (f) => {
    if (f.ok) {
      setScore(score + 100 + streak * 20);
      setStreak(streak + 1);
      save(promote(prog, m.id));
      setWon(true); setPhase('result');
    } else fail(true);
  };

  const next = () => {
    if (lives <= 0 || i + 1 >= queue.length) { setScreen('over'); return; }
    setI(i + 1); setPhase('shoot'); setNote('');
  };

  if (screen === 'home') {
    const mastered = MISSIONS.filter((x) => (prog[x.id]?.box ?? 0) >= MAX_BOX).length;
    return (
      <SafeAreaView style={s.root}><StatusBar style="light" />
        <ScrollView contentContainerStyle={s.pad}>
          <Text style={s.logo}>◎ CYBER SNIPER</Text>
          <Text style={s.sub}>Repère la faille. Tire. Corrige. Retiens.</Text>
          <Text style={s.h}>Maîtrise : {mastered}/{MISSIONS.length}</Text>
          {MISSIONS.map((x) => (
            <View key={x.id} style={s.row}>
              <Text style={s.rowT}>{x.theme}</Text>
              <Text style={s.dots}>{'■'.repeat(prog[x.id]?.box ?? 0)}{'□'.repeat(MAX_BOX - (prog[x.id]?.box ?? 0))}</Text>
            </View>
          ))}
          <TouchableOpacity style={s.btn} onPress={start}><Text style={s.btnT}>LANCER UNE SESSION</Text></TouchableOpacity>
          <Text style={s.small}>Les failles ratées reviennent plus souvent (répétition espacée).</Text>
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (screen === 'over') {
    return (
      <SafeAreaView style={s.root}><StatusBar style="light" />
        <View style={s.pad}>
          <Text style={s.logo}>{lives > 0 ? 'SESSION TERMINÉE' : 'MISSION ÉCHOUÉE'}</Text>
          <Text style={s.h}>Score : {score}</Text>
          <TouchableOpacity style={s.btn} onPress={start}><Text style={s.btnT}>REJOUER</Text></TouchableOpacity>
          <TouchableOpacity style={s.btn2} onPress={() => setScreen('home')}><Text style={s.btnT}>ACCUEIL</Text></TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.root}><StatusBar style="light" />
      <ScrollView contentContainerStyle={s.pad}>
        <Text style={s.small}>{'♥'.repeat(Math.max(lives, 0))}  Score {score}  Série {streak}  ({i + 1}/{queue.length})</Text>
        <Text style={s.h}>{m.title}</Text>

        {phase === 'shoot' && (<>
          <Text style={s.sub}>Touche la ligne vulnérable pour tirer.</Text>
          <View style={s.code}>
            {m.lines.map((l, n) => (
              <TouchableOpacity key={n} onPress={() => shoot(n)}>
                <Text style={s.line}>{n + 1}  {l}</Text>
              </TouchableOpacity>
            ))}
          </View>
          {!!note && <Text style={s.bad}>{note}</Text>}
        </>)}

        {phase === 'fix' && (<>
          <Text style={s.good}>Touché ! Ligne {m.vuln + 1}.</Text>
          <View style={s.code}><Text style={[s.line, s.hit]}>{m.lines[m.vuln]}</Text></View>
          <Text style={s.sub}>Quel est le bon correctif ?</Text>
          {options.map((f, n) => (
            <TouchableOpacity key={n} style={s.opt} onPress={() => pickFix(f)}><Text style={s.optT}>{f.t}</Text></TouchableOpacity>
          ))}
        </>)}

        {phase === 'result' && (<>
          <Text style={won ? s.good : s.bad}>{won ? 'Faille neutralisée.' : 'Pas cette fois.'}</Text>
          <Text style={s.sub}>Pourquoi : {m.why}</Text>
          <View style={s.code}><Text style={[s.line, s.ok]}>{m.fixes.find((f) => f.ok).t}</Text></View>
          <Text style={s.tip}>À retenir : {m.tip}</Text>
          <TouchableOpacity style={s.btn} onPress={next}><Text style={s.btnT}>SUIVANT</Text></TouchableOpacity>
        </>)}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0b0f14' },
  pad: { padding: 20, paddingTop: 40 },
  logo: { color: '#39ff88', fontSize: 26, fontWeight: '800', letterSpacing: 2, marginBottom: 6 },
  h: { color: '#e6edf3', fontSize: 18, fontWeight: '700', marginVertical: 12 },
  sub: { color: '#9fb0c0', fontSize: 15, marginBottom: 12, lineHeight: 22 },
  small: { color: '#6b7c8c', fontSize: 13, marginVertical: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 },
  rowT: { color: '#e6edf3' },
  dots: { color: '#39ff88', letterSpacing: 3 },
  code: { backgroundColor: '#111923', borderRadius: 8, padding: 12, marginBottom: 14 },
  line: { color: '#cdd9e5', fontFamily: 'Courier', fontSize: 13, paddingVertical: 7 },
  hit: { color: '#ff5c5c' },
  ok: { color: '#39ff88' },
  opt: { backgroundColor: '#17212d', borderRadius: 8, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: '#243446' },
  optT: { color: '#e6edf3', fontFamily: 'Courier', fontSize: 13 },
  btn: { backgroundColor: '#39ff88', borderRadius: 8, padding: 14, marginTop: 18, alignItems: 'center' },
  btn2: { backgroundColor: '#243446', borderRadius: 8, padding: 14, marginTop: 10, alignItems: 'center' },
  btnT: { color: '#06210f', fontWeight: '800', letterSpacing: 1 },
  good: { color: '#39ff88', fontSize: 16, fontWeight: '700', marginBottom: 8 },
  bad: { color: '#ff5c5c', fontSize: 16, fontWeight: '700', marginBottom: 8 },
  tip: { color: '#f2cc60', fontSize: 14, lineHeight: 20 },
});
