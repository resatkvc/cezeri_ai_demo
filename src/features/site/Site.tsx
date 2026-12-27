import { Image } from 'expo-image';
import { router } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Linking, ScrollView, Text, useWindowDimensions, View, type TextStyle, type ViewStyle } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

import { getSubject, getTopic, subjects, teachers, topics, units, type L, type SubjectId, type TeacherId } from '@/content';
import { packages, yearlySaving } from '@/domain/packages';
import type { PlanId, Role } from '@/domain/types';
import { Room } from '@/features/room/Room';
import type { Shot } from '@/features/room/stage';
import { useT } from '@/i18n';
import { useMe } from '@/store';
import { Portrait } from '@/teachers/Portrait';
import { c, font, radius } from '@/theme/tokens';
import { Blueprint, Logo } from '@/ui/brand';
import { Btn, Choice, Icon, IconBtn, Tag, Tap, Txt } from '@/ui/kit';
import { ROLE_ICON } from '@/ui/roles';
import { homeOf, LangSwitch } from '@/ui/shell';
import { ElephantClock } from '@/visuals/Machines';

import { androidSteps, APK_URL, copy, facts, faq, iosSteps, nav, roles, steps } from './copy';
import { QR } from './qr';

const SHOTS: Record<string, { tr: number; en: number }> = {
  student: { tr: require('../../../assets/site/student-tr.webp'), en: require('../../../assets/site/student-en.webp') },
  teacher: { tr: require('../../../assets/site/teacher-tr.webp'), en: require('../../../assets/site/teacher-en.webp') },
  parent: { tr: require('../../../assets/site/parent-tr.webp'), en: require('../../../assets/site/parent-en.webp') },
  admin: { tr: require('../../../assets/site/admin-tr.webp'), en: require('../../../assets/site/admin-en.webp') },
  lesson: { tr: require('../../../assets/site/lesson-tr.webp'), en: require('../../../assets/site/lesson-en.webp') },
};
const MAX = 1160;

const jump = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

/** Straight to the own page when signed in, otherwise to the sign-in page. */
function useEnter() {
  const me = useMe();
  return () => router.push((me ? homeOf(me.role) : '/login') as never);
}
const useSize = () => {
  const { width } = useWindowDimensions();
  return { width, wide: width >= 960, mid: width >= 700, pad: width >= 960 ? 40 : 20 };
};

function Title({ children, dark, center }: { children: string; dark?: boolean; center?: boolean }) {
  const { wide } = useSize();
  return <Text accessibilityRole="header" aria-level={2} style={{ fontFamily: font.heavy, fontSize: wide ? 40 : 29, lineHeight: wide ? 46 : 34, letterSpacing: -0.6, color: dark ? c.white : c.deep, textAlign: center ? 'center' : 'left', maxWidth: 760, textWrap: 'balance' } as TextStyle}>{children}</Text>;
}
const Lead = ({ children, dark, center }: { children: string; dark?: boolean; center?: boolean }) => (
  <Text style={{ fontFamily: font.regular, fontSize: 18, lineHeight: 27, color: dark ? c.onNavySoft : c.body, textAlign: center ? 'center' : 'left', maxWidth: 700 }}>{children}</Text>
);
function Section({ id, bg = c.cream, children, style }: { id?: string; bg?: string; children: React.ReactNode; style?: ViewStyle }) {
  const { wide, pad } = useSize();
  return (
    <View nativeID={id} style={{ backgroundColor: bg, paddingHorizontal: pad, paddingVertical: wide ? 88 : 54, scrollMarginTop: 60 } as ViewStyle}>
      <View style={[{ width: '100%', maxWidth: MAX, alignSelf: 'center', gap: wide ? 38 : 26 }, style]}>{children}</View>
    </View>
  );
}
function Phone({ name, height }: { name: string; height: number }) {
  const { lang } = useT();
  return (
    <View style={{ height, aspectRatio: 390 / 800, borderRadius: height * 0.055, borderWidth: 7, borderColor: c.ink, backgroundColor: c.ink, overflow: 'hidden', boxShadow: '0 26px 60px rgba(6,33,59,0.28)' } as ViewStyle}>
      <Image source={SHOTS[name][lang]} contentFit="cover" transition={200} style={{ width: '100%', height: '100%', borderRadius: height * 0.042 }} />
    </View>
  );
}

