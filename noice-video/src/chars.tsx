// Flat vector motion-graphic characters (Indian-native palette & outfits)
import React from 'react';
import {useCurrentFrame} from 'remotion';

export const SKIN = {deep: '#7a4a2e', brown: '#9a5f3c', wheat: '#c98b5e', light: '#e0aa7e'};
export const INK = '#1b1530';

type Hair = 'short' | 'bun' | 'pony' | 'beret' | 'helmet' | 'curly' | 'slick' | 'bald';
type Outfit = 'kurta' | 'saree' | 'shirt' | 'suit' | 'labcoat' | 'apron' | 'jacket' | 'hoodie';

export type PersonProps = {
  skin?: string; hair?: Hair; hairColor?: string; outfit?: Outfit; top?: string; bottom?: string; accent?: string;
  armL?: number; armR?: number; elbowL?: number; elbowR?: number; mouth?: number; bindi?: boolean; mustache?: boolean;
  beard?: boolean; glasses?: boolean; blinkSeed?: number; headTilt?: number; holdR?: React.ReactNode; holdL?: React.ReactNode;
  eyesClosedSmile?: boolean; brow?: 'neutral' | 'angry' | 'happy'; headphones?: boolean;
};

const Arm: React.FC<{x: number; side: 1 | -1; angle: number; elbow: number; sleeve: string; skin: string; hold?: React.ReactNode}> =
({x, side, angle, elbow, sleeve, skin, hold}) => (
  <g transform={`translate(${x},245) rotate(${angle * side})`}>
    <rect x={-17} y={-6} width={34} height={98} rx={17} fill={sleeve} stroke={INK} strokeWidth={5} />
    <g transform={`translate(0,88) rotate(${elbow * side})`}>
      <rect x={-14} y={-4} width={28} height={84} rx={14} fill={skin} stroke={INK} strokeWidth={5} />
      <circle cx={0} cy={86} r={18} fill={skin} stroke={INK} strokeWidth={5} />
      {hold && <g transform="translate(0,92)">{hold}</g>}
    </g>
  </g>
);

