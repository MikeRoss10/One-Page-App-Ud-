import React from 'react';
import {
  AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile,
  useCurrentFrame, useVideoConfig, Easing,
} from 'remotion';
import {loadFont as loadAnton} from '@remotion/google-fonts/Anton';
import {loadFont as loadPoppins} from '@remotion/google-fonts/Poppins';
import {loadFont as loadSerif} from '@remotion/google-fonts/PlayfairDisplay';

const {fontFamily: ANTON} = loadAnton();
const {fontFamily: POP} = loadPoppins('normal', {weights: ['500', '700', '800'], subsets: ['latin']});
const {fontFamily: SERIF} = loadSerif('normal', {weights: ['700', '900'], subsets: ['latin']});

// Truck-art palette
const C = {
  pink: '#ff2d87', saffron: '#ffb000', teal: '#00d1c1', lime: '#b6ff3b',
  ink: '#0b0a1a', cream: '#fff4dc', red: '#ff3b3b', violet: '#8a5cff',
};
const FPS = 30;
const s = (sec: number) => Math.round(sec * FPS);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// ---------- primitives ----------
const useSpring = (delay = 0, damping = 12, mass = 0.6) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: f - delay, fps, config: {damping, mass}});
};

const KenBurns: React.FC<{src: string; from?: number; to?: number; panX?: number; panY?: number; dur: number; grade?: string; dim?: number}> =
({src, from = 1.05, to = 1.2, panX = 0, panY = 0, dur, grade = 'rgba(20,0,40,0.25)', dim = 0}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [0, dur], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
  const sc = from + (to - from) * p;
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: C.ink}}>
      <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover',
        transform: `scale(${sc}) translate(${panX * p}px, ${panY * p}px)`}} />
      <AbsoluteFill style={{background: grade, mixBlendMode: 'multiply'}} />
      <AbsoluteFill style={{background: `rgba(0,0,0,${dim})`}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 45%, rgba(0,0,0,0.75) 100%)'}} />
    </AbsoluteFill>
  );
};

// Painterly "living" motion: subtle parallax breathing + drifting embers
const Embers: React.FC<{color?: string; count?: number}> = ({color = C.saffron, count = 26}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {Array.from({length: count}).map((_, i) => {
        const seed = (i * 9301 + 49297) % 233280 / 233280;
        const x = (seed * 1080 + Math.sin((f + i * 20) / 40) * 30);
        const y = 1920 - ((f * (1.2 + seed * 2) + i * 140) % 2100);
        const sz = 4 + seed * 8;
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: sz, height: sz, borderRadius: '50%',
          background: color, opacity: 0.35 + 0.5 * Math.abs(Math.sin((f + i * 13) / 18)), filter: 'blur(1px)', boxShadow: `0 0 12px ${color}`}} />;
      })}
    </AbsoluteFill>
  );
};

const Grain: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: 0.08, mixBlendMode: 'overlay',
      backgroundImage: `repeating-radial-gradient(circle at ${(f * 37) % 100}% ${(f * 53) % 100}%, #fff 0 1px, transparent 1px 3px)`}} />
  );
};

// Truck-art border band (chevrons + dots)
const TruckBand: React.FC<{top?: number; bottom?: number; h?: number}> = ({top, bottom, h = 34}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top, bottom, height: h,
      backgroundImage: `repeating-linear-gradient(135deg, ${C.pink} 0 18px, ${C.saffron} 18px 36px, ${C.teal} 36px 54px, ${C.lime} 54px 72px)`,
      backgroundPositionX: f * 3, borderTop: `4px solid ${C.ink}`, borderBottom: `4px solid ${C.ink}`, opacity: 0.95}} />
  );
};

const Pop: React.FC<{delay?: number; children: React.ReactNode; style?: React.CSSProperties; from?: 'up' | 'left' | 'right' | 'zoom'}> =
({delay = 0, children, style, from = 'zoom'}) => {
  const p = useSpring(delay);
  const t = from === 'up' ? `translateY(${(1 - p) * 120}px)` : from === 'left' ? `translateX(${(1 - p) * -700}px)` : from === 'right' ? `translateX(${(1 - p) * 700}px)` : `scale(${0.4 + 0.6 * p})`;
  return <div style={{opacity: Math.min(1, p * 1.5), transform: t, ...style}}>{children}</div>;
};

const Headline: React.FC<{text: string; color?: string; size?: number; delay?: number; stroke?: string; style?: React.CSSProperties}> =
({text, color = C.cream, size = 120, delay = 0, stroke = C.ink, style}) => {
  const f = useCurrentFrame();
  const words = text.split(' ');
  return (
    <div style={{fontFamily: ANTON, fontSize: size, lineHeight: 1.0, color, textAlign: 'center', textTransform: 'uppercase',
      WebkitTextStroke: `6px ${stroke}`, paintOrder: 'stroke fill', textShadow: `0 10px 0 ${stroke}, 0 0 40px rgba(0,0,0,0.6)`, ...style}}>
      {words.map((w, i) => {
        const p = spring({frame: f - delay - i * 3, fps: FPS, config: {damping: 10, mass: 0.5}});
        return <span key={i} style={{display: 'inline-block', margin: '0 0.12em', transform: `translateY(${(1 - p) * 80}px) rotate(${(1 - p) * -8}deg)`, opacity: Math.min(1, p * 2)}}>{w}</span>;
      })}
    </div>
  );
};