const SCENES: { teacher: TeacherId; topic: string; scene: number }[] = [
  { teacher: 'mizan', topic: 'm6-frac-add', scene: 1 }, { teacher: 'damla', topic: 's6-eclipse', scene: 1 }, { teacher: 'divit', topic: 't6-words', scene: 1 }, { teacher: 'echo', topic: 'e6-routines', scene: 1 },
];
/** The classroom of the app itself; it moves on to the next teacher by itself. */
function LiveRoom() {
  const { t, l } = useT();
  const [n, setN] = useState(0);
  useEffect(() => {
    const h = setInterval(() => setN((x) => x + 1), 4200);
    return () => clearInterval(h);
  }, []);
  const i = Math.floor(n / 2) % SCENES.length;
  const { teacher, topic, scene } = SCENES[i];
  const about = getTopic(topic)!;
  const spec = (about.scenes[scene] ?? about.scenes[0]).visual;
  const shot: Shot = { kind: n % 2 ? 'board' : 'wide' };
  const who = teachers.find((x) => x.id === teacher)!;
  return (
    <View style={{ width: '100%', gap: 12 }}>
      <View style={{ width: '100%', aspectRatio: 1.6, borderRadius: radius.l, overflow: 'hidden', borderWidth: 6, borderColor: c.ink, boxShadow: '0 30px 70px rgba(0,0,0,0.45)' } as ViewStyle}>
        <Room key={teacher} teacher={teacher} shot={shot} board={{ spec, from: 0, to: 1 }} clip={n % 2 ? 'point' : 'talk'} />
        <View pointerEvents="none" style={{ position: 'absolute', left: 14, bottom: 14, flexDirection: 'row', gap: 8, alignItems: 'center', borderRadius: radius.pill, backgroundColor: 'rgba(6,33,59,0.86)', paddingHorizontal: 14, paddingVertical: 8 }}>
          <View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: '#63CDB0' }} />
          <Txt v="label" color={c.white}>{`${who.name} · ${l(about.title)}`}</Txt>
        </View>
      </View>
      <Txt v="small" color={c.onNavySoft} center>{`${l(copy.live)} (${t('tutor.demo')})`}</Txt>
    </View>
  );
}

function Bar({ solid }: { solid: boolean }) {
  const { l } = useT();
  const { wide, width, pad } = useSize();
  const enter = useEnter();
  const [open, setOpen] = useState(false);
  const go = (id: string) => { setOpen(false); jump(id); };
  return (
    <View accessibilityRole="header" style={{ position: 'absolute', left: 0, right: 0, top: 0, zIndex: 5, backgroundColor: solid || open ? c.deep : 'transparent', borderBottomWidth: 1, borderBottomColor: solid || open ? c.navyLine : 'transparent' }}>
      <View style={{ width: '100%', maxWidth: MAX + pad * 2, alignSelf: 'center', height: 64, paddingHorizontal: pad, flexDirection: 'row', alignItems: 'center', gap: wide ? 6 : 8 }}>
        <Tap onPress={() => go('basla')} label="Cezeri AI"><Logo size={34} compact={width < 360} /></Tap>
        <View style={{ flex: 1 }} />
        {wide && nav.map((x) => <Tap key={x.id} accessibilityRole="link" onPress={() => go(x.id)} label={l(x.text)} style={{ height: 44, justifyContent: 'center', paddingHorizontal: 12 }}><Txt v="label" color={c.white} style={{ fontSize: 15 }}>{l(x.text)}</Txt></Tap>)}
        {wide && <View style={{ marginHorizontal: 10 }}><LangSwitch dark /></View>}
        <Btn small title={l(copy.enter)} icon={width < 420 ? undefined : 'login-variant'} onPress={enter} />
        {!wide && <IconBtn icon={open ? 'close' : 'menu'} label={l(copy.menu)} color={c.white} onPress={() => setOpen(!open)} />}
      </View>
      {open && !wide && (
        <View style={{ paddingHorizontal: pad, paddingBottom: 18, gap: 2 }}>
          {nav.map((x) => <Tap key={x.id} accessibilityRole="link" onPress={() => go(x.id)} label={l(x.text)} style={{ minHeight: 48, justifyContent: 'center', borderBottomWidth: 1, borderBottomColor: c.navyLine }}><Txt v="h3" color={c.white}>{l(x.text)}</Txt></Tap>)}
          <View style={{ paddingTop: 14, alignSelf: 'flex-start' }}><LangSwitch dark /></View>
        </View>
      )}
    </View>
  );
}