export const Person: React.FC<PersonProps> = (p) => {
  const f = useCurrentFrame();
  const {
    skin = SKIN.wheat, hair = 'short', hairColor = '#1a1410', outfit = 'shirt', top = '#2fb6a8', bottom = '#2b2d5c', accent = '#ffb000',
    armL = 12, armR = 12, elbowL = 10, elbowR = 10, mouth = 0, bindi, mustache, beard, glasses, blinkSeed = 0, headTilt = 0,
    holdR, holdL, eyesClosedSmile, brow = 'neutral', headphones,
  } = p;
  const blinkPhase = (f + blinkSeed * 37) % 110;
  const blink = blinkPhase < 4;
  const breathe = Math.sin((f + blinkSeed * 20) / 14) * 3;
  const sleeve = outfit === 'labcoat' ? '#f4f4f8' : outfit === 'suit' ? top : outfit === 'saree' ? skin : top;
  const mo = Math.max(0, Math.min(1, mouth));
  return (
    <g>
      {/* legs */}
      {outfit === 'saree' ? (
        <path d="M120,390 L280,390 L300,600 L100,600 Z" fill={top} stroke={INK} strokeWidth={5} />
      ) : (
        <g>
          <rect x={140} y={380} width={52} height={210} rx={20} fill={bottom} stroke={INK} strokeWidth={5} />
          <rect x={208} y={380} width={52} height={210} rx={20} fill={bottom} stroke={INK} strokeWidth={5} />
          <ellipse cx={160} cy={598} rx={38} ry={16} fill={INK} />
          <ellipse cx={240} cy={598} rx={38} ry={16} fill={INK} />
        </g>
      )}
      <g transform={`translate(0,${breathe})`}>
        {/* arms behind */}
        <Arm x={128} side={1} angle={armL} elbow={elbowL} sleeve={sleeve} skin={skin} hold={holdL} />
        {/* torso */}
        {outfit === 'kurta' && <path d="M120,220 Q200,200 280,220 L300,440 L100,440 Z" fill={top} stroke={INK} strokeWidth={5} />}
        {outfit === 'kurta' && <path d="M200,222 L200,300" stroke={accent} strokeWidth={8} />}
        {outfit === 'saree' && <g>
          <path d="M122,222 Q200,205 278,222 L290,400 L110,400 Z" fill={accent} stroke={INK} strokeWidth={5} />
          <path d="M270,215 Q190,300 120,400 L160,400 Q220,310 290,250 Z" fill={top} stroke={INK} strokeWidth={5} />
          <path d="M120,400 L290,400" stroke="#ffd34d" strokeWidth={12} />
        </g>}
        {(outfit === 'shirt' || outfit === 'hoodie' || outfit === 'jacket') && <path d="M120,220 Q200,202 280,220 L290,400 L110,400 Z" fill={top} stroke={INK} strokeWidth={5} />}
        {outfit === 'jacket' && <g><path d="M120,220 L175,225 L190,400 L110,400 Z" fill={accent} stroke={INK} strokeWidth={5} /><path d="M280,220 L225,225 L210,400 L290,400 Z" fill={accent} stroke={INK} strokeWidth={5} /></g>}
        {outfit === 'hoodie' && <path d="M160,215 Q200,260 240,215" fill="none" stroke={INK} strokeWidth={5} />}
        {outfit === 'suit' && <g>
          <path d="M120,220 Q200,202 280,220 L290,400 L110,400 Z" fill={top} stroke={INK} strokeWidth={5} />
          <path d="M180,215 L200,300 L220,215 Z" fill="#fff" stroke={INK} strokeWidth={4} />
          <path d="M195,230 L205,230 L210,300 L200,315 L190,300 Z" fill={accent} />
        </g>}
        {outfit === 'labcoat' && <g>
          <path d="M120,220 Q200,202 280,220 L290,410 L110,410 Z" fill="#f4f4f8" stroke={INK} strokeWidth={5} />
          <path d="M175,218 L200,290 L225,218" fill={top} stroke={INK} strokeWidth={4} />
          <path d="M200,290 L200,410" stroke={INK} strokeWidth={4} />
          <rect x={225} y={300} width={40} height={30} rx={4} fill="none" stroke={INK} strokeWidth={4} />
        </g>}
        {outfit === 'apron' && <g>
          <path d="M120,220 Q200,202 280,220 L290,400 L110,400 Z" fill={top} stroke={INK} strokeWidth={5} />
          <path d="M150,250 L250,250 L262,420 L138,420 Z" fill={accent} stroke={INK} strokeWidth={5} />
          <rect x={175} y={300} width={50} height={36} rx={6} fill="none" stroke={INK} strokeWidth={4} />
        </g>}
        {/* neck */}
        <rect x={182} y={190} width={36} height={36} fill={skin} stroke={INK} strokeWidth={5} />
        {/* head */}
        <g transform={`rotate(${headTilt},200,150)`}>
          {hair === 'pony' ? <path d="M132,130 Q130,250 170,260 L230,260 Q270,250 268,130 Z" fill={hairColor} stroke={INK} strokeWidth={5} /> : null}
          {hair === 'bun' && <circle cx={200} cy={70} r={34} fill={hairColor} stroke={INK} strokeWidth={5} />}
          <ellipse cx={200} cy={145} rx={66} ry={74} fill={skin} stroke={INK} strokeWidth={5} />
          {/* ears */}
          <circle cx={134} cy={152} r={13} fill={skin} stroke={INK} strokeWidth={5} />
          <circle cx={266} cy={152} r={13} fill={skin} stroke={INK} strokeWidth={5} />
          {/* hair */}
          {hair === 'short' && <path d="M134,140 Q130,68 200,66 Q272,68 266,140 Q250,100 200,100 Q150,100 134,140 Z" fill={hairColor} stroke={INK} strokeWidth={5} />}
          {hair === 'slick' && <path d="M134,135 Q140,62 210,68 Q270,78 266,130 Q240,92 180,98 Q150,104 134,135 Z" fill={hairColor} stroke={INK} strokeWidth={5} />}
          {hair === 'curly' && <g fill={hairColor} stroke={INK} strokeWidth={5}>{[150, 180, 210, 240, 165, 225, 200].map((x, i) => <circle key={i} cx={x} cy={i > 4 ? 72 : 88 + (i % 2) * 6} r={26} />)}</g>}
          {(hair === 'bun' || hair === 'pony') && <path d="M134,140 Q134,74 200,74 Q266,74 266,140 Q246,104 200,102 Q154,104 134,140 Z" fill={hairColor} stroke={INK} strokeWidth={5} />}
          {hair === 'beret' && <g><path d="M134,130 Q130,88 200,86 Q270,88 266,130 Q240,108 200,108 Q160,108 134,130Z" fill={hairColor} stroke={INK} strokeWidth={5} /><ellipse cx={205} cy={84} rx={78} ry={26} fill={accent} stroke={INK} strokeWidth={5} /><circle cx={205} cy={58} r={7} fill={INK} /></g>}
          {hair === 'helmet' && <g><path d="M126,150 Q122,60 200,58 Q278,60 274,150 Z" fill={accent} stroke={INK} strokeWidth={5} /><rect x={140} y={118} width={120} height={22} rx={8} fill="#9fe9ff" stroke={INK} strokeWidth={4} /></g>}
          {/* brows */}
          {brow !== 'neutral' || true ? <g stroke={INK} strokeWidth={6} strokeLinecap="round">
            <line x1={160} y1={brow === 'angry' ? 118 : 122} x2={188} y2={brow === 'angry' ? 128 : 120} />
            <line x1={212} y1={brow === 'angry' ? 128 : 120} x2={240} y2={brow === 'angry' ? 118 : 122} />
          </g> : null}
          {/* eyes */}
          {eyesClosedSmile ? <g fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round"><path d="M164,146 Q174,136 184,146" /><path d="M216,146 Q226,136 236,146" /></g>
            : blink ? <g stroke={INK} strokeWidth={6} strokeLinecap="round"><line x1={164} y1={146} x2={184} y2={146} /><line x1={216} y1={146} x2={236} y2={146} /></g>
            : <g fill={INK}><ellipse cx={174} cy={146} rx={8} ry={11} /><ellipse cx={226} cy={146} rx={8} ry={11} /><circle cx={177} cy={142} r={3} fill="#fff" /><circle cx={229} cy={142} r={3} fill="#fff" /></g>}
          {glasses && <g fill="none" stroke={INK} strokeWidth={5}><circle cx={174} cy={146} r={20} /><circle cx={226} cy={146} r={20} /><line x1={194} y1={146} x2={206} y2={146} /></g>}
          {bindi && <circle cx={200} cy={120} r={6} fill="#e0204a" />}
          {/* nose */}
          <path d="M200,152 Q194,170 204,172" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
          {/* cheeks */}
          <circle cx={160} cy={176} r={10} fill="#ff7b8a" opacity={0.35} />
          <circle cx={240} cy={176} r={10} fill="#ff7b8a" opacity={0.35} />
          {mustache && <path d="M174,186 Q200,174 226,186 Q214,194 200,188 Q186,194 174,186 Z" fill={hairColor} stroke={INK} strokeWidth={3} />}
          {beard && <path d="M140,170 Q150,232 200,236 Q250,232 260,170 Q246,206 200,208 Q154,206 140,170 Z" fill={hairColor} stroke={INK} strokeWidth={4} />}
          {/* mouth */}
          {mo > 0.05
            ? <ellipse cx={200} cy={196} rx={14 + mo * 4} ry={3 + mo * 13} fill="#5a1626" stroke={INK} strokeWidth={4} />
            : <path d={brow === 'angry' ? 'M182,200 Q200,190 218,200' : 'M180,192 Q200,210 220,192'} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />}
          {headphones && <g><path d="M128,150 Q126,50 200,50 Q274,50 272,150" fill="none" stroke={INK} strokeWidth={10} /><rect x={112} y={130} width={30} height={54} rx={12} fill={accent} stroke={INK} strokeWidth={5} /><rect x={258} y={130} width={30} height={54} rx={12} fill={accent} stroke={INK} strokeWidth={5} /></g>}
        </g>
        {/* front arm */}
        <Arm x={272} side={-1} angle={armR} elbow={elbowR} sleeve={sleeve} skin={skin} hold={holdR} />
      </g>
    </g>
  );
};