const Chip: React.FC<{text: string; bg?: string; color?: string; size?: number}> = ({text, bg = C.saffron, color = C.ink, size = 44}) => (
  <div style={{display: 'inline-block', background: bg, color, fontFamily: POP, fontWeight: 800, fontSize: size, padding: '10px 26px',
    borderRadius: 18, border: `5px solid ${C.ink}`, boxShadow: `8px 8px 0 ${C.ink}`, textTransform: 'uppercase'}}>{text}</div>
);

// News card overlay (headline card citing the source)
const NewsCard: React.FC<{source: string; date: string; headline: string; highlight?: string; tilt?: number; delay?: number}> =
({source, date, headline, highlight, tilt = -3, delay = 0}) => {
  const f = useCurrentFrame();
  const p = useSpring(delay, 13, 0.7);
  const hl = interpolate(f - delay, [18, 40], [0, 100], clamp);
  const parts = highlight ? headline.split(highlight) : [headline];
  return (
    <div style={{width: 900, background: '#fbfaf6', borderRadius: 14, padding: '34px 40px', boxShadow: '0 30px 80px rgba(0,0,0,0.6)',
      transform: `translateY(${(1 - p) * 900}px) rotate(${tilt * p}deg)`, border: '1px solid #ddd'}}>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '3px solid #111', paddingBottom: 14, marginBottom: 18}}>
        <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 40, color: '#111'}}>{source}</div>
        <div style={{fontFamily: POP, fontWeight: 500, fontSize: 24, color: '#666'}}>{date}</div>
      </div>
      <div style={{fontFamily: SERIF, fontWeight: 700, fontSize: 52, lineHeight: 1.18, color: '#111'}}>
        {parts[0]}
        {highlight && (
          <span style={{backgroundImage: `linear-gradient(${C.saffron}, ${C.saffron})`, backgroundSize: `${hl}% 70%`, backgroundRepeat: 'no-repeat', backgroundPosition: '0 80%'}}>{highlight}</span>
        )}
        {parts[1]}
      </div>
      <div style={{display: 'flex', gap: 12, marginTop: 22}}>
        {[1, 0.8, 0.9].map((w, i) => <div key={i} style={{height: 12, flex: w, background: '#e2e2e2', borderRadius: 6}} />)}
      </div>
    </div>
  );
};

const Stamp: React.FC<{text: string; delay?: number; color?: string}> = ({text, delay = 0, color = C.red}) => {
  const f = useCurrentFrame();
  const p = spring({frame: f - delay, fps: FPS, config: {damping: 9, mass: 0.4}});
  const sc = interpolate(p, [0, 1], [3, 1]);
  return (
    <div style={{opacity: f < delay ? 0 : 1, transform: `scale(${sc}) rotate(-12deg)`, border: `14px solid ${color}`, color, borderRadius: 24,
      fontFamily: ANTON, fontSize: 150, padding: '6px 40px', background: 'rgba(255,255,255,0.08)', textShadow: `0 0 30px ${color}`}}>{text}</div>
  );
};

const Flash: React.FC<{at: number; color?: string}> = ({at, color = '#fff'}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [at, at + 2, at + 10], [0, 0.85, 0], clamp);
  return <AbsoluteFill style={{background: color, opacity: o, pointerEvents: 'none'}} />;
};

const Sfx: React.FC<{at: number; src: string; vol?: number; len?: number}> = ({at, src, vol = 0.8, len = 60}) => (
  <Sequence from={at} durationInFrames={len}><Audio src={staticFile(`sfx/${src}.mp3`)} volume={vol} /></Sequence>
);

const SourceTag: React.FC<{text: string}> = ({text}) => (
  <div style={{position: 'absolute', left: 40, bottom: 70, fontFamily: POP, fontWeight: 500, fontSize: 24, color: 'rgba(255,255,255,0.75)',
    background: 'rgba(0,0,0,0.45)', padding: '6px 14px', borderRadius: 8}}>Source: {text}</div>
);

// ---------- captions ----------
const Captions: React.FC<{text: string; dur: number; offset?: number}> = ({text, dur, offset = 0}) => {
  const f = useCurrentFrame() - offset;
  const words = text.split(/\s+/);
  const chunks: string[] = [];
  for (let i = 0; i < words.length; i += 4) chunks.push(words.slice(i, i + 4).join(' '));
  const per = dur / chunks.length;
  const idx = Math.min(chunks.length - 1, Math.max(0, Math.floor(f / per)));
  const local = f - idx * per;
  const p = spring({frame: local, fps: FPS, config: {damping: 14, mass: 0.4}});
  if (f < 0 || f > dur) return null;
  return (
    <div style={{position: 'absolute', left: 60, right: 60, bottom: 260, textAlign: 'center'}}>
      <span style={{fontFamily: POP, fontWeight: 800, fontSize: 52, color: '#fff', background: 'rgba(11,10,26,0.78)', padding: '10px 22px',
        borderRadius: 16, lineHeight: 1.5, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', display: 'inline',
        transform: `scale(${0.9 + 0.1 * p})`}}>{chunks[idx]}</span>
    </div>
  );
};

