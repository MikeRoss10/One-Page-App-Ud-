import React from 'react';
import {
  AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing,
} from 'remotion';
import {loadFont as loadAnton} from '@remotion/google-fonts/Anton';
import {loadFont as loadPoppins} from '@remotion/google-fonts/Poppins';
import {loadFont as loadSerif} from '@remotion/google-fonts/PlayfairDisplay';
import {Person, Place, Pack, Pot, Scooter, SKIN, INK} from './chars';
import WORDS from './words.json';
import ENV from './env.json';

const {fontFamily: ANTON} = loadAnton();
const {fontFamily: POP} = loadPoppins('normal', {weights: ['500', '700', '800'], subsets: ['latin']});
const {fontFamily: SERIF} = loadSerif('normal', {weights: ['700', '900'], subsets: ['latin']});

export const C = {
  pink: '#ff2d87', saffron: '#ffb000', teal: '#00c2b2', lime: '#b6ff3b', ink: INK, cream: '#fff4dc', red: '#ff3b3b',
  violet: '#7b4dff', marigold: '#ff8a00', leaf: '#1f9d55', sky: '#3ab4ff',
};
const FPS = 30;
const s = (sec: number) => Math.round(sec * FPS);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

type Key = 's1' | 's2' | 's3' | 's4' | 's5' | 's6';
const W = WORDS as Record<Key, {dur: number; words: {w: string; s: number; e: number}[]}>;
const E = ENV as Record<Key, number[]>;
const norm = (x: string) => x.toLowerCase().replace(/[^a-z0-9]/g, '');
// time (s) of the nth occurrence of a word in a section
const cue = (k: Key, word: string, nth = 0) => {
  const hits = W[k].words.filter(w => norm(w.w).startsWith(norm(word)));
  return hits[Math.min(nth, hits.length - 1)]?.s ?? 0;
};
const KEYS: Key[] = ['s1', 's2', 's3', 's4', 's5', 's6'];
const START: Record<Key, number> = {} as any;
let acc = 0;
for (const k of KEYS) { START[k] = acc; acc += s(W[k].dur); }
export const TOTAL = acc + s(0.6);

// ---------- primitives ----------
const useSpr = (delay = 0, damping = 12, mass = 0.6) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: f - delay, fps, config: {damping, mass}});
};

const Pop: React.FC<{delay?: number; children: React.ReactNode; style?: React.CSSProperties; from?: 'up' | 'left' | 'right' | 'zoom' | 'down'}> =
({delay = 0, children, style, from = 'zoom'}) => {
  const p = useSpr(delay);
  const t = from === 'up' ? `translateY(${(1 - p) * 160}px)` : from === 'down' ? `translateY(${(1 - p) * -500}px)` : from === 'left' ? `translateX(${(1 - p) * -900}px)` : from === 'right' ? `translateX(${(1 - p) * 900}px)` : `scale(${0.3 + 0.7 * p})`;
  return <div style={{opacity: Math.min(1, p * 1.6), transform: t, ...style}}>{children}</div>;
};

const Headline: React.FC<{text: string; color?: string; size?: number; delay?: number; style?: React.CSSProperties}> =
({text, color = C.cream, size = 120, delay = 0, style}) => {
  const f = useCurrentFrame();
  return (
    <div style={{fontFamily: ANTON, fontSize: size, lineHeight: 1.02, color, textAlign: 'center', textTransform: 'uppercase',
      WebkitTextStroke: `7px ${C.ink}`, paintOrder: 'stroke fill', textShadow: `0 10px 0 ${C.ink}`, ...style}}>
      {text.split(' ').map((w, i) => {
        const p = spring({frame: f - delay - i * 3, fps: FPS, config: {damping: 10, mass: 0.5}});
        return <span key={i} style={{display: 'inline-block', margin: '0 0.12em', transform: `translateY(${(1 - p) * 80}px) rotate(${(1 - p) * -8}deg)`, opacity: Math.min(1, p * 2)}}>{w}</span>;
      })}
    </div>
  );
};

const Chip: React.FC<{text: string; bg?: string; color?: string; size?: number}> = ({text, bg = C.saffron, color = C.ink, size = 42}) => (
  <div style={{display: 'inline-block', background: bg, color, fontFamily: POP, fontWeight: 800, fontSize: size, padding: '10px 26px',
    borderRadius: 18, border: `5px solid ${C.ink}`, boxShadow: `8px 8px 0 ${C.ink}`, textTransform: 'uppercase', whiteSpace: 'nowrap'}}>{text}</div>
);

const NewsCard: React.FC<{source: string; date: string; headline: string; highlight?: string; tilt?: number; delay?: number}> =
({source, date, headline, highlight, tilt = -3, delay = 0}) => {
  const f = useCurrentFrame();
  const p = useSpr(delay, 13, 0.7);
  const hl = interpolate(f - delay, [18, 40], [0, 100], clamp);
  const parts = highlight ? headline.split(highlight) : [headline];
  return (
    <div style={{width: 900, background: '#fbfaf6', borderRadius: 14, padding: '34px 40px', boxShadow: `14px 14px 0 ${C.ink}`, border: `5px solid ${C.ink}`,
      transform: `translateY(${(1 - p) * 1200}px) rotate(${tilt * p}deg)`}}>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '3px solid #111', paddingBottom: 14, marginBottom: 18}}>
        <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 40, color: '#111'}}>{source}</div>
        <div style={{fontFamily: POP, fontWeight: 500, fontSize: 24, color: '#666'}}>{date}</div>
      </div>
      <div style={{fontFamily: SERIF, fontWeight: 700, fontSize: 52, lineHeight: 1.18, color: '#111'}}>
        {parts[0]}
        {highlight && <span style={{backgroundImage: `linear-gradient(${C.saffron}, ${C.saffron})`, backgroundSize: `${hl}% 70%`, backgroundRepeat: 'no-repeat', backgroundPosition: '0 80%'}}>{highlight}</span>}
        {parts[1]}
      </div>
    </div>
  );
};

const Stamp: React.FC<{text: string; delay?: number; color?: string; size?: number}> = ({text, delay = 0, color = C.red, size = 150}) => {
  const f = useCurrentFrame();
  const p = spring({frame: f - delay, fps: FPS, config: {damping: 9, mass: 0.4}});
  return (
    <div style={{opacity: f < delay ? 0 : 1, transform: `scale(${interpolate(p, [0, 1], [3, 1])}) rotate(-10deg)`, border: `14px solid ${color}`, color, borderRadius: 24,
      fontFamily: ANTON, fontSize: size, padding: '6px 40px', background: C.ink, display: 'inline-block'}}>{text}</div>
  );
};

const Flash: React.FC<{at: number; color?: string}> = ({at, color = '#fff'}) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{background: color, opacity: interpolate(f, [at, at + 2, at + 9], [0, 0.8, 0], clamp), pointerEvents: 'none'}} />;
};