function Hero() {
  const { l } = useT();
  const { wide, pad } = useSize();
  const enter = useEnter();
  return (
    <Blueprint gears style={{ backgroundColor: c.deep, paddingHorizontal: pad, paddingTop: wide ? 128 : 96, paddingBottom: wide ? 80 : 44 }}>
      <View nativeID="basla" style={{ position: 'absolute', top: 0 }} />
      <View style={{ width: '100%', maxWidth: MAX, alignSelf: 'center', flexDirection: wide ? 'row' : 'column', alignItems: 'center', gap: wide ? 56 : 34 }}>
        <View style={{ flex: wide ? 1 : undefined, width: wide ? undefined : '100%', gap: 20 }}>
          <Text accessibilityRole="header" aria-level={1} style={{ fontFamily: font.heavy, fontSize: wide ? 50 : 34, lineHeight: wide ? 56 : 40, letterSpacing: -1, color: c.white, textWrap: 'balance' } as TextStyle}>
            {l(copy.hero1)}{'\n'}<Text style={{ color: c.goldBright }}>{l(copy.hero2)}</Text>
          </Text>
          <Lead dark>{l(copy.heroText)}</Lead>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, paddingTop: 4 }}>
            <Btn icon="login-variant" title={l(copy.enter)} onPress={enter} />
            <Btn kind="onNavy" icon="play-circle-outline" title={l(copy.how)} onPress={() => jump('nasil')} />
          </View>
        </View>
        <View style={{ flex: wide ? 1.12 : undefined, width: wide ? undefined : '100%' }}><LiveRoom /></View>
      </View>
      <View style={{ width: '100%', maxWidth: MAX, alignSelf: 'center', flexDirection: 'row', flexWrap: 'wrap', marginTop: wide ? 64 : 36, borderTopWidth: 1, borderTopColor: c.navyLine, paddingTop: 24, rowGap: 20 }}>
        {facts.map((x) => (
          <View key={x.text.en} style={{ flexBasis: wide ? '25%' : '50%', paddingRight: 18 }}>
            <Text style={{ fontFamily: font.heavy, fontSize: wide ? 38 : 30, color: c.goldBright }}>{x.n || topics.length}</Text>
            <Txt color={c.onNavySoft}>{l(x.text)}</Txt>
          </View>
        ))}
      </View>
    </Blueprint>
  );
}