// ---------- scenes ----------
const Logo: React.FC<{size?: number}> = ({size = 1}) => (
  <div style={{display: 'inline-flex', flexDirection: 'column', alignItems: 'center', transform: `scale(${size})`}}>
    <div style={{fontFamily: POP, fontWeight: 800, letterSpacing: 14, fontSize: 40, color: C.teal}}>UNVEIL WITH</div>
    <div style={{fontFamily: ANTON, fontSize: 170, color: C.cream, lineHeight: 1, WebkitTextStroke: `6px ${C.ink}`, paintOrder: 'stroke fill',
      textShadow: `0 0 40px ${C.pink}, 0 12px 0 ${C.pink}`}}>ERESH</div>
  </div>
);

// 0:00–0:12
const SceneHook: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Sequence durationInFrames={s(1.6)}><KenBurns src="chars/packs.png" dur={s(1.6)} from={1.3} to={1.05} /></Sequence>
      <Sequence from={s(1.6)} durationInFrames={s(1.6)}><KenBurns src="chars/party.png" dur={s(1.6)} from={1.25} to={1.05} /></Sequence>
      <Sequence from={s(3.2)} durationInFrames={s(3.3)}>
        <KenBurns src="chars/packs.png" dur={s(3.3)} dim={0.45} />
        <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
          <NewsCard source="Mint" date="Jan 2026" headline="Swiggy scales up Noice to expand private-label play" highlight="Noice" tilt={-4} />
          <div style={{marginTop: 40}}><Pop delay={20}><Chip text="Instamart's own fresh food brand" bg={C.teal} size={38} /></Pop></div>
        </AbsoluteFill>
      </Sequence>
      <Sequence from={s(6.5)} durationInFrames={s(5.5)}>
        <KenBurns src="chars/narrator.png" dur={s(5.5)} from={1.15} to={1.0} panY={-30} />
        <Embers color={C.teal} />
        <AbsoluteFill style={{alignItems: 'center', paddingTop: 170}}>
          <Pop delay={0}><Logo /></Pop>
          <div style={{marginTop: 60}}><Headline text="Swiggy Instamart's" size={96} delay={18} color={C.saffron} /></div>
          <Headline text="Secret Weapon?" size={140} delay={26} color={C.pink} />
        </AbsoluteFill>
      </Sequence>
      {/* hook text pops over montage */}
      <Sequence durationInFrames={s(3.2)}>
        <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
          <Headline text={f < s(1.6) ? 'Truck-art packs' : 'Everywhere.'} size={130} color={C.saffron} delay={f < s(1.6) ? 2 : s(1.6) + 2} />
        </AbsoluteFill>
      </Sequence>
      <Flash at={s(1.6)} /><Flash at={s(3.2)} /><Flash at={s(6.5)} color={C.teal} />
      <Sfx at={0} src="whoosh" /><Sfx at={s(1.6)} src="shutter" /><Sfx at={s(3.2)} src="whoosh" vol={0.6} />
      <Sfx at={s(3.6)} src="pop" vol={0.6} len={20} /><Sfx at={s(6.5)} src="sparkle" />
    </AbsoluteFill>
  );
};