// circular wipe transition
const Wipe: React.FC<{at: number; color: string}> = ({at, color}) => {
  const f = useCurrentFrame();
  const r = interpolate(f, [at - 8, at, at + 8], [0, 1400, 0], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const side = f < at ? 'in' : 'out';
  if (f < at - 8 || f > at + 8) return null;
  return <AbsoluteFill style={{pointerEvents: 'none'}}><div style={{position: 'absolute', left: 540 - r, top: 960 - r, width: r * 2, height: r * 2, borderRadius: '50%', background: color, border: side ? `20px solid ${C.ink}` : undefined}} /></AbsoluteFill>;
};

const Sfx: React.FC<{at: number; src: string; vol?: number; len?: number}> = ({at, src, vol = 0.5, len = 60}) => (
  <Sequence from={Math.max(0, at)} durationInFrames={len}><Audio src={staticFile(`sfx/${src}.mp3`)} volume={vol} /></Sequence>
);

const SourceTag: React.FC<{text: string}> = ({text}) => (
  <div style={{position: 'absolute', left: 40, bottom: 60, fontFamily: POP, fontWeight: 500, fontSize: 24, color: 'rgba(255,255,255,0.85)',
    background: 'rgba(0,0,0,0.45)', padding: '6px 14px', borderRadius: 8}}>Source: {text}</div>
);

// ---------- backgrounds ----------
const Mandala: React.FC<{c1?: string; c2?: string; c3?: string; bg?: string}> = ({c1 = C.pink, c2 = C.saffron, c3 = C.teal, bg = '#2a1650'}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 45%, ${bg} 0%, #120a26 75%)`, overflow: 'hidden'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <g transform={`translate(540,860) rotate(${f * 0.25})`} opacity={0.5}>
          {[...Array(16)].map((_, i) => <ellipse key={'a' + i} rx={60} ry={300} cy={-380} fill="none" stroke={c1} strokeWidth={10} transform={`rotate(${i * 22.5})`} />)}
          {[...Array(12)].map((_, i) => <path key={'b' + i} d="M0,-240 L50,-150 L0,-60 L-50,-150 Z" fill={c2} stroke={INK} strokeWidth={5} transform={`rotate(${i * 30})`} />)}
          {[...Array(24)].map((_, i) => <circle key={'c' + i} r={14} cy={-560} fill={c3} transform={`rotate(${i * 15})`} />)}
        </g>
        <g transform={`translate(540,860) rotate(${-f * 0.4})`} opacity={0.35}>
          {[...Array(8)].map((_, i) => <circle key={i} r={40} cy={-120} fill="none" stroke={c3} strokeWidth={8} transform={`rotate(${i * 45})`} />)}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

const Toran: React.FC<{y?: number}> = ({y = 40}) => {
  const f = useCurrentFrame();
  return (
    <svg style={{position: 'absolute', left: 0, top: y}} width={1080} height={180}>
      <path d="M0,20 Q540,90 1080,20" fill="none" stroke={C.leaf} strokeWidth={8} />
      {[...Array(15)].map((_, i) => {
        const x = 36 + i * 72; const yy = 20 + 70 * (1 - Math.pow((x - 540) / 540, 2)) * 0.8;
        const sw = Math.sin((f + i * 8) / 15) * 6;
        return <g key={i} transform={`translate(${x},${yy}) rotate(${sw})`}>
          {[0, 1, 2].map(j => <circle key={j} cy={14 + j * 26} r={15} fill={j % 2 ? C.saffron : C.marigold} stroke={INK} strokeWidth={3} />)}
          <path d="M0,90 L-14,120 L14,120 Z" fill={C.leaf} />
        </g>;
      })}
    </svg>
  );
};

const Kitchen: React.FC = () => (
  <AbsoluteFill style={{background: '#ffcf8a'}}>
    <AbsoluteFill style={{backgroundImage: 'linear-gradient(90deg, rgba(255,255,255,.25) 2px, transparent 2px), linear-gradient(rgba(255,255,255,.25) 2px, transparent 2px)', backgroundSize: '90px 90px', top: 1100}} />
    <svg width={1080} height={1920} style={{position: 'absolute'}}>
      <rect x={60} y={520} width={960} height={24} fill="#8a5a2b" stroke={INK} strokeWidth={5} />
      {[0, 1, 2, 3, 4, 5].map(i => <g key={i} transform={`translate(${110 + i * 150},400)`}>
        <rect width={100} height={120} rx={18} fill={['#e0204a', '#ffb000', '#1f9d55', '#7b4dff', '#ff8a00', '#00c2b2'][i]} stroke={INK} strokeWidth={5} opacity={0.9} />
        <rect x={10} y={-22} width={80} height={26} rx={6} fill="#c0c6d4" stroke={INK} strokeWidth={5} />
      </g>)}
      <rect x={0} y={1180} width={1080} height={740} fill="#7a4a2e" />
      <rect x={0} y={1180} width={1080} height={40} fill="#5c3520" />
    </svg>
    <Toran y={150} />
  </AbsoluteFill>
);

const Bakery: React.FC = () => {
  const f = useCurrentFrame();
  const glow = 0.6 + 0.25 * Math.sin(f / 5);
  return (
    <AbsoluteFill style={{background: '#b65a3c'}}>
      <AbsoluteFill style={{backgroundImage: 'linear-gradient(#8f3f28 4px, transparent 4px), linear-gradient(90deg, #8f3f28 4px, transparent 4px)', backgroundSize: '120px 60px', opacity: 0.6}} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <path d="M290,1180 L290,620 Q540,380 790,620 L790,1180 Z" fill="#3a1f14" stroke={INK} strokeWidth={8} />
        <path d="M360,1180 L360,690 Q540,500 720,690 L720,1180 Z" fill={`rgba(255,${120 + glow * 60},0,${glow})`} />
        {[0, 1, 2].map(i => <path key={i} d={`M${440 + i * 70},1100 q-30,-80 0,-150 q30,-60 0,-120`} fill="none" stroke="#ffe066" strokeWidth={18} strokeLinecap="round" opacity={0.5 + 0.4 * Math.sin(f / 4 + i)} />)}
        <rect x={0} y={1180} width={1080} height={740} fill="#d8b48a" />
        <rect x={0} y={1180} width={1080} height={36} fill="#a5835c" />
      </svg>
    </AbsoluteFill>
  );
};

const City: React.FC<{speed?: number; night?: boolean}> = ({speed = 8, night = true}) => {
  const f = useCurrentFrame();
  const layer = (seed: number, h: number, col: string, sp: number, y: number) => (
    <svg style={{position: 'absolute', left: 0, top: y}} width={1080} height={h + 100}>
      <g transform={`translate(${-((f * sp) % 1080)},0)`}>
        {[0, 1].map(rep => <g key={rep} transform={`translate(${rep * 1080},0)`}>
          {[...Array(9)].map((_, i) => {
            const bw = 90 + ((i * 53 + seed) % 70); const bh = h * (0.4 + ((i * 37 + seed) % 60) / 100);
            const x = i * 120;
            return <g key={i}>
              <rect x={x} y={h - bh + 100} width={bw} height={bh} fill={col} stroke={INK} strokeWidth={4} />
              {i === 4 && seed === 1 && <path d={`M${x},${h - bh + 100} Q${x + bw / 2},${h - bh - 40} ${x + bw},${h - bh + 100} Z`} fill={col} stroke={INK} strokeWidth={4} />}
              {night && [...Array(4)].map((__, j) => <rect key={j} x={x + 16 + (j % 2) * 34} y={h - bh + 130 + Math.floor(j / 2) * 50} width={18} height={24} fill={(i + j + seed) % 3 ? '#ffd34d' : '#2e2a5a'} />)}
            </g>;
          })}
        </g>)}
      </g>
    </svg>
  );
  return (
    <AbsoluteFill style={{background: night ? 'linear-gradient(#1b1450, #5a2a7a 60%, #ff7a59)' : 'linear-gradient(#7fd6ff, #fff1c2)'}}>
      <div style={{position: 'absolute', right: 140, top: 260, width: 160, height: 160, borderRadius: '50%', background: night ? '#ffe9a8' : '#ffcf3a', boxShadow: '0 0 80px #ffe9a8'}} />
      {layer(1, 700, night ? '#3b2a78' : '#8fb8ff', speed * 0.3, 500)}
      {layer(2, 520, night ? '#24194e' : '#5d8ee6', speed * 0.6, 820)}
      <div style={{position: 'absolute', left: 0, right: 0, top: 1420, bottom: 0, background: '#2b2b3a'}} />
      <svg style={{position: 'absolute', top: 1560}} width={1080} height={30}>
        <g transform={`translate(${-((f * speed * 2) % 240)},0)`}>{[...Array(7)].map((_, i) => <rect key={i} x={i * 240} y={0} width={130} height={18} rx={9} fill="#ffd34d" />)}</g>
      </svg>
    </AbsoluteFill>
  );
};

const Warehouse: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: 'linear-gradient(#5d6b6a, #2f3a3a)'}}>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {[0, 1].map(side => <g key={side} transform={`translate(${side ? 760 : 0},0)`}>
          {[...Array(6)].map((_, r) => <g key={r}>
            <rect x={0} y={420 + r * 160} width={320} height={14} fill="#8b8f86" stroke={INK} strokeWidth={4} />
            {[...Array(4)].map((__, c) => <rect key={c} x={14 + c * 76} y={420 + r * 160 - 70} width={66} height={70} fill={['#a08a62', '#8c7a58', '#9c8f70'][(r + c) % 3]} stroke={INK} strokeWidth={4} />)}
          </g>)}
        </g>)}
        {/* cobweb */}
        <path d="M0,0 L180,0 M0,0 L0,180 M0,0 L140,140 M40,0 Q30,30 0,40 M90,0 Q70,70 0,90" stroke="#cfd6d6" strokeWidth={3} fill="none" opacity={0.6} />
        <path d="M0,1500 L1080,1500 L1080,1920 L0,1920 Z" fill="#3f4545" />
      </svg>
      {/* dust */}
      {[...Array(20)].map((_, i) => <div key={i} style={{position: 'absolute', left: (i * 97) % 1080, top: 300 + ((f * (0.5 + (i % 3) * 0.3) + i * 90) % 1200), width: 6, height: 6, borderRadius: 3, background: '#e8eadf', opacity: 0.4}} />)}
    </AbsoluteFill>
  );
};