function How() {
  const { l } = useT();
  const { wide } = useSize();
  return (
    <Section id="nasil" bg={c.white} style={{ flexDirection: wide ? 'row' : 'column', alignItems: 'center', gap: wide ? 80 : 34 }}>
      <View style={{ flex: wide ? 1 : undefined, gap: 30, width: wide ? undefined : '100%' }}>
        <Title>{l(copy.how)}</Title>
        <View style={{ gap: 24 }}>
          {steps.map((x, i) => (
            <View key={x.title.en} style={{ flexDirection: 'row', gap: 18 }}>
              <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: c.navy, alignItems: 'center', justifyContent: 'center' }}><Icon name={x.icon} size={26} color={c.goldBright} /></View>
              <View style={{ flex: 1, gap: 3 }}>
                <Txt v="h2" heading={false} color={c.deep}>{`${i + 1}. ${l(x.title)}`}</Txt>
                <Txt>{l(x.text)}</Txt>
              </View>
            </View>
          ))}
        </View>
      </View>
      <Phone name="lesson" height={wide ? 600 : 500} />
    </Section>
  );
}

function Teachers() {
  const { l } = useT();
  const { wide, mid } = useSize();
  return (
    <Section id="ogretmenler">
      <View style={{ gap: 12 }}><Title>{l(copy.teachersT)}</Title><Lead>{l(copy.teachersD)}</Lead></View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 18 }}>
        {teachers.map((x) => {
          const sub = getSubject(x.subjects[0]);
          return (
            <View key={x.id} style={{ flexGrow: 1, flexShrink: 1, flexBasis: wide ? 220 : mid ? 300 : '100%', borderRadius: radius.l, overflow: 'hidden', backgroundColor: c.white, borderWidth: 1, borderColor: c.line, flexDirection: mid ? 'column' : 'row' }}>
              <View style={{ backgroundColor: sub.wash, alignItems: 'center', justifyContent: 'flex-end', paddingTop: 14, width: mid ? undefined : 122 }}><Portrait id={x.id} size={mid ? 168 : 118} half={!mid || wide} /></View>
              <View style={{ flex: 1, padding: 18, gap: 6 }}>
                <Txt v="h1" color={c.deep}>{x.name}</Txt>
                <Txt v="label" color={sub.color}>{x.subjects.map((k) => l(getSubject(k).title)).join(', ')}</Txt>
                <Txt v={mid ? 'body' : 'small'}>{l(x.bio)}</Txt>
              </View>
            </View>
          );
        })}
      </View>
    </Section>
  );
}

function Curriculum() {
  const { t, l } = useT();
  const { mid } = useSize();
  const [id, setId] = useState<SubjectId>('math');
  const sub = getSubject(id);
  const own = topics.filter((x) => x.subjectId === id);
  return (
    <Section id="mufredat" bg={c.white}>
      <View style={{ gap: 12 }}><Title>{l(copy.curT)}</Title><Lead>{l(copy.curD)}</Lead></View>
      <Choice value={id} onChange={setId} options={subjects.map((x) => ({ id: x.id, label: l(x.title), icon: x.icon }))} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16 }}>
        {units.filter((u) => own.some((x) => x.unitId === u.id)).map((u) => (
          <View key={u.id} style={{ flexGrow: 1, flexShrink: 1, flexBasis: mid ? 340 : '100%', borderRadius: radius.l, backgroundColor: sub.wash, padding: 22, gap: 14 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
              <Txt v="h2" heading={false} color={c.deep} style={{ flex: 1 }}>{l(u.title)}</Txt>
              <Txt v="label" color={sub.color}>{t('courses.grade', { n: u.grade })}</Txt>
            </View>
            {own.filter((x) => x.unitId === u.id).map((x) => (
              <View key={x.id} style={{ flexDirection: 'row', gap: 11, alignItems: 'center' }}>
                <Icon name={x.free ? 'check-circle' : 'lock-outline'} size={20} color={x.free ? sub.color : c.muted} />
                <Txt color={c.deep} style={{ flex: 1 }}>{l(x.title)}</Txt>
              </View>
            ))}
          </View>
        ))}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 20 }}>
        {([['check-circle', copy.open], ['lock-outline', copy.locked]] as const).map(([icon, x]) => <View key={icon} style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}><Icon name={icon} size={18} color={c.muted} /><Txt v="small">{l(x)}</Txt></View>)}
      </View>
    </Section>
  );
}