// 0:12–0:26
const SceneSupply: React.FC = () => {
  const f = useCurrentFrame();
  const days = Math.floor(interpolate(f, [s(1), s(6)], [1, 21], clamp));
  const clockAngle = f * 2;
  return (
    <AbsoluteFill>
      <Sequence durationInFrames={s(7)}>
        <KenBurns src="chars/warehouse.png" dur={s(7)} from={1.0} to={1.12} grade="rgba(40,80,60,0.45)" />
        <AbsoluteFill style={{alignItems: 'center', paddingTop: 200}}>
          <Chip text="Traditional brands" bg={C.cream} />
          <div style={{marginTop: 50, width: 300, height: 300, borderRadius: '50%', border: `14px solid ${C.cream}`, position: 'relative', background: 'rgba(0,0,0,0.5)'}}>
            <div style={{position: 'absolute', left: 143, top: 40, width: 14, height: 110, background: C.saffron, transformOrigin: '50% 100%', transform: `rotate(${clockAngle}deg)`, borderRadius: 7}} />
            <div style={{position: 'absolute', left: 143, top: 70, width: 14, height: 80, background: C.cream, transformOrigin: '50% 100%', transform: `rotate(${clockAngle / 12}deg)`, borderRadius: 7}} />
          </div>
          <div style={{marginTop: 40}}><Headline text={`Day ${days}…`} size={150} color={C.cream} /></div>
          <Headline text="Days / Weeks" size={110} color={C.saffron} delay={s(2)} />
          <div style={{marginTop: 30}}><Pop delay={s(3.5)}><Chip text="Optimised for shelf life" bg={C.red} color="#fff" /></Pop></div>
        </AbsoluteFill>
      </Sequence>
      <Sequence from={s(7)} durationInFrames={s(7)}>
        <KenBurns src="chars/packs.png" dur={s(7)} from={1.2} to={1.0} />
        <Embers color={C.lime} />
        <AbsoluteFill style={{alignItems: 'center', paddingTop: 220}}>
          <Headline text="Noice flipped it" size={120} color={C.lime} />
          <div style={{marginTop: 220}}><Stamp text="24–36 HRS" delay={s(1)} color={C.lime} /></div>
          <div style={{marginTop: 120, display: 'flex', flexDirection: 'column', gap: 24, alignItems: 'center'}}>
            <Pop delay={s(2.2)} from="left"><Chip text="Clean ingredients" bg={C.teal} /></Pop>
            <Pop delay={s(2.6)} from="right"><Chip text="Micro-batches" bg={C.saffron} /></Pop>
            <Pop delay={s(3.0)} from="left"><Chip text="Maker → your door" bg={C.pink} color="#fff" /></Pop>
          </div>
        </AbsoluteFill>
      </Sequence>
      <Flash at={s(7)} color={C.lime} />
      <Sfx at={0} src="clock" vol={0.7} len={s(5)} /><Sfx at={s(7)} src="whoosh" vol={0.6} />
      <Sfx at={s(8)} src="stamp" /><Sfx at={s(9.2)} src="pop" vol={0.5} len={20} /><Sfx at={s(9.6)} src="pop" vol={0.5} len={20} /><Sfx at={s(10)} src="pop" vol={0.5} len={20} />
    </AbsoluteFill>
  );
};

// 0:26–0:54
const SceneMakers: React.FC = () => {
  const f = useCurrentFrame();
  const count = Math.floor(interpolate(f, [s(0.5), s(3)], [0, 70], {...clamp, easing: Easing.out(Easing.cubic)}));
  const sq = interpolate(f, [s(9), s(12)], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  return (
    <AbsoluteFill>
      {/* intro count */}
      <Sequence durationInFrames={s(5)}>
        <KenBurns src="chars/cook.png" dur={s(5)} dim={0.55} from={1.2} to={1.1} />
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
          <Chip text="Pillar 1" bg={C.pink} color="#fff" />
          <div style={{fontFamily: ANTON, fontSize: 420, color: C.saffron, lineHeight: 1, WebkitTextStroke: `8px ${C.ink}`, paintOrder: 'stroke fill', textShadow: `0 16px 0 ${C.ink}`}}>{count}</div>
          <Headline text="Local food entrepreneurs" size={96} delay={s(1)} />
          <div style={{marginTop: 30}}><Pop delay={s(2.5)}><Chip text="Not in-house factories" bg={C.cream} /></Pop></div>
        </AbsoluteFill>
      </Sequence>
      {/* cook story */}
      <Sequence from={s(5)} durationInFrames={s(13)}>
        <KenBurns src="chars/cook.png" dur={s(13)} from={1.0} to={1.18} panY={-40} grade="rgba(80,30,0,0.15)" />
        <Embers color={C.saffron} count={18} />
        <AbsoluteFill style={{alignItems: 'center', paddingTop: 150}}>
          <Pop from="left"><Chip text="Bangalore · 40 yrs in the kitchen" bg={C.saffron} size={38} /></Pop>
          <div style={{marginTop: 24, display: 'flex', gap: 14, flexWrap: 'wrap', justifyContent: 'center', width: 900}}>
            {['Dosa batter', 'Chutney podi', 'Chikki', 'Potato chips'].map((t, i) => (
              <Pop key={t} delay={s(1) + i * 6}><Chip text={t} bg={[C.teal, C.lime, C.pink, C.cream][i]} size={32} /></Pop>
            ))}
          </div>
        </AbsoluteFill>
        <Sequence from={s(4)}>
          <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 470}}>
            <div style={{display: 'flex', alignItems: 'flex-end', gap: 50}}>
              <div style={{textAlign: 'center'}}>
                <div style={{width: 150, height: 150, background: 'rgba(255,255,255,0.2)', border: `6px solid ${C.cream}`, borderRadius: 10}} />
                <div style={{fontFamily: ANTON, fontSize: 56, color: C.cream, marginTop: 10}}>800 SQ FT</div>
              </div>
              <div style={{fontFamily: ANTON, fontSize: 90, color: C.saffron}}>➔</div>
              <div style={{textAlign: 'center'}}>
                <div style={{width: 150 + 150 * sq, height: 150 + 150 * sq, background: 'rgba(255,176,0,0.35)', border: `6px solid ${C.saffron}`, borderRadius: 10}} />
                <div style={{fontFamily: ANTON, fontSize: 56, color: C.saffron, marginTop: 10}}>3,000+ SQ FT</div>
              </div>
            </div>
          </AbsoluteFill>
        </Sequence>
        <Sequence from={s(9)}>
          <AbsoluteFill style={{alignItems: 'center', paddingTop: 640}}>
            <Headline text="1,000 families ➔ millions" size={92} color={C.lime} />
          </AbsoluteFill>
        </Sequence>
      </Sequence>
      {/* bakers */}
      <Sequence from={s(18)} durationInFrames={s(10)}>
        <KenBurns src="chars/bakers.png" dur={s(10)} from={1.15} to={1.0} panX={20} />
        <Embers color={C.saffron} count={14} />
        <AbsoluteFill style={{alignItems: 'center', paddingTop: 150}}>
          <Headline text="Megha + Jean-Philippe" size={92} color={C.cream} />
          <div style={{marginTop: 30, display: 'flex', gap: 14, flexWrap: 'wrap', justifyContent: 'center', width: 940}}>
            {['Pure-butter ladi pav', 'Croissants', 'Punjabi kulcha', 'Crustless bread for kids'].map((t, i) => (
              <Pop key={t} delay={s(0.8) + i * 8}><Chip text={t} bg={[C.saffron, C.teal, C.lime, C.pink][i]} size={32} color={i === 3 ? '#fff' : C.ink} /></Pop>
            ))}
          </div>
        </AbsoluteFill>
      </Sequence>
      <Flash at={s(5)} color={C.saffron} /><Flash at={s(18)} />
      <Sfx at={0} src="whoosh" vol={0.6} /><Sfx at={s(3)} src="chaching" vol={0.6} />
      {[0, 1, 2, 3].map(i => <Sfx key={i} at={s(6) + i * 6} src="pop" vol={0.45} len={18} />)}
      <Sfx at={s(9)} src="whoosh" vol={0.4} /><Sfx at={s(14)} src="sparkle" vol={0.7} />
      <Sfx at={s(18)} src="shutter" vol={0.7} />
      {[0, 1, 2, 3].map(i => <Sfx key={'b' + i} at={s(18.8) + i * 8} src="pop" vol={0.45} len={18} />)}
    </AbsoluteFill>
  );
};