const Lab: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 40%, #2b2470, #0d0b24 80%)'}}>
      <AbsoluteFill style={{backgroundImage: 'linear-gradient(rgba(0,194,178,.15) 2px, transparent 2px), linear-gradient(90deg, rgba(0,194,178,.15) 2px, transparent 2px)', backgroundSize: '80px 80px', backgroundPositionY: f}} />
    </AbsoluteFill>
  );
};

const Danger: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 40%, #7a1020, #250510 80%)'}}>
      <AbsoluteFill style={{backgroundImage: 'repeating-linear-gradient(-45deg, rgba(255,59,59,.12) 0 40px, transparent 40px 80px)', backgroundPositionX: f * 2}} />
    </AbsoluteFill>
  );
};

const TruckBand: React.FC<{top?: number; bottom?: number}> = ({top, bottom}) => {
  const f = useCurrentFrame();
  return <div style={{position: 'absolute', left: 0, right: 0, top, bottom, height: 26,
    backgroundImage: `repeating-linear-gradient(135deg, ${C.pink} 0 18px, ${C.saffron} 18px 36px, ${C.teal} 36px 54px, ${C.lime} 54px 72px)`,
    backgroundPositionX: f * 3, borderTop: `4px solid ${C.ink}`, borderBottom: `4px solid ${C.ink}`}} />;
};

// ---------- captions (word-synced) ----------
const Captions: React.FC<{k: Key}> = ({k}) => {
  const t = useCurrentFrame() / FPS;
  const words = W[k].words;
  const groups: typeof words[] = [];
  for (let i = 0; i < words.length; i += 3) groups.push(words.slice(i, i + 3));
  const g = groups.find((gr, i) => t >= gr[0].s - 0.05 && t < (groups[i + 1]?.[0].s ?? 999));
  if (!g || t > W[k].dur - 0.2) return null;
  return (
    <div style={{position: 'absolute', left: 50, right: 50, bottom: 230, textAlign: 'center'}}>
      <span style={{background: 'rgba(18,10,38,0.85)', padding: '12px 26px', borderRadius: 18, border: `4px solid ${C.ink}`, display: 'inline-flex', gap: 18, flexWrap: 'wrap', justifyContent: 'center'}}>
        {g.map((w, i) => {
          const on = t >= w.s;
          return <span key={i} style={{fontFamily: POP, fontWeight: 800, fontSize: 56, color: on ? (i === 1 ? C.saffron : '#fff') : 'rgba(255,255,255,0.4)', display: 'inline-block',
            transform: `scale(${on && t < w.e ? 1.08 : 1})`}}>{w.w.replace(/[,]$/, '')}</span>;
        })}
      </span>
    </div>
  );
};

const HostFig: React.FC<{mouth: number; armR?: number; elbowR?: number; holdR?: React.ReactNode; tilt?: number}> = ({mouth, armR = 150, elbowR = 30, holdR, tilt = 0}) => (
  <Person skin={SKIN.brown} hair="curly" hairColor="#151018" outfit="jacket" top="#2b2d5c" accent={C.pink} bottom="#1b1530"
    armR={armR} elbowR={elbowR} armL={10} elbowL={15} mouth={mouth} headTilt={tilt} headphones holdR={holdR} blinkSeed={2} />
);

const Magnifier = () => (
  <g transform="translate(0,-10) rotate(160)"><rect x={-9} y={0} width={18} height={70} rx={8} fill="#8a5a2b" stroke={INK} strokeWidth={4} />
    <circle cx={0} cy={110} r={46} fill="rgba(160,240,255,0.5)" stroke={INK} strokeWidth={10} /></g>
);

const useMouth = (k: Key, offset = 0) => {
  const f = useCurrentFrame() + offset;
  return E[k][f] ?? 0;
};

const Logo: React.FC<{scale?: number}> = ({scale = 1}) => (
  <div style={{display: 'inline-flex', flexDirection: 'column', alignItems: 'center', transform: `scale(${scale})`}}>
    <div style={{fontFamily: POP, fontWeight: 800, letterSpacing: 14, fontSize: 40, color: C.teal}}>UNVEIL WITH</div>
    <div style={{fontFamily: ANTON, fontSize: 170, color: C.cream, lineHeight: 1, WebkitTextStroke: `7px ${C.ink}`, paintOrder: 'stroke fill', textShadow: `0 12px 0 ${C.pink}`}}>ERESH</div>
  </div>
);