function ForWhom() {
  const { t, l } = useT();
  const { wide } = useSize();
  const [role, setRole] = useState<Role>('student');
  const now = roles.find((x) => x.role === role)!;
  return (
    <Section id="kimler" bg={c.navy}>
      <View style={{ gap: 12 }}><Title dark>{l(copy.whoT)}</Title><Lead dark>{l(copy.whoD)}</Lead></View>
      <Choice dark value={role} onChange={setRole} options={roles.map((x) => ({ id: x.role, label: t(`login.role.${x.role}`), icon: ROLE_ICON[x.role] }))} />
      <View style={{ flexDirection: wide ? 'row' : 'column', alignItems: 'center', gap: wide ? 90 : 34 }}>
        <Phone name={role} height={wide ? 560 : 480} />
        <View style={{ flex: wide ? 1 : undefined, width: wide ? undefined : '100%', gap: 22 }}>
          <Text style={{ fontFamily: font.bold, fontSize: wide ? 29 : 23, lineHeight: wide ? 36 : 29, color: c.white }}>{l(now.title)}</Text>
          {now.points.map((x) => (
            <View key={x.en} style={{ flexDirection: 'row', gap: 13, alignItems: 'flex-start' }}>
              <Icon name="water" size={22} color={c.goldBright} />
              <Text style={{ flex: 1, fontFamily: font.regular, fontSize: 18, lineHeight: 26, color: c.white }}>{l(x)}</Text>
            </View>
          ))}
        </View>
      </View>
    </Section>
  );
}

function Story() {
  const { t, l } = useT();
  const { wide, width } = useSize();
  return (
    <Section bg={c.goldWash} style={{ flexDirection: wide ? 'row' : 'column', alignItems: 'center', gap: wide ? 70 : 26 }}>
      <View style={{ alignItems: 'center', gap: 8 }}>
        <ElephantClock size={wide ? 400 : Math.min(320, width - 60)} label={t('machine.elephant')} />
        <Txt v="small" color={c.goldInk}>{t('machine.elephant')}</Txt>
      </View>
      <View style={{ flex: wide ? 1 : undefined, gap: 16 }}><Title>{l(copy.storyT)}</Title><Lead>{l(copy.storyD)}</Lead></View>
    </Section>
  );
}

function Prices() {
  const { t, l, money } = useT();
  const { wide, mid } = useSize();
  const [plan, setPlan] = useState<PlanId>('monthly');
  const best = packages.find((p) => p.premium)!;
  const sum = (n: number, dark?: boolean) => (
    <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
      <Text style={{ fontFamily: font.heavy, fontSize: dark ? 40 : 28, color: dark ? c.goldBright : c.deep }}>{money(n)}</Text>
      <Txt v="label" color={dark ? c.onNavySoft : c.muted}>{t(plan === 'monthly' ? 'mk.perMonth' : 'mk.perYear')}</Txt>
    </View>
  );
  return (
    <Section id="paketler">
      <View style={{ gap: 12 }}><Title>{l(copy.priceT)}</Title><Lead>{l(copy.priceD)}</Lead></View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 12 }}>
        <Choice value={plan} onChange={setPlan} options={[{ id: 'monthly', label: t('mk.monthly') }, { id: 'yearly', label: t('mk.yearly') }]} />
        <View><Tag tone="good" text={t('mk.save', { n: yearlySaving(best) })} /></View>
      </View>
      <View style={{ flexDirection: wide ? 'row' : 'column', gap: 18, alignItems: 'stretch' }}>
        <View style={{ flex: wide ? 1 : undefined, borderRadius: radius.l, backgroundColor: c.navy, padding: 28, gap: 14 }}>
          <Tag tone="gold" icon="crown-outline" text={t('mk.best')} />
          <Txt v="display" heading={false} color={c.white}>{l(best.title)}</Txt>
          <Txt color={c.onNavySoft}>{l(best.tagline)}</Txt>
          {sum(best[plan], true)}
          {best.features.map((x) => <View key={x.en} style={{ flexDirection: 'row', gap: 10 }}><Icon name="check" size={20} color={c.goldBright} /><Txt color={c.white} style={{ flex: 1 }}>{l(x)}</Txt></View>)}
        </View>
        <View style={{ flex: wide ? 1.25 : undefined, flexDirection: 'row', flexWrap: 'wrap', alignContent: 'stretch', gap: 18 }}>
          {packages.filter((p) => !p.premium).map((p) => (
            <View key={p.id} style={{ flexGrow: 1, flexShrink: 1, flexBasis: mid ? 240 : '100%', borderRadius: radius.l, borderWidth: 1, borderColor: c.line, backgroundColor: c.white, padding: 20, gap: 10 }}>
              <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
                <View style={{ width: 44, height: 44, borderRadius: radius.m, backgroundColor: p.color, alignItems: 'center', justifyContent: 'center' }}><Icon name={p.icon} size={24} color={c.white} /></View>
                <Txt v="h2" heading={false} color={c.deep} style={{ flex: 1 }}>{l(p.title)}</Txt>
              </View>
              <Txt v="small" style={{ flexGrow: 1 }}>{l(p.tagline)}</Txt>
              {sum(p[plan])}
            </View>
          ))}
        </View>
      </View>
      <Txt v="small" color={c.muted}>{l(copy.priceNote)}</Txt>
    </Section>
  );
}