// Wrapper to place a person anywhere in px
export const Place: React.FC<{x: number; y: number; scale?: number; flip?: boolean; children: React.ReactNode; rot?: number}> =
({x, y, scale = 1, flip, children, rot = 0}) => (
  <svg style={{position: 'absolute', left: x - 200 * scale, top: y - 600 * scale, overflow: 'visible'}} width={400 * scale} height={620 * scale} viewBox="0 0 400 620">
    <g transform={`${flip ? 'translate(400,0) scale(-1,1)' : ''} rotate(${rot},200,600)`}>{children}</g>
  </svg>
);

// ---------- props ----------
export const truckPattern = (id: string, a: string, b: string, c: string) => (
  <pattern id={id} width={40} height={40} patternUnits="userSpaceOnUse">
    <rect width={40} height={40} fill={a} />
    <path d="M0,20 L20,0 L40,20 L20,40 Z" fill={b} />
    <circle cx={20} cy={20} r={6} fill={c} />
    <circle cx={0} cy={0} r={4} fill={c} /><circle cx={40} cy={40} r={4} fill={c} />
  </pattern>
);

export const Pack: React.FC<{label: string; a: string; b: string; c: string; w?: number; h?: number; kind?: 'bag' | 'tub' | 'box' | 'bottle'}> =
({label, a, b, c, w = 220, h = 300, kind = 'bag'}) => {
  const id = `p${label.replace(/\W/g, '')}${a.slice(1)}`;
  return (
    <svg width={w} height={h} viewBox="0 0 220 300" style={{overflow: 'visible'}}>
      <defs>{truckPattern(id, a, b, c)}</defs>
      {kind === 'bag' && <path d="M20,20 L200,20 L210,280 Q110,300 10,280 Z" fill={`url(#${id})`} stroke={INK} strokeWidth={6} />}
      {kind === 'bag' && <path d="M20,20 L200,20 L200,44 L20,44 Z" fill={c} stroke={INK} strokeWidth={6} />}
      {kind === 'tub' && <g><path d="M20,80 L200,80 L185,285 L35,285 Z" fill={`url(#${id})`} stroke={INK} strokeWidth={6} /><rect x={10} y={56} width={200} height={32} rx={10} fill={c} stroke={INK} strokeWidth={6} /></g>}
      {kind === 'box' && <rect x={15} y={40} width={190} height={245} rx={10} fill={`url(#${id})`} stroke={INK} strokeWidth={6} />}
      {kind === 'bottle' && <g><rect x={80} y={10} width={60} height={40} rx={8} fill={c} stroke={INK} strokeWidth={6} /><path d="M70,50 L150,50 L175,100 L175,285 L45,285 L45,100 Z" fill={`url(#${id})`} stroke={INK} strokeWidth={6} /></g>}
      <rect x={30} y={150} width={160} height={70} rx={14} fill="#fff8e7" stroke={INK} strokeWidth={5} />
      <text x={110} y={186} textAnchor="middle" fontFamily="Anton" fontSize={label.length > 9 ? 22 : 28} fill={INK}>{label.toUpperCase()}</text>
      <text x={110} y={210} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={14} fill="#e0204a">FRESH • SMALL BATCH</text>
    </svg>
  );
};