// ---------- SCENE 1: hook ----------
const S1: React.FC = () => {
  const f = useCurrentFrame();
  const k: Key = 's1';
  const mouth = useMouth(k);
  const tPacks = s(cue(k, 'probably')), tBasket = s(cue(k, 'sitting')), tNoice = s(cue(k, 'called')), tBuilt = s(cue(k, 'built'));
  const packs = [
    {l: 'Namkeen', a: C.pink, b: C.saffron, c: C.teal, k: 'bag'}, {l: 'Dosa Batter', a: C.teal, b: C.lime, c: C.pink, k: 'tub'},
    {l: 'Chikki', a: C.saffron, b: C.pink, c: C.violet, k: 'box'}, {l: 'Lassi', a: C.violet, b: C.teal, c: C.saffron, k: 'bottle'},
  ] as const;
  return (
    <AbsoluteFill>
      <Mandala />
      {/* host intro */}
      <Sequence durationInFrames={tPacks + 6}>
        <AbsoluteFill style={{alignItems: 'center', paddingTop: 170}}><Pop><Logo /></Pop></AbsoluteFill>
        <Place x={540} y={1650} scale={1.7}><HostFig mouth={mouth} armR={130 + Math.sin(f / 4) * 25} elbowR={40} /></Place>
      </Sequence>
      {/* social feed with packs */}
      <Sequence from={tPacks} durationInFrames={tBasket - tPacks + 4}>
        <AbsoluteFill style={{alignItems: 'center', paddingTop: 160}}>
          <Pop><div style={{width: 640, height: 1080, background: '#fff', borderRadius: 60, border: `14px solid ${C.ink}`, overflow: 'hidden', position: 'relative', boxShadow: `20px 20px 0 ${C.ink}`}}>
            <div style={{transform: `translateY(${-((f - tPacks) * 6) % 900}px)`}}>
              {[...packs, ...packs].map((p, i) => (
                <div key={i} style={{height: 450, borderBottom: '3px solid #eee', display: 'flex', alignItems: 'center', justifyContent: 'center', background: ['#ffe3ef', '#e0fffb', '#fff3d6', '#efe8ff'][i % 4]}}>
                  <Pack label={p.l} a={p.a} b={p.b} c={p.c} kind={p.k} />
                </div>
              ))}
            </div>
            {[0, 1, 2, 3, 4].map(i => {
              const lf = (f - tPacks - i * 9) % 45;
              return <div key={i} style={{position: 'absolute', right: 40 + (i % 2) * 40, bottom: 80 + lf * 12, fontSize: 70, opacity: 1 - lf / 45}}>❤️</div>;
            })}
          </div></Pop>
          <div style={{marginTop: 40}}><Headline text="Blowing up online" size={100} color={C.saffron} delay={8} /></div>
        </AbsoluteFill>
      </Sequence>
      {/* basket */}
      <Sequence from={tBasket} durationInFrames={tNoice - tBasket + 4}>
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
          <div style={{position: 'relative', width: 800, height: 900}}>
            {packs.map((p, i) => {
              const d = i * 6;
              const y = interpolate(f - tBasket - d, [0, 14], [-900, 170 + (i % 2) * 40], {...clamp, easing: Easing.bounce});
              return <div key={i} style={{position: 'absolute', left: 60 + i * 160, top: y, transform: `rotate(${(i - 1.5) * 8}deg)`}}><Pack label={p.l} a={p.a} b={p.b} c={p.c} kind={p.k} w={170} h={232} /></div>;
            })}
            <svg style={{position: 'absolute', left: 0, top: 380}} width={800} height={460}>
              <path d="M40,30 L760,30 L690,420 L110,420 Z" fill="#ff8a00" stroke={INK} strokeWidth={10} />
              {[...Array(7)].map((_, i) => <line key={i} x1={130 + i * 90} y1={60} x2={150 + i * 80} y2={400} stroke={INK} strokeWidth={6} opacity={0.5} />)}
              <rect x={20} y={10} width={760} height={50} rx={16} fill="#ffb000" stroke={INK} strokeWidth={10} />
            </svg>
          </div>
          <Headline text="In your basket" size={100} color={C.cream} delay={10} />
        </AbsoluteFill>
      </Sequence>
      {/* "It's called Noice" + news */}
      <Sequence from={tNoice} durationInFrames={tBuilt - tNoice + 4}>
        <AbsoluteFill style={{alignItems: 'center', paddingTop: 260}}>
          <Stamp text="NOICE" size={220} color={C.lime} delay={4} />
          <div style={{marginTop: 120}}><NewsCard source="Mint" date="Jan 2026" headline="Swiggy scales up Noice to expand private-label play" highlight="private-label" delay={12} /></div>
        </AbsoluteFill>
      </Sequence>
      <Sequence from={tBuilt}>
        <AbsoluteFill style={{alignItems: 'center', paddingTop: 170}}>
          <Headline text="Instamart's" size={110} color={C.saffron} />
          <Headline text="secret weapon?" size={150} color={C.pink} delay={8} />
        </AbsoluteFill>
        <Place x={540} y={1650} scale={1.6}><HostFig mouth={mouth} armR={150} elbowR={30} holdR={<Magnifier />} tilt={-6} /></Place>
      </Sequence>
      <Wipe at={tPacks} color={C.teal} /><Wipe at={tBasket} color={C.saffron} /><Wipe at={tNoice} color={C.pink} /><Wipe at={tBuilt} color={C.violet} />
      <Sfx at={0} src="sparkle" /><Sfx at={tPacks - 6} src="whoosh" /><Sfx at={tBasket - 6} src="whoosh" />
      {[0, 1, 2, 3].map(i => <Sfx key={i} at={tBasket + i * 6 + 10} src="pop" vol={0.35} len={18} />)}
      <Sfx at={tNoice + 4} src="stamp" vol={0.6} /><Sfx at={tBuilt - 6} src="whoosh" />
    </AbsoluteFill>
  );
};

// ---------- SCENE 2: broken supply chain ----------
const S2: React.FC = () => {
  const f = useCurrentFrame();
  const k: Key = 's2';
  const tFlip = s(cue(k, 'flipped'));
  const tClean = s(cue(k, 'Clean'));
  const tHours = s(cue(k, 'twenty'));
  const days = Math.floor(interpolate(f, [s(2), tFlip - 10], [1, 21], clamp));
  const flip = interpolate(f, [tFlip - 8, tFlip + 8], [0, 180], clamp);
  return (
    <AbsoluteFill>
      <Sequence durationInFrames={tFlip}>
        <Warehouse />
        <div style={{position: 'absolute', left: 390, top: 240, width: 300, height: 300, borderRadius: '50%', background: C.cream, border: `12px solid ${C.ink}`}}>
          <div style={{position: 'absolute', left: 139, top: 40, width: 10, height: 110, background: C.ink, transformOrigin: '50% 100%', transform: `rotate(${f * 6}deg)`}} />
          <div style={{position: 'absolute', left: 137, top: 80, width: 14, height: 70, background: C.red, transformOrigin: '50% 100%', transform: `rotate(${f * 0.5}deg)`}} />
        </div>
        <AbsoluteFill style={{alignItems: 'center', paddingTop: 590}}>
          <Pop delay={10}><div style={{background: '#fff', border: `8px solid ${C.ink}`, borderRadius: 20, width: 300, textAlign: 'center', boxShadow: `10px 10px 0 ${C.ink}`}}>
            <div style={{background: C.red, color: '#fff', fontFamily: POP, fontWeight: 800, fontSize: 36, padding: 6}}>CALENDAR</div>
            <div style={{fontFamily: ANTON, fontSize: 130, color: C.ink}}>DAY {days}</div>
          </div></Pop>
          <div style={{marginTop: 40}}><Headline text="Days. Weeks." size={130} color={C.cream} delay={s(3)} /></div>
          <div style={{marginTop: 20}}><Pop delay={s(cue(k, 'forcing'))}><Chip text="Optimised for shelf life" bg={C.red} color="#fff" /></Pop></div>
        </AbsoluteFill>
        {/* tired worker pushing trolley slowly */}
        <div style={{position: 'absolute', left: interpolate(f, [0, tFlip], [-100, 520]), top: 1160}}>
          <svg width={300} height={340} style={{position: 'absolute', left: 240, top: 120}}>
            <rect x={10} y={20} width={260} height={150} fill="#a08a62" stroke={INK} strokeWidth={6} />
            <rect x={40} y={-60} width={180} height={80} fill="#8c7a58" stroke={INK} strokeWidth={6} />
            <rect x={0} y={170} width={280} height={20} fill="#555" stroke={INK} strokeWidth={5} />
            <circle cx={40} cy={210} r={22} fill={INK} /><circle cx={240} cy={210} r={22} fill={INK} />
          </svg>
          <Place x={150} y={360} scale={0.75} rot={8}>
            <Person skin={SKIN.wheat} hair="short" hairColor="#3a3a3a" outfit="shirt" top="#6f7a5e" bottom="#3b3b3b" armR={-70} elbowR={-10} armL={-70} elbowL={-10} brow="angry" mustache blinkSeed={4} />
          </Place>
        </div>
      </Sequence>
      <Sequence from={tFlip}>
        <Mandala c1={C.lime} c2={C.teal} c3={C.saffron} bg="#0f5a4a" />
        <AbsoluteFill style={{alignItems: 'center', paddingTop: 170}}>
          <Headline text="Noice flipped it" size={120} color={C.lime} />
          <div style={{marginTop: 50, display: 'flex', gap: 20}}>
            <Pop delay={6}><Pack label="Cookies" a={C.saffron} b={C.pink} c={C.teal} kind="box" w={190} h={260} /></Pop>
            <Pop delay={10}><Pack label="Namkeen" a={C.pink} b={C.saffron} c={C.lime} w={190} h={260} /></Pop>
            <Pop delay={14}><Pack label="Juice" a={C.teal} b={C.lime} c={C.pink} kind="bottle" w={190} h={260} /></Pop>
          </div>
          <div style={{marginTop: 50, display: 'flex', flexDirection: 'column', gap: 22, alignItems: 'center'}}>
            <Pop delay={tClean - tFlip} from="left"><Chip text="✓ Clean ingredients" bg={C.teal} /></Pop>
            <Pop delay={tClean - tFlip + 18} from="right"><Chip text="✓ Micro-batches" bg={C.saffron} /></Pop>
            <Pop delay={tClean - tFlip + 36} from="left"><Chip text="✓ No heavy additives" bg={C.cream} /></Pop>
          </div>
          <div style={{marginTop: 70}}><Stamp text="24–36 HRS" delay={tHours - tFlip} color={C.lime} /></div>
        </AbsoluteFill>
      </Sequence>
      <AbsoluteFill style={{background: C.ink, opacity: interpolate(Math.sin(flip * Math.PI / 180), [0, 1], [0, 0.9]), pointerEvents: 'none'}} />
      <Sfx at={0} src="clock" vol={0.5} len={s(5)} /><Sfx at={s(6)} src="clock" vol={0.35} len={s(4)} />
      <Sfx at={tFlip - 8} src="whoosh" vol={0.6} />
      {[0, 1, 2].map(i => <Sfx key={i} at={tClean + i * 18} src="pop" vol={0.35} len={18} />)}
      <Sfx at={tHours} src="stamp" vol={0.6} />
    </AbsoluteFill>
  );
};