// Flow animation node
const Node: React.FC<{label: string; emoji: string; color: string; delay: number}> = ({label, emoji, color, delay}) => (
  <Pop delay={delay}>
    <div style={{width: 300, height: 220, borderRadius: 30, background: 'rgba(11,10,26,0.85)', border: `6px solid ${color}`, display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 40px ${color}`}}>
      <div style={{fontSize: 90}}>{emoji}</div>
      <div style={{fontFamily: ANTON, fontSize: 44, color, textAlign: 'center', lineHeight: 1}}>{label}</div>
    </div>
  </Pop>
);

const Arrow: React.FC<{delay: number}> = ({delay}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [delay, delay + 15], [0, 1], clamp);
  return (
    <div style={{width: 14, height: 120, background: 'rgba(255,255,255,0.15)', borderRadius: 7, position: 'relative', overflow: 'hidden'}}>
      <div style={{position: 'absolute', top: 0, left: 0, width: 14, height: 120 * p, background: C.lime, borderRadius: 7, boxShadow: `0 0 20px ${C.lime}`}} />
    </div>
  );
};

// 0:54–1:18
const ScenePillars: React.FC = () => {
  const f = useCurrentFrame();
  const loopRot = f * 1.5;
  const ret = interpolate(f, [s(17), s(19)], [0, 10], clamp);
  const freq = interpolate(f, [s(18), s(20)], [1, 1.5], clamp);
  return (
    <AbsoluteFill>
      <Sequence durationInFrames={s(8)}>
        <KenBurns src="chars/rider.png" dur={s(8)} from={1.25} to={1.05} dim={0.4} />
        <AbsoluteFill style={{alignItems: 'center', paddingTop: 140}}>
          <Chip text="Pillar 2 · Freshness supply chain" bg={C.teal} size={36} />
          <div style={{marginTop: 40, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16}}>
            <Node label="MAKER" emoji="👩‍🍳" color={C.saffron} delay={s(0.5)} />
            <Arrow delay={s(1.2)} />
            <Node label="INSTAMART WAREHOUSE" emoji="🏬" color={C.teal} delay={s(1.6)} />
            <Arrow delay={s(2.3)} />
            <Node label="CUSTOMER" emoji="🏠" color={C.pink} delay={s(2.7)} />
          </div>
          <div style={{marginTop: 30}}><Pop delay={s(3.5)}><Chip text="24–36 hrs · branding + marketing + delivery" bg={C.lime} size={32} /></Pop></div>
        </AbsoluteFill>
      </Sequence>
      <Sequence from={s(8)} durationInFrames={s(8.5)}>
        <KenBurns src="chars/scientist.png" dur={s(8.5)} from={1.0} to={1.15} panY={-30} />
        <AbsoluteFill style={{alignItems: 'center', paddingTop: 140}}>
          <Chip text="Pillar 3 · The feedback loop" bg={C.pink} color="#fff" size={36} />
          <div style={{marginTop: 20}}><Headline text="Not just another private label" size={84} color={C.cream} delay={10} /></div>
        </AbsoluteFill>
        <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 400}}>
          <div style={{position: 'relative', width: 560, height: 560}}>
            <div style={{position: 'absolute', inset: 0, borderRadius: '50%', border: `10px dashed ${C.teal}`, transform: `rotate(${loopRot}deg)`, boxShadow: `0 0 40px ${C.teal}`}} />
            {[['Talk to thousands', 0], ['Spot gaps', 120], ['Tweak recipes', 240]].map(([t, a], i) => {
              const ang = ((a as number) - 90) * Math.PI / 180;
              return (
                <div key={i} style={{position: 'absolute', left: 280 + Math.cos(ang) * 280 - 150, top: 280 + Math.sin(ang) * 280 - 40, width: 300, textAlign: 'center'}}>
                  <Pop delay={s(1.5) + i * 12}><Chip text={t as string} bg={[C.saffron, C.lime, C.pink][i]} size={30} color={i === 2 ? '#fff' : C.ink} /></Pop>
                </div>
              );
            })}
          </div>
        </AbsoluteFill>
      </Sequence>
      <Sequence from={s(16.5)} durationInFrames={s(7.5)}>
        <KenBurns src="chars/party.png" dur={s(7.5)} dim={0.6} />
        <AbsoluteFill style={{alignItems: 'center', paddingTop: 120}}>
          <NewsCard source="Swiggy Capital Markets Day" date="Aug 2026" headline="Noice buyers: 10pp higher retention, 1.5x order frequency vs platform avg" highlight="10pp higher retention" tilt={2} />
          <div style={{display: 'flex', gap: 30, marginTop: 60}}>
            <Pop delay={s(0.8)}>
              <div style={{width: 420, padding: 30, borderRadius: 30, background: C.teal, border: `6px solid ${C.ink}`, boxShadow: `12px 12px 0 ${C.ink}`, textAlign: 'center'}}>
                <div style={{fontFamily: ANTON, fontSize: 150, color: C.ink, lineHeight: 1}}>+{Math.round(ret)}pp</div>
                <div style={{fontFamily: POP, fontWeight: 800, fontSize: 34, color: C.ink}}>RETENTION</div>
              </div>
            </Pop>
            <Pop delay={s(1.4)}>
              <div style={{width: 420, padding: 30, borderRadius: 30, background: C.saffron, border: `6px solid ${C.ink}`, boxShadow: `12px 12px 0 ${C.ink}`, textAlign: 'center'}}>
                <div style={{fontFamily: ANTON, fontSize: 150, color: C.ink, lineHeight: 1}}>{freq.toFixed(1)}x</div>
                <div style={{fontFamily: POP, fontWeight: 800, fontSize: 34, color: C.ink}}>ORDERS</div>
              </div>
            </Pop>
          </div>
        </AbsoluteFill>
        <SourceTag text="Analyst note on Swiggy Capital Markets Day, 6 Aug 2026" />
      </Sequence>
      <Flash at={s(8)} color={C.pink} /><Flash at={s(16.5)} />
      <Sfx at={0} src="scooter" vol={0.8} />
      <Sfx at={s(0.5)} src="pop" vol={0.5} len={18} /><Sfx at={s(1.6)} src="pop" vol={0.5} len={18} /><Sfx at={s(2.7)} src="pop" vol={0.5} len={18} />
      <Sfx at={s(8)} src="whoosh" vol={0.6} /><Sfx at={s(9.5)} src="sparkle" vol={0.6} />
      <Sfx at={s(16.5)} src="whoosh" vol={0.6} /><Sfx at={s(17.3)} src="chaching" /><Sfx at={s(17.9)} src="chaching" vol={0.7} />
    </AbsoluteFill>
  );
};

// 1:18–1:42
const RiskCard: React.FC<{n: number; title: string; sub: string; color: string}> = ({n, title, sub, color}) => {
  const f = useCurrentFrame();
  const shake = f < 12 ? Math.sin(f * 3) * (12 - f) : 0;
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: 160, transform: `translateX(${shake}px)`}}>
      <Pop><div style={{fontFamily: POP, fontWeight: 800, fontSize: 40, color: '#fff', background: C.red, padding: '8px 26px', borderRadius: 12, letterSpacing: 6}}>⚠ RISK {n} OF 3</div></Pop>
      <div style={{marginTop: 30}}><Headline text={title} size={140} color={color} delay={4} /></div>
      <div style={{marginTop: 20, width: 900, textAlign: 'center'}}><Pop delay={14} from="up">
        <div style={{fontFamily: POP, fontWeight: 700, fontSize: 42, color: C.cream, background: 'rgba(11,10,26,0.75)', padding: '18px 26px', borderRadius: 20}}>{sub}</div>
      </Pop></div>
    </AbsoluteFill>
  );
};

const SceneRisks: React.FC = () => {
  const f = useCurrentFrame();
  const L = s(8);
  const checks = ['Taste', 'Packaging', 'SOPs', 'Authenticity'];
  const bars = [0.9, 0.4, 1.0, 0.2, 0.75, 0.3];
  return (
    <AbsoluteFill>
      <Sequence durationInFrames={L}>
        <KenBurns src="chars/rivals.png" dur={L} from={1.0} to={1.15} />
        <RiskCard n={1} title="Competition" sub="Legacy + new ‘better-for-you’ brands rushing in with the same freshness claims" color={C.pink} />
      </Sequence>
      <Sequence from={L} durationInFrames={L}>
        <KenBurns src="chars/bakers.png" dur={L} dim={0.55} grade="rgba(60,0,0,0.4)" />
        <RiskCard n={2} title="Scaling quality" sub="Dozens of small partners — one standard of taste" color={C.saffron} />
        <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 420}}>
          <div style={{background: C.cream, borderRadius: 24, padding: '30px 50px', border: `6px solid ${C.ink}`, boxShadow: `12px 12px 0 ${C.ink}`, width: 640}}>
            <div style={{fontFamily: ANTON, fontSize: 52, color: C.ink, marginBottom: 10}}>FACTORY SOP CHECKLIST</div>
            {checks.map((c, i) => {
              const on = f - L > s(1.5) + i * 14;
              return <div key={c} style={{fontFamily: POP, fontWeight: 700, fontSize: 44, color: C.ink, display: 'flex', gap: 20, alignItems: 'center'}}>
                <span style={{width: 50, height: 50, border: `5px solid ${C.ink}`, borderRadius: 10, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: i === 3 ? C.red : '#0a8f4a', fontSize: 40}}>{on ? (i === 3 ? '?' : '✓') : ''}</span>{c}
              </div>;
            })}
          </div>
        </AbsoluteFill>
      </Sequence>
      <Sequence from={L * 2} durationInFrames={L}>
        <KenBurns src="chars/warehouse.png" dur={L} dim={0.5} grade="rgba(60,0,0,0.5)" />
        <RiskCard n={3} title="Wastage" sub="Short shelf life: one bad forecast = stockouts or heavy waste" color={C.lime} />
        <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 420}}>
          <div style={{display: 'flex', gap: 26, alignItems: 'flex-end', height: 380, padding: 30, background: 'rgba(11,10,26,0.8)', borderRadius: 24, border: `4px solid ${C.cream}`}}>
            {bars.map((b, i) => {
              const h = interpolate(f - L * 2, [s(1) + i * 6, s(1.6) + i * 6], [0, b * 300], clamp);
              const col = b > 0.7 ? C.red : b < 0.35 ? C.saffron : C.teal;
              return <div key={i} style={{width: 90, height: h, background: col, borderRadius: 10}} />;
            })}
          </div>
          <div style={{display: 'flex', gap: 30, marginTop: 20}}>
            <Chip text="Overstock = waste" bg={C.red} color="#fff" size={30} /><Chip text="Understock = stockout" bg={C.saffron} size={30} />
          </div>
        </AbsoluteFill>
      </Sequence>
      <Flash at={0} color={C.red} /><Flash at={L} color={C.red} /><Flash at={L * 2} color={C.red} />
      <Sfx at={0} src="alarm" /><Sfx at={L} src="alarm" /><Sfx at={L * 2} src="alarm" />
      {checks.map((_, i) => <Sfx key={i} at={L + s(1.5) + i * 14} src="pop" vol={0.45} len={18} />)}
      <Sfx at={L * 2 + s(1)} src="clock" vol={0.4} len={s(2)} />
    </AbsoluteFill>
  );
};

// 1:42–2:00
const SceneOutro: React.FC = () => {
  return (
    <AbsoluteFill>
      <Sequence durationInFrames={s(5)}>
        <KenBurns src="chars/rider.png" dur={s(5)} from={1.0} to={1.2} />
        <AbsoluteFill style={{alignItems: 'center', paddingTop: 200}}>
          <Headline text="Play to your strengths" size={120} color={C.saffron} />
        </AbsoluteFill>
      </Sequence>
      <Sequence from={s(5)} durationInFrames={s(7)}>
        <KenBurns src="chars/packs.png" dur={s(7)} from={1.15} to={1.0} dim={0.35} />
        <Embers color={C.pink} />
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
          <Headline text="Quick commerce" size={130} color={C.cream} />
          <div style={{fontFamily: ANTON, fontSize: 160, color: C.lime, lineHeight: 1}}>=</div>
          <Headline text="D2C operating system" size={130} color={C.pink} delay={10} />
          <div style={{marginTop: 40, display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'center', width: 900}}>
            {['Demand insights', 'Branding', 'Distribution', 'Last-mile'].map((t, i) => (
              <Pop key={t} delay={s(1.2) + i * 8}><Chip text={t} bg={[C.teal, C.saffron, C.lime, C.cream][i]} size={32} /></Pop>
            ))}
          </div>
        </AbsoluteFill>
      </Sequence>
      <Sequence from={s(12)} durationInFrames={s(6)}>
        <KenBurns src="chars/narrator.png" dur={s(6)} from={1.0} to={1.12} />
        <Embers color={C.teal} />
        <AbsoluteFill style={{alignItems: 'center', paddingTop: 150}}>
          <Headline text="Would you order fresh food from Noice?" size={78} color={C.cream} />
          <div style={{marginTop: 20}}><Pop delay={s(1)}><Chip text="💬 Drop your thoughts below" bg={C.saffron} size={36} /></Pop></div>
        </AbsoluteFill>
        <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 380}}>
          <Pop delay={s(2)}><Logo size={0.8} /></Pop>
          <Pop delay={s(2.6)}><Chip text="Follow for more ➜" bg={C.pink} color="#fff" size={50} /></Pop>
        </AbsoluteFill>
      </Sequence>
      <Flash at={s(5)} /><Flash at={s(12)} color={C.teal} />
      <Sfx at={0} src="scooter" vol={0.7} /><Sfx at={s(5)} src="whoosh" vol={0.6} /><Sfx at={s(5.6)} src="stamp" vol={0.6} />
      {[0, 1, 2, 3].map(i => <Sfx key={i} at={s(6.2) + i * 8} src="pop" vol={0.45} len={18} />)}
      <Sfx at={s(12)} src="sparkle" /><Sfx at={s(14)} src="chaching" vol={0.6} />
    </AbsoluteFill>
  );
};

// ---------- script ----------
const SCRIPT = [
  {from: 0, dur: 12, text: "Welcome back to Unveil with Eresh! You’ve probably seen these bold, truck-art food packs blowing up on social media and sitting inside Swiggy Instamart baskets. It’s called Noice—and it’s actually Instamart’s own brand, built to make clean, fresh food accessible via quick commerce."},
  {from: 12, dur: 14, text: "Here’s the problem Noice is solving: traditional brands selling cookies, namkeens, or juices spend days or weeks stuck in long supply chains—forcing them to optimize for shelf life instead of freshness. Noice flipped that: clean ingredients, micro-batches without heavy additives, delivered from maker to your door in 24 to 36 hours."},
  {from: 26, dur: 28, text: "How do they pull it off? Three pillars. First: local manufacturing partners. Instead of building factories, Noice partners with 70 food entrepreneurs across India. Take Sai Nirmala in Bangalore—40 years of kitchen experience making authentic dosa batter, chikki, and chips. She started in an 800 sq ft space with five women; Noice loved her recipes, helped her scale to 3,000+ sq ft, and now picks up fresh batches every single day. Her dream of serving 1,000 families just scaled to millions. Or Megha and her French partner Jean-Philippe, baking pure-butter ladi pav, croissants, Punjabi kulcha, and a one-of-a-kind crustless bread for kids."},
  {from: 54, dur: 24, text: "Second: an integrated freshness supply chain, where Instamart handles all branding, marketing, and 24-to-36-hour delivery. Third—and this is why Noice isn’t just another private label—the direct feedback loop. They talk to thousands of consumers first to spot gaps like crustless bread or authentic paneer, then route live customer feedback straight back to makers to tweak recipes. That nostalgia-driven authenticity works: Swiggy’s Capital Markets Day 2026 report shows Noice buyers have 10 percentage points higher retention and order 1.5 times more frequently than Instamart’s average."},
  {from: 78, dur: 24, text: "But it’s not risk-free. One: legacy and new 'better-for-you' brands are rushing in with similar freshness claims, making differentiation tough. Two: scaling taste, packaging, and SOPs across dozens of small partners without losing authenticity is hard. Three: short shelf lives mean any slip in demand forecasting or inventory placement causes either stockouts or heavy wastage."},
  {from: 102, dur: 18, text: "The biggest lesson? Play to your strengths. Instamart didn’t try to become a food manufacturer—it used its speed and distribution to turn quick commerce into a full operating system for D2C brands, from demand insights to last-mile delivery. Would you order fresh food from Noice? Drop your thoughts below, and follow Unveil with Eresh for the next breakdown!"},
];

export const NoiceReel: React.FC<{captions: boolean}> = ({captions}) => {
  const f = useCurrentFrame();
  const progress = f / 3600;
  return (
    <AbsoluteFill style={{background: C.ink}}>
      <Sequence durationInFrames={s(12)}><SceneHook /></Sequence>
      <Sequence from={s(12)} durationInFrames={s(14)}><SceneSupply /></Sequence>
      <Sequence from={s(26)} durationInFrames={s(28)}><SceneMakers /></Sequence>
      <Sequence from={s(54)} durationInFrames={s(24)}><ScenePillars /></Sequence>
      <Sequence from={s(78)} durationInFrames={s(24)}><SceneRisks /></Sequence>
      <Sequence from={s(102)} durationInFrames={s(18)}><SceneOutro /></Sequence>
      <Grain />
      <TruckBand top={0} h={26} />
      <TruckBand bottom={0} h={26} />
      {/* progress bar */}
      <div style={{position: 'absolute', top: 26, left: 0, height: 8, width: `${progress * 100}%`, background: C.lime}} />
      {captions && SCRIPT.map((c, i) => (
        <Sequence key={i} from={s(c.from)} durationInFrames={s(c.dur)}><Captions text={c.text} dur={s(c.dur)} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