export const Pot: React.FC<{stir: number}> = ({stir}) => (
  <svg width={360} height={260} viewBox="0 0 360 260" style={{overflow: 'visible'}}>
    {[0, 1, 2].map(i => <path key={i} d={`M${120 + i * 50},40 q-15,-30 0,-60 q15,-30 0,-60`} fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={0.35 + 0.3 * Math.sin(stir + i)} transform={`translate(0,${-((stir * 10 + i * 20) % 30)})`} />)}
    <ellipse cx={180} cy={70} rx={160} ry={34} fill="#fffbe9" stroke={INK} strokeWidth={6} />
    <path d="M20,70 L40,230 Q180,270 320,230 L340,70 Q180,110 20,70 Z" fill="#b9c2cf" stroke={INK} strokeWidth={6} />
    <path d="M40,120 Q180,150 320,120" fill="none" stroke="#8d96a8" strokeWidth={10} />
    <g transform={`translate(${180 + Math.cos(stir) * 70},${70 + Math.sin(stir) * 12}) rotate(${-20 + Math.cos(stir) * 15})`}>
      <rect x={-8} y={-160} width={16} height={170} rx={8} fill="#8a5a2b" stroke={INK} strokeWidth={5} />
    </g>
  </svg>
);

export const Scooter: React.FC<{t: number; rider?: React.ReactNode}> = ({t, rider}) => (
  <svg width={620} height={520} viewBox="0 0 620 520" style={{overflow: 'visible'}}>
    {[0, 1, 2, 3].map(i => <line key={i} x1={-40 - i * 50} y1={300 + i * 40} x2={-200 - i * 60} y2={300 + i * 40} stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={0.5} />)}
    {rider}
    <path d="M120,380 Q130,290 240,290 L400,290 L470,200 L500,210 L450,320 Q470,380 520,390 L120,390 Z" fill="#ff6a00" stroke={INK} strokeWidth={6} />
    <rect x={60} y={190} width={140} height={120} rx={14} fill="#ff8f1f" stroke={INK} strokeWidth={6} />
    <text x={130} y={262} textAnchor="middle" fontFamily="Anton" fontSize={36} fill={INK}>FRESH</text>
    {[150, 500].map((cx, i) => <g key={i} transform={`translate(${cx},420) rotate(${t * 20})`}>
      <circle r={62} fill={INK} /><circle r={30} fill="#d9d9e3" />
      <line x1={-30} y1={0} x2={30} y2={0} stroke={INK} strokeWidth={6} /><line x1={0} y1={-30} x2={0} y2={30} stroke={INK} strokeWidth={6} />
    </g>)}
    <circle cx={485} cy={230} r={16} fill="#fff7a8" stroke={INK} strokeWidth={5} />
  </svg>
);