const StepLines = ({ list }: { list: L[] }) => {
  const { l } = useT();
  return (
    <View style={{ gap: 11 }}>
      {list.map((x, i) => (
        <View key={x.en} style={{ flexDirection: 'row', gap: 11, alignItems: 'center' }}>
          <View style={{ width: 27, height: 27, borderRadius: 14, backgroundColor: c.navy, alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontFamily: font.bold, fontSize: 14, color: c.white }}>{i + 1}</Text></View>
          <Txt style={{ flex: 1 }}>{l(x)}</Txt>
        </View>
      ))}
    </View>
  );
};

/** How to get the app; also a page of its own at /indir, which the QR code opens. */
export function GetApp({ alone }: { alone?: boolean }) {
  const { l } = useT();
  const { mid } = useSize();
  const enter = useEnter();
  const agent = typeof navigator === 'undefined' ? '' : navigator.userAgent;
  const phone = /android/i.test(agent) ? 'android' : /iphone|ipad/i.test(agent) ? 'ios' : null;
  const card = (key: string, icon: string, title: L, body: React.ReactNode) => (
    <View key={key} style={{ flexGrow: 1, flexShrink: 1, flexBasis: mid ? 300 : '100%', order: key === phone ? -1 : 0, borderRadius: radius.l, borderWidth: key === phone ? 2 : 1, borderColor: key === phone ? c.gold : c.line, backgroundColor: c.cream, padding: 22, gap: 16 } as ViewStyle}>
      <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}><Icon name={icon} size={30} color={c.navy} /><Txt v="h2" heading={false} color={c.deep}>{l(title)}</Txt></View>
      {body}
    </View>
  );
  return (
    <Section id="indir" bg={c.white}>
      <View style={{ flexDirection: 'row', gap: 40, alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ gap: 12, flex: 1 }}><Title>{l(copy.appT)}</Title><Lead>{!phone && mid ? `${l(copy.appD)} ${l(copy.appQr)}` : l(copy.appD)}</Lead></View>
        {!phone && mid && (
          <View accessible accessibilityLabel="QR: cezeri-ai-demo.expo.app/indir" style={{ padding: 12, borderRadius: radius.m, borderWidth: 2, borderColor: c.gold, backgroundColor: c.white }}>
            <Svg width={136} height={136} viewBox={`0 0 ${QR.size} ${QR.size}`}><Rect width={QR.size} height={QR.size} fill="#FFFFFF" /><Path d={QR.path} fill={c.deep} /></Svg>
          </View>
        )}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 18 }}>
        {card('android', 'android', copy.android, <><StepLines list={androidSteps} /><Btn kind="navy" icon="download" title={l(copy.androidDo)} onPress={() => void Linking.openURL(APK_URL)} style={{ marginTop: 'auto' }} /></>)}
        {card('ios', 'apple', copy.ios, <StepLines list={iosSteps} />)}
        {card('web', 'laptop', copy.web, <><Txt>{l(copy.webD)}</Txt><Btn kind="outline" icon="login-variant" title={l(copy.enter)} onPress={enter} style={{ marginTop: 'auto' }} /></>)}
      </View>
      {alone && <Btn kind="ghost" icon="arrow-left" title={l(copy.back)} onPress={() => router.replace('/')} style={{ alignSelf: 'flex-start' }} />}
    </Section>
  );
}