// ---------- SCENE 3: makers ----------
const S3: React.FC = () => {
  const f = useCurrentFrame();
  const k: Key = 's3';
  const tFirst = s(cue(k, 'First')), tSeventy = s(cue(k, 'seventy')), tSai = s(cue(k, 'Take')), tStarted = s(cue(k, 'started'));
  const tLoved = s(cue(k, 'loved')), tDream = s(cue(k, 'dream')), tMegha = s(cue(k, 'Or')), tBaking = s(cue(k, 'baking'));
  const count = Math.floor(interpolate(f, [tSeventy - 10, tSeventy + 25], [0, 70], {...clamp, easing: Easing.out(Easing.cubic)}));
  const sq = interpolate(f, [tLoved, tLoved + 30], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const skins = [SKIN.deep, SKIN.brown, SKIN.wheat, SKIN.light];
  return (
    <AbsoluteFill>
      {/* three pillars + 70 makers */}
      <Sequence durationInFrames={tSai}>
        <Mandala c1={C.saffron} c2={C.pink} c3={C.lime} bg="#5a1a40" />
        <AbsoluteFill style={{alignItems: 'center', paddingTop: 150}}>
          <Headline text="3 pillars" size={110} color={C.saffron} />
          <div style={{display: 'flex', gap: 40, marginTop: 30, alignItems: 'flex-end'}}>
            {[0, 1, 2].map(i => <Pop key={i} delay={10 + i * 8} from="up"><div style={{width: 120, height: 220 + i * 0, background: [C.pink, C.teal, C.lime][i], border: `6px solid ${C.ink}`, borderRadius: '14px 14px 0 0', opacity: i === 0 || f < tFirst ? 1 : 0.35,
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: ANTON, fontSize: 80, color: C.ink}}>{i + 1}</div></Pop>)}
          </div>
          <Sequence from={tFirst}>
            <div style={{position: 'absolute', top: 560, left: 0, right: 0, textAlign: 'center'}}>
              <Pop><Chip text="Pillar 1 · Local makers" bg={C.pink} color="#fff" /></Pop>
              <div style={{fontFamily: ANTON, fontSize: 300, color: C.saffron, lineHeight: 1.05, WebkitTextStroke: `8px ${C.ink}`, paintOrder: 'stroke fill', textShadow: `0 14px 0 ${C.ink}`}}>{count}</div>
              <Headline text="food entrepreneurs" size={80} delay={tSeventy - tFirst} />
              <div style={{display: 'grid', gridTemplateColumns: 'repeat(10, 80px)', gap: 8, justifyContent: 'center', marginTop: 30}}>
                {[...Array(70)].map((_, i) => {
                  const on = f > tSeventy - 10 + i * 0.6;
                  return <div key={i} style={{width: 80, height: 80, transform: `scale(${on ? 1 : 0})`, transition: 'none'}}>
                    <svg viewBox="0 0 80 80" width={80} height={80}>
                      <circle cx={40} cy={60} r={30} fill={[C.pink, C.teal, C.saffron, C.lime, C.violet][i % 5]} stroke={INK} strokeWidth={4} />
                      <circle cx={40} cy={30} r={18} fill={skins[i % 4]} stroke={INK} strokeWidth={4} />
                      <path d={i % 3 ? 'M22,26 Q40,4 58,26 Q40,16 22,26' : 'M22,30 Q40,0 58,30 L58,40 Q40,22 22,40 Z'} fill="#1a1410" />
                    </svg>
                  </div>;
                })}
              </div>
            </div>
          </Sequence>
        </AbsoluteFill>
      </Sequence>
      {/* Amma / cook */}
      <Sequence from={tSai} durationInFrames={tMegha - tSai}>
        <Kitchen />
        <AbsoluteFill style={{alignItems: 'center', paddingTop: 300}}>
          <Pop from="left"><Chip text="Bangalore · 40 yrs in the kitchen" bg={C.saffron} size={36} /></Pop>
          <div style={{marginTop: 20, display: 'flex', gap: 12}}>
            {['Dosa batter', 'Chikki', 'Chips'].map((t, i) => <Pop key={t} delay={s(1.2) + i * 7}><Chip text={t} bg={[C.teal, C.lime, C.pink][i]} size={32} color={i === 2 ? '#fff' : C.ink} /></Pop>)}
          </div>
        </AbsoluteFill>
        <Place x={380} y={1560} scale={1.2}>
          <Person skin={SKIN.brown} hair="bun" hairColor="#b9b4b0" outfit="saree" top="#e0204a" accent="#ff8a00" bindi glasses
            armR={-60 + Math.sin(f / 5) * 18} elbowR={-50} armL={20} elbowL={30} eyesClosedSmile={f % 90 < 30} blinkSeed={1} />
        </Place>
        <div style={{position: 'absolute', left: 580, top: 1330}}><Pot stir={f / 5} /></div>
        {/* five women helpers */}
        <Sequence from={tStarted - tSai}>
          <AbsoluteFill style={{alignItems: 'center', paddingTop: 470}}>
            <div style={{display: 'flex', gap: 30, alignItems: 'flex-end', background: 'rgba(255,244,220,0.9)', padding: 20, borderRadius: 20, border: `5px solid ${C.ink}`}}>
              <div style={{textAlign: 'center'}}>
                <div style={{width: 110, height: 110, background: 'rgba(255,255,255,0.7)', border: `6px solid ${C.ink}`, borderRadius: 10}} />
                <div style={{fontFamily: ANTON, fontSize: 50, color: C.ink}}>800 SQ FT</div>
              </div>
              <div style={{fontFamily: ANTON, fontSize: 90, color: C.ink}}>➔</div>
              <div style={{textAlign: 'center'}}>
                <div style={{width: 110 + 110 * sq, height: 110 + 110 * sq, background: C.saffron, border: `6px solid ${C.ink}`, borderRadius: 10, opacity: 0.25 + 0.75 * sq}} />
                <div style={{fontFamily: ANTON, fontSize: 50, color: C.ink}}>3,000+ SQ FT</div>
              </div>
            </div>
          </AbsoluteFill>
        </Sequence>
        <Sequence from={tDream - tSai}>
          <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', background: 'rgba(18,10,38,0.75)'}}>
            <Headline text="1,000 families" size={110} color={C.cream} />
            <div style={{display: 'grid', gridTemplateColumns: 'repeat(12, 70px)', gap: 6, margin: '30px 0'}}>
              {[...Array(96)].map((_, i) => <div key={i} style={{fontSize: 50, transform: `scale(${f - (tDream - tSai) > i * 0.5 + 10 ? 1 : 0})`}}>🏠</div>)}
            </div>
            <Headline text="➔ millions" size={140} color={C.lime} delay={s(1.2)} />
          </AbsoluteFill>
        </Sequence>
      </Sequence>
      {/* bakers */}
      <Sequence from={tMegha}>
        <Bakery />
        <AbsoluteFill style={{alignItems: 'center', paddingTop: 190}}>
          <Headline text="Megha + Jean-Philippe" size={92} color={C.cream} />
        </AbsoluteFill>
        <Place x={330} y={1450} scale={1.05}>
          <Person skin={SKIN.wheat} hair="pony" hairColor="#2a1a12" outfit="apron" top="#ffd34d" accent="#fff4dc" armR={-80 + Math.sin(f / 6) * 6} elbowR={-60} armL={-20} elbowL={-40} blinkSeed={3}
            holdR={<g transform="rotate(130)"><ellipse rx={70} ry={20} fill="#c0c6d4" stroke={INK} strokeWidth={5} /><ellipse cx={-25} cy={-18} rx={22} ry={16} fill="#e0a050" stroke={INK} strokeWidth={4} /><ellipse cx={22} cy={-18} rx={22} ry={16} fill="#e0a050" stroke={INK} strokeWidth={4} /></g>} />
        </Place>
        <Place x={760} y={1450} scale={1.1}>
          <Person skin={SKIN.light} hair="beret" hairColor="#5a3a22" outfit="apron" top="#ffffff" accent={C.teal} mustache armR={140 + Math.sin(f / 4) * 20} elbowR={40} armL={-30} elbowL={-30} blinkSeed={5} />
        </Place>
        <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 330}}>
          <div style={{display: 'flex', gap: 14, flexWrap: 'wrap', justifyContent: 'center', width: 980}}>
            {['🥐 Croissants', '🍞 Ladi pav', '🫓 Kulcha', '✨ Crustless bread'].map((t, i) => (
              <Pop key={t} delay={tBaking - tMegha + i * 12}><Chip text={t} bg={[C.saffron, C.teal, C.lime, C.pink][i]} size={36} color={i === 3 ? '#fff' : C.ink} /></Pop>
            ))}
          </div>
        </AbsoluteFill>
      </Sequence>
      <Wipe at={tSai} color={C.saffron} /><Wipe at={tMegha} color={C.teal} />
      <Sfx at={tFirst - 4} src="whoosh" vol={0.5} /><Sfx at={tSeventy + 20} src="chaching" vol={0.45} />
      <Sfx at={tSai - 6} src="whoosh" vol={0.5} /><Sfx at={tLoved} src="sparkle" vol={0.5} /><Sfx at={tDream} src="chaching" vol={0.45} />
      <Sfx at={tMegha - 6} src="whoosh" vol={0.5} />
      {[0, 1, 2, 3].map(i => <Sfx key={i} at={tBaking + i * 12} src="pop" vol={0.35} len={18} />)}
    </AbsoluteFill>
  );
};

// ---------- SCENE 4: speed + feedback loop ----------
const Node: React.FC<{label: string; emoji: string; color: string}> = ({label, emoji, color}) => (
  <div style={{width: 270, height: 200, borderRadius: 30, background: C.cream, border: `6px solid ${C.ink}`, boxShadow: `10px 10px 0 ${color}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
    <div style={{fontSize: 90}}>{emoji}</div>
    <div style={{fontFamily: ANTON, fontSize: 38, color: C.ink, textAlign: 'center', lineHeight: 1}}>{label}</div>
  </div>
);

const S4: React.FC = () => {
  const f = useCurrentFrame();
  const k: Key = 's4';
  const tThird = s(cue(k, 'Third')), tTalk = s(cue(k, 'talk')), tRoute = s(cue(k, 'route')), tStats = s(cue(k, "Swiggy's"));
  const tRet = s(cue(k, 'retention')), tFreq = s(cue(k, 'order'));
  const ret = interpolate(f, [tRet - 20, tRet + 10], [0, 10], clamp);
  const freq = interpolate(f, [tFreq - 10, tFreq + 20], [1, 1.5], clamp);
  const riderX = interpolate(f, [s(1), tThird - 20], [-700, 1300], clamp);
  return (
    <AbsoluteFill>
      <Sequence durationInFrames={tThird}>
        <City speed={10} />
        <AbsoluteFill style={{alignItems: 'center', paddingTop: 140}}>
          <Chip text="Pillar 2 · Freshness supply chain" bg={C.teal} size={34} />
          <div style={{display: 'flex', alignItems: 'center', gap: 10, marginTop: 40}}>
            <Pop delay={8}><Node label="MAKER" emoji="👩🏽‍🍳" color={C.saffron} /></Pop>
            <div style={{fontFamily: ANTON, fontSize: 60, color: C.cream}}>➔</div>
            <Pop delay={18}><Node label="WAREHOUSE" emoji="🏬" color={C.teal} /></Pop>
          </div>
          <div style={{fontFamily: ANTON, fontSize: 60, color: C.cream, marginTop: 10}}>⬇</div>
          <Pop delay={28}><Node label="YOUR DOOR" emoji="🏠" color={C.pink} /></Pop>
          <div style={{marginTop: 30, display: 'flex', gap: 12}}>
            {['Branding', 'Marketing', '24–36 hr delivery'].map((t, i) => <Pop key={t} delay={s(cue(k, 'branding')) + i * 10}><Chip text={t} bg={[C.saffron, C.lime, C.pink][i]} size={30} color={i === 2 ? '#fff' : C.ink} /></Pop>)}
          </div>
        </AbsoluteFill>
        <div style={{position: 'absolute', left: riderX, top: 1180, transform: 'scale(0.9)'}}>
          <Scooter t={f} rider={<g transform="translate(70,-120)"><svg x={60} y={0} width={400} height={620} viewBox="0 0 400 620" overflow="visible">
            <Person skin={SKIN.brown} hair="helmet" accent="#ff6a00" outfit="jacket" top="#ff8f1f" bottom="#2b2d5c" armR={-75} elbowR={-20} armL={-75} elbowL={-20} blinkSeed={6} />
          </svg></g>} />
        </div>
      </Sequence>
      <Sequence from={tThird} durationInFrames={tStats - tThird}>
        <Lab />
        <AbsoluteFill style={{alignItems: 'center', paddingTop: 150}}>
          <Chip text="Pillar 3 · The feedback loop" bg={C.pink} color="#fff" size={36} />
          <div style={{marginTop: 20}}><Headline text="Not just another private label" size={80} color={C.cream} delay={10} /></div>
        </AbsoluteFill>
        <div style={{position: 'absolute', left: 140, top: 600, width: 800, height: 800}}>
          <div style={{position: 'absolute', inset: 80, borderRadius: '50%', border: `12px dashed ${C.teal}`, transform: `rotate(${f * 1.2}deg)`}} />
          {[['🗣️', 'Talk to thousands', tTalk], ['🔍', 'Spot gaps', s(cue(k, 'spot'))], ['👩🏽‍🍳', 'Back to makers', tRoute], ['🧪', 'Tweak recipes', s(cue(k, 'tweak'))]].map(([e, t, d], i) => {
            const a = (i * 90 - 90) * Math.PI / 180;
            return <div key={i} style={{position: 'absolute', left: 400 + Math.cos(a) * 320 - 150, top: 400 + Math.sin(a) * 320 - 70, width: 300, textAlign: 'center'}}>
              <Pop delay={(d as number) - tThird}><div style={{fontSize: 70}}>{e}</div><Chip text={t as string} bg={[C.saffron, C.lime, C.teal, C.pink][i]} size={28} color={i === 3 ? '#fff' : C.ink} /></Pop>
            </div>;
          })}
        </div>
        <Place x={540} y={1480} scale={0.72}>
          <Person skin={SKIN.wheat} hair="bun" hairColor="#1a1410" outfit="labcoat" top={C.violet} armR={130 + Math.sin(f / 6) * 15} elbowR={20} armL={10} elbowL={20} blinkSeed={7}
            holdR={<g><rect x={-30} y={-20} width={60} height={90} rx={8} fill={C.ink} /><rect x={-24} y={-12} width={48} height={70} fill={C.teal} /></g>} />
        </Place>
        <Sequence from={s(cue(k, 'crustless')) - tThird} durationInFrames={s(3)}>
          <div style={{position: 'absolute', left: 60, top: 1250}}><Pop><Chip text="🍞 Crustless bread" bg={C.cream} size={30} /></Pop></div>
          <div style={{position: 'absolute', right: 60, top: 1250}}><Pop delay={10}><Chip text="🧀 Authentic paneer" bg={C.cream} size={30} /></Pop></div>
        </Sequence>
      </Sequence>
      <Sequence from={tStats}>
        <Mandala c1={C.teal} c2={C.saffron} c3={C.pink} bg="#14324a" />
        <AbsoluteFill style={{alignItems: 'center', paddingTop: 170}}>
          <NewsCard source="Swiggy Capital Markets Day" date="Aug 2026" headline="Noice: 10pp higher retention and 1.5x order frequency vs platform average" highlight="10pp higher retention" tilt={2} />
          <div style={{display: 'flex', gap: 30, marginTop: 70}}>
            <Pop delay={tRet - tStats - 20}><div style={{width: 420, padding: 30, borderRadius: 30, background: C.teal, border: `6px solid ${C.ink}`, boxShadow: `12px 12px 0 ${C.ink}`, textAlign: 'center'}}>
              <div style={{fontFamily: ANTON, fontSize: 150, color: C.ink, lineHeight: 1}}>+{Math.round(ret)}pp</div>
              <div style={{fontFamily: POP, fontWeight: 800, fontSize: 34, color: C.ink}}>RETENTION</div></div></Pop>
            <Pop delay={tFreq - tStats - 10}><div style={{width: 420, padding: 30, borderRadius: 30, background: C.saffron, border: `6px solid ${C.ink}`, boxShadow: `12px 12px 0 ${C.ink}`, textAlign: 'center'}}>
              <div style={{fontFamily: ANTON, fontSize: 150, color: C.ink, lineHeight: 1}}>{freq.toFixed(1)}x</div>
              <div style={{fontFamily: POP, fontWeight: 800, fontSize: 34, color: C.ink}}>ORDERS</div></div></Pop>
          </div>
        </AbsoluteFill>
        <Place x={540} y={1720} scale={0.9}>
          <Person skin={SKIN.deep} hair="curly" hairColor="#151018" outfit="hoodie" top={C.pink} armR={160} elbowR={10} armL={160} elbowL={10} eyesClosedSmile mouth={0.6} blinkSeed={8} />
        </Place>
        <SourceTag text="Analyst note on Swiggy Capital Markets Day, 6 Aug 2026" />
      </Sequence>
      <Wipe at={tThird} color={C.pink} /><Wipe at={tStats} color={C.saffron} />
      <Sfx at={s(1)} src="scooter" vol={0.6} /><Sfx at={8} src="pop" vol={0.35} len={18} /><Sfx at={18} src="pop" vol={0.35} len={18} /><Sfx at={28} src="pop" vol={0.35} len={18} />
      <Sfx at={tThird - 6} src="whoosh" vol={0.5} /><Sfx at={tTalk} src="pop" vol={0.35} len={18} /><Sfx at={tRoute} src="sparkle" vol={0.4} />
      <Sfx at={tStats - 6} src="whoosh" vol={0.5} /><Sfx at={tRet} src="chaching" vol={0.45} /><Sfx at={tFreq + 10} src="chaching" vol={0.45} />
    </AbsoluteFill>
  );
};

// ---------- SCENE 5: risks ----------
const RiskTitle: React.FC<{n: number; title: string; color: string}> = ({n, title, color}) => {
  const f = useCurrentFrame();
  const shake = f < 12 ? Math.sin(f * 3) * (12 - f) : 0;
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: 160, transform: `translateX(${shake}px)`}}>
      <Pop><div style={{fontFamily: POP, fontWeight: 800, fontSize: 40, color: '#fff', background: C.red, padding: '8px 26px', borderRadius: 12, letterSpacing: 6, border: `4px solid ${C.ink}`}}>⚠ RISK {n} OF 3</div></Pop>
      <div style={{marginTop: 24}}><Headline text={title} size={140} color={color} delay={4} /></div>
    </AbsoluteFill>
  );
};

const S5: React.FC = () => {
  const f = useCurrentFrame();
  const k: Key = 's5';
  const t1 = s(cue(k, 'One')), t2 = s(cue(k, 'Two')), t3 = s(cue(k, 'Three'));
  const bars = [0.95, 0.2, 1.0, 0.15, 0.8, 0.25];
  return (
    <AbsoluteFill>
      <Danger />
      <Sequence durationInFrames={t1}>
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
          <Pop><svg width={420} height={380} viewBox="0 0 420 380"><path d="M210,20 L400,360 L20,360 Z" fill={C.saffron} stroke={INK} strokeWidth={14} strokeLinejoin="round" /><text x={210} y={320} textAnchor="middle" fontFamily="Anton" fontSize={240} fill={INK}>!</text></svg></Pop>
          <Headline text="Not risk-free" size={140} color={C.cream} delay={6} />
        </AbsoluteFill>
      </Sequence>
      <Sequence from={t1} durationInFrames={t2 - t1}>
        <RiskTitle n={1} title="Competition" color={C.pink} />
        {[200, 540, 880].map((x, i) => (
          <Place key={i} x={x} y={1500} scale={0.85}>
            <Person skin={[SKIN.light, SKIN.wheat, SKIN.brown][i]} hair={(['slick', 'short', 'bun'] as const)[i]} hairColor="#1a1410" outfit="suit" top={['#2a2a3a', '#3a1f4f', '#1f2f4a'][i]} accent={[C.red, C.saffron, C.teal][i]} bottom="#1b1530"
              brow="angry" armR={-70 + Math.sin((f + i * 10) / 6) * 8} elbowR={-60} armL={15} elbowL={15} beard={i === 1} blinkSeed={9 + i}
              holdR={<g transform="rotate(180) translate(-40,-40)"><rect width={80} height={110} rx={10} fill={[C.lime, C.pink, C.teal][i]} stroke={INK} strokeWidth={5} /><text x={40} y={66} textAnchor="middle" fontFamily="Anton" fontSize={22} fill={INK}>FRESH!</text></g>} />
          </Place>
        ))}
        <div style={{position: 'absolute', top: 620, width: '100%', textAlign: 'center'}}><Pop delay={20}><Chip text="Same freshness claims" bg={C.cream} /></Pop></div>
      </Sequence>
      <Sequence from={t2} durationInFrames={t3 - t2}>
        <RiskTitle n={2} title="Scaling quality" color={C.saffron} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 640, height: 300, overflow: 'hidden'}}>
          <div style={{display: 'flex', gap: 40, transform: `translateX(${-((f - t2) * 6) % 260}px)`}}>
            {[...Array(10)].map((_, i) => <div key={i} style={{transform: `rotate(${i % 3 === 2 ? 12 : 0}deg) scale(${i % 4 === 3 ? 0.8 : 1})`}}><Pack label={i % 3 === 2 ? 'Batch ??' : 'Batch OK'} a={i % 3 === 2 ? '#888' : C.teal} b={C.lime} c={C.pink} w={170} h={230} /></div>)}
          </div>
          <div style={{position: 'absolute', bottom: 0, left: 0, right: 0, height: 30, background: '#444', borderTop: `6px solid ${C.ink}`}} />
        </div>
        <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 380}}>
          <div style={{background: C.cream, borderRadius: 24, padding: '30px 50px', border: `6px solid ${C.ink}`, boxShadow: `12px 12px 0 ${C.ink}`, width: 640}}>
            <div style={{fontFamily: ANTON, fontSize: 52, color: C.ink, marginBottom: 10}}>SOP CHECKLIST</div>
            {['Taste', 'Packaging', 'SOPs', 'Authenticity'].map((c, i) => {
              const on = f - t2 > s(1.2) + i * 14;
              return <div key={c} style={{fontFamily: POP, fontWeight: 700, fontSize: 44, color: C.ink, display: 'flex', gap: 20, alignItems: 'center'}}>
                <span style={{width: 50, height: 50, border: `5px solid ${C.ink}`, borderRadius: 10, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: i === 3 ? C.red : '#0a8f4a', fontSize: 40}}>{on ? (i === 3 ? '?' : '✓') : ''}</span>{c}
              </div>;
            })}
          </div>
        </AbsoluteFill>
      </Sequence>
      <Sequence from={t3}>
        <RiskTitle n={3} title="Wastage" color={C.lime} />
        <AbsoluteFill style={{alignItems: 'center', paddingTop: 560}}>
          <div style={{display: 'flex', gap: 26, alignItems: 'flex-end', height: 420, padding: 30, background: 'rgba(18,10,38,0.85)', borderRadius: 24, border: `6px solid ${C.ink}`}}>
            {bars.map((b, i) => {
              const h = interpolate(f - t3, [s(0.6) + i * 5, s(1.2) + i * 5], [0, b * 340], clamp);
              return <div key={i} style={{width: 100, height: h, background: b > 0.7 ? C.red : C.saffron, borderRadius: 10, border: `4px solid ${C.ink}`}} />;
            })}
          </div>
          <div style={{display: 'flex', gap: 24, marginTop: 30}}><Chip text="Too much = waste 🗑️" bg={C.red} color="#fff" size={32} /><Chip text="Too little = stockout" bg={C.saffron} size={32} /></div>
        </AbsoluteFill>
        <Place x={540} y={1730} scale={0.8}>
          <Person skin={SKIN.wheat} hair="short" outfit="shirt" top={C.teal} armL={150} elbowL={40} armR={150} elbowR={40} brow="angry" mouth={0.4} blinkSeed={12} />
        </Place>
      </Sequence>
      <Flash at={t1} color={C.red} /><Flash at={t2} color={C.red} /><Flash at={t3} color={C.red} />
      <Sfx at={0} src="alarm" vol={0.5} /><Sfx at={t1} src="alarm" vol={0.5} /><Sfx at={t2} src="alarm" vol={0.5} /><Sfx at={t3} src="alarm" vol={0.5} />
      {[0, 1, 2, 3].map(i => <Sfx key={i} at={t2 + s(1.2) + i * 14} src="pop" vol={0.3} len={18} />)}
    </AbsoluteFill>
  );
};

// ---------- SCENE 6: takeaway & outro ----------
const S6: React.FC = () => {
  const f = useCurrentFrame();
  const k: Key = 's6';
  const mouth = useMouth(k);
  const tPlay = s(cue(k, 'Play')), tOS = s(cue(k, 'operating')), tAsk = s(cue(k, 'Would')), tFollow = s(cue(k, 'follow'));
  const apps = ['📊 Demand insights', '🎨 Branding', '🚚 Distribution', '🛵 Last-mile'];
  return (
    <AbsoluteFill>
      <Mandala c1={C.pink} c2={C.lime} c3={C.saffron} bg="#3b1660" />
      <Sequence durationInFrames={tOS}>
        <AbsoluteFill style={{alignItems: 'center', paddingTop: 200}}>
          <Headline text="The biggest lesson?" size={96} color={C.cream} />
          <div style={{marginTop: 20}}><Headline text="Play to your strengths" size={130} color={C.saffron} delay={tPlay} /></div>
        </AbsoluteFill>
        <Place x={540} y={1680} scale={1.6}>
          <HostFig mouth={mouth} armR={f > tPlay ? 175 : 40} elbowR={f > tPlay ? 140 : 10} tilt={f > tPlay ? -5 : 0} />
        </Place>
      </Sequence>
      <Sequence from={tOS} durationInFrames={tAsk - tOS}>
        <AbsoluteFill style={{alignItems: 'center', paddingTop: 150}}>
          <Headline text="Quick commerce =" size={110} color={C.cream} />
          <Headline text="D2C operating system" size={110} color={C.lime} delay={8} />
          <Pop delay={14}><div style={{marginTop: 40, width: 620, height: 980, background: C.ink, borderRadius: 70, border: `14px solid #000`, padding: 40, boxShadow: `0 0 60px ${C.pink}`}}>
            <div style={{fontFamily: POP, fontWeight: 800, fontSize: 34, color: C.cream, textAlign: 'center', marginBottom: 30}}>INSTAMART OS</div>
            <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 26}}>
              {apps.map((a, i) => <Pop key={a} delay={20 + i * 10}><div style={{height: 220, borderRadius: 36, background: [C.teal, C.saffron, C.pink, C.lime][i], border: `6px solid #000`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
                <div style={{fontSize: 80}}>{a.split(' ')[0]}</div><div style={{fontFamily: ANTON, fontSize: 32, color: C.ink}}>{a.split(' ').slice(1).join(' ').toUpperCase()}</div></div></Pop>)}
            </div>
            <div style={{marginTop: 40, display: 'flex', gap: 16, justifyContent: 'center'}}>
              {[C.pink, C.teal, C.saffron, C.lime, C.violet].map((c, i) => <Pop key={i} delay={60 + i * 6} from="down"><div style={{width: 80, height: 80, borderRadius: 20, background: c, border: '5px solid #000'}} /></Pop>)}
            </div>
            <div style={{fontFamily: POP, fontWeight: 700, fontSize: 28, color: C.cream, textAlign: 'center', marginTop: 16}}>+ D2C brands plugging in</div>
          </div></Pop>
        </AbsoluteFill>
      </Sequence>
      <Sequence from={tAsk}>
        <AbsoluteFill style={{alignItems: 'center', paddingTop: 170}}>
          <Headline text="Would you order fresh food from Noice?" size={86} color={C.cream} />
          <div style={{marginTop: 24}}><Pop delay={20}><Chip text="💬 Drop your thoughts below" bg={C.saffron} size={38} /></Pop></div>
        </AbsoluteFill>
        <Place x={540} y={1500} scale={1.25}>
          <HostFig mouth={mouth} armR={150} elbowR={30} holdR={<Magnifier />} tilt={-5} />
        </Place>
        <Sequence from={tFollow - tAsk}>
          <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 380, background: 'rgba(18,10,38,0.55)'}}>
            <Pop><Logo scale={0.9} /></Pop>
            <div style={{marginTop: 20}}><Pop delay={10}><Chip text="Follow for more ➜" bg={C.pink} color="#fff" size={54} /></Pop></div>
          </AbsoluteFill>
        </Sequence>
      </Sequence>
      <Wipe at={tOS} color={C.lime} /><Wipe at={tAsk} color={C.teal} />
      <Sfx at={tPlay} src="stamp" vol={0.45} /><Sfx at={tOS - 6} src="whoosh" vol={0.5} />
      {[0, 1, 2, 3].map(i => <Sfx key={i} at={tOS + 20 + i * 10} src="pop" vol={0.3} len={18} />)}
      <Sfx at={tAsk - 6} src="whoosh" vol={0.5} /><Sfx at={tFollow} src="sparkle" vol={0.5} />
    </AbsoluteFill>
  );
};

const SCENES: Record<Key, React.FC> = {s1: S1, s2: S2, s3: S3, s4: S4, s5: S5, s6: S6};

export const NoiceReel: React.FC<{captions: boolean}> = ({captions}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: C.ink}}>
      {KEYS.map((k) => {
        const Sc = SCENES[k];
        const dur = (k === 's6' ? s(W[k].dur) + s(0.6) : s(W[k].dur));
        return (
          <Sequence key={k} from={START[k]} durationInFrames={dur}>
            <Sc />
            <Audio src={staticFile(`vo/${k}.wav`)} volume={1} />
            {captions && <Captions k={k} />}
          </Sequence>
        );
      })}
      <TruckBand top={0} /><TruckBand bottom={0} />
      <div style={{position: 'absolute', top: 26, left: 0, height: 8, width: `${(f / TOTAL) * 100}%`, background: C.lime}} />
    </AbsoluteFill>
  );
};