function Faq() {
  const { l } = useT();
  const [open, setOpen] = useState(0);
  return (
    <Section id="sss">
      <Title>{l(copy.faqT)}</Title>
      <View style={{ maxWidth: 860, gap: 10 }}>
        {faq.map((x, i) => (
          <View key={x.q.en} style={{ borderRadius: radius.m, backgroundColor: c.white, borderWidth: 1, borderColor: c.line }}>
            <Tap onPress={() => setOpen(open === i ? -1 : i)} accessibilityState={{ expanded: open === i }} label={l(x.q)} style={{ flexDirection: 'row', gap: 12, alignItems: 'center', minHeight: 60, paddingHorizontal: 18, paddingVertical: 12 }}>
              <Txt v="h3" color={c.deep} style={{ flex: 1 }}>{l(x.q)}</Txt>
              <Icon name={open === i ? 'chevron-up' : 'chevron-down'} color={c.muted} />
            </Tap>
            {open === i && <Txt style={{ paddingHorizontal: 18, paddingBottom: 18 }}>{l(x.a)}</Txt>}
          </View>
        ))}
      </View>
    </Section>
  );
}

function End() {
  const { l } = useT();
  const enter = useEnter();
  return (
    <Section bg={c.deep} style={{ alignItems: 'center' }}>
      <Title dark center>{l(copy.endT)}</Title>
      <Lead dark center>{l(copy.endD)}</Lead>
      <Btn icon="login-variant" title={l(copy.enter)} onPress={enter} />
      <View style={{ alignSelf: 'stretch', borderTopWidth: 1, borderTopColor: c.navyLine, marginTop: 30, paddingTop: 24, gap: 12, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
        <Logo size={30} />
        <Txt v="small" color={c.onNavySoft} style={{ flexShrink: 1, maxWidth: 640 }}>{l(copy.foot)}</Txt>
      </View>
    </Section>
  );
}

/** The product site: what a visitor sees before entering the campus. */
export function Site({ only }: { only?: 'app' }) {
  const [solid, setSolid] = useState(false);
  const was = useRef(false);
  return (
    <View style={{ flex: 1, backgroundColor: c.deep }}>
      <ScrollView scrollEventThrottle={64} onScroll={(e) => {
        const now = e.nativeEvent.contentOffset.y > 24;
        if (now !== was.current) { was.current = now; setSolid(now); }
      }}>
        {only === 'app' ? <><View style={{ height: 64 }} /><GetApp alone /></> : <><Hero /><How /><Teachers /><Curriculum /><ForWhom /><Story /><Prices /><GetApp /><Faq /></>}
        <End />
      </ScrollView>
      {only === 'app' ? <AppBar /> : <Bar solid={solid} />}
    </View>
  );
}
function AppBar() {
  const { pad } = useSize();
  return (
    <View style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 64, paddingHorizontal: pad, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: c.deep }}>
      <Tap onPress={() => router.replace('/')} label="Cezeri AI"><Logo size={34} /></Tap>
      <LangSwitch dark />
    </View>
  );
}
