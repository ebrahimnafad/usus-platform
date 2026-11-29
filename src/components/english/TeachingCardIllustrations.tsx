import React from "react";

interface IllustrationProps {
  cardId: string;
  className?: string;
}

const VIEWBOX = "0 0 210 240";

function FlatApple({
  cx,
  cy,
  scale = 1,
}: {
  cx: number;
  cy: number;
  scale?: number;
}) {
  return (
    <g transform={`translate(${cx}, ${cy}) scale(${scale})`}>
      <ellipse cx="0" cy="48" rx="34" ry="7" fill="#E8DFC8" opacity="0.7" />
      <path
        d="M-3 -32 C-4 -46, 6 -52, 10 -50 C6 -42, 4 -36, 3 -30 Z"
        fill="#7C4D2B"
      />
      <path
        d="M3 -36 C16 -52, 34 -48, 30 -32 C22 -24, 10 -28, 3 -36 Z"
        fill="#34A853"
      />
      <path
        d="M0 -28 C-26 -34, -46 -12, -40 16 C-35 38, -16 46, -4 40 C0 38, 2 38, 6 40 C18 46, 36 38, 40 16 C46 -12, 26 -34, 0 -28 Z"
        fill="#EF4444"
      />
      <path
        d="M-22 -14 C-26 -2, -24 12, -18 20"
        stroke="#FCA5A5"
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
        opacity="0.7"
      />
    </g>
  );
}

function FlatWaterCup({
  cx,
  cy,
  scale = 1,
}: {
  cx: number;
  cy: number;
  scale?: number;
}) {
  return (
    <g transform={`translate(${cx}, ${cy}) scale(${scale})`}>
      <ellipse cx="0" cy="50" rx="36" ry="7" fill="#DBEAFE" />
      <path
        d="M-30 -28 L30 -28 L22 44 C21 48, -21 48, -22 44 Z"
        fill="#E0F2FE"
        stroke="#7DD3FC"
        strokeWidth="3"
      />
      <path
        d="M-26 -6 C-12 -12, 12 0, 26 -6 L21 42 C20 45, -20 45, -21 42 Z"
        fill="#38BDF8"
      />
      <ellipse
        cx="0"
        cy="-28"
        rx="30"
        ry="6"
        fill="#F0F9FF"
        stroke="#7DD3FC"
        strokeWidth="2.5"
      />
      <path
        d="M16 -46 C16 -46, 24 -36, 24 -32 C24 -27, 19 -24, 16 -24 C13 -24, 8 -27, 8 -32 C8 -36, 16 -46, 16 -46 Z"
        fill="#38BDF8"
      />
      <circle cx="-10" cy="14" r="3.5" fill="#BAE6FD" />
      <circle cx="8" cy="24" r="2.5" fill="#BAE6FD" />
    </g>
  );
}

function FlatStripedBall({
  cx,
  cy,
  r = 40,
}: {
  cx: number;
  cy: number;
  r?: number;
}) {
  const clipId = `ball-clip-${Math.round(cx)}-${Math.round(cy)}-${Math.round(r)}`;
  return (
    <g transform={`translate(${cx}, ${cy})`}>
      <defs>
        <clipPath id={clipId}>
          <circle cx="0" cy="0" r={r} />
        </clipPath>
      </defs>
      <circle cx="0" cy="0" r={r} fill="#FACC15" />
      <g clipPath={`url(#${clipId})`}>
        <path
          d={`M-${r} -${r * 0.4} Q0 -${r * 0.85} ${r} -${r * 0.4} L${r} ${r * 0.15} Q0 -${r * 0.25} -${r} ${r * 0.15} Z`}
          fill="#EF4444"
        />
        <path
          d={`M-${r} ${r * 0.2} Q0 ${r * 0.65} ${r} ${r * 0.2} L${r} ${r} L-${r} ${r} Z`}
          fill="#3B82F6"
        />
      </g>
      <circle
        cx={-r * 0.35}
        cy={-r * 0.35}
        r={r * 0.18}
        fill="#FFFFFF"
        opacity="0.45"
      />
    </g>
  );
}

function FlatPictureBook({
  cx,
  cy,
  scale = 1,
}: {
  cx: number;
  cy: number;
  scale?: number;
}) {
  return (
    <g transform={`translate(${cx}, ${cy}) scale(${scale})`}>
      <ellipse cx="0" cy="48" rx="64" ry="8" fill="#E2E8F0" opacity="0.7" />
      {/* Cover */}
      <rect x="-66" y="-36" width="132" height="80" rx="8" fill="#F97316" />
      {/* Left page */}
      <path
        d="M-60 -32 L-2 -26 L-2 38 L-60 34 Z"
        fill="#FFFBEB"
        stroke="#FDE68A"
        strokeWidth="2"
      />
      {/* Right page */}
      <path
        d="M60 -32 L2 -26 L2 38 L60 34 Z"
        fill="#FFFFFF"
        stroke="#FDE68A"
        strokeWidth="2"
      />
      {/* Sun graphic on left page */}
      <circle cx="-32" cy="-6" r="12" fill="#FACC15" />
      {/* Tree graphic on right page */}
      <rect x="28" y="8" width="6" height="18" rx="2" fill="#92400E" />
      <circle cx="31" cy="-2" r="14" fill="#22C55E" />
    </g>
  );
}

function FlatChildHead({
  cx,
  cy,
  hairColor = "#451A03",
  skinColor = "#FDBA74",
}: {
  cx: number;
  cy: number;
  hairColor?: string;
  skinColor?: string;
}) {
  return (
    <g transform={`translate(${cx}, ${cy})`}>
      <circle cx="0" cy="-4" r="22" fill={hairColor} />
      <circle cx="0" cy="0" r="19" fill={skinColor} />
      <path
        d="M-19 -4 C-16 -20, 16 -20, 19 -4 C12 -10, -12 -10, -19 -4 Z"
        fill={hairColor}
      />
      <circle cx="-7" cy="0" r="2.3" fill="#1E293B" />
      <circle cx="7" cy="0" r="2.3" fill="#1E293B" />
      <path
        d="M-6 7 Q0 13 6 7"
        stroke="#9A3412"
        strokeWidth="2.3"
        strokeLinecap="round"
        fill="none"
      />
    </g>
  );
}

type PilotUnit1CardId =
  | "L1-U1-01"
  | "L1-U1-02"
  | "L1-U1-03"
  | "L1-U1-04"
  | "L1-U1-05"
  | "L1-U1-06"
  | "L1-U1-07"
  | "L1-U1-08"
  | "L1-U1-09"
  | "L1-U1-10"
  | "L1-U1-11"
  | "L1-U1-12"
  | "L1-U2-01"
  | "L1-U2-02"
  | "L1-U2-03"
  | "L1-U2-04"
  | "L1-U2-05"
  | "L1-U2-06"
  | "L1-U2-07"
  | "L1-U2-08"
  | "L1-U2-09"
  | "L1-U2-10"
  | "L1-U2-11"
  | "L1-U2-12"
  | "L1-U3-01"
  | "L1-U3-02"
  | "L1-U3-03"
  | "L1-U3-04"
  | "L1-U3-05"
  | "L1-U3-06"
  | "L1-U3-07"
  | "L1-U3-08"
  | "L1-U3-09"
  | "L1-U3-10"
  | "L1-U3-11"
  | "L1-U3-12"
  | "L1-U4-01"
  | "L1-U4-02"
  | "L1-U4-03"
  | "L1-U4-04"
  | "L1-U4-05"
  | "L1-U4-06"
  | "L1-U4-07"
  | "L1-U4-08"
  | "L1-U4-09"
  | "L1-U4-10"
  | "L1-U4-11"
  | "L1-U4-12"
  | "L1-U5-01"
  | "L1-U5-02"
  | "L1-U5-03"
  | "L1-U5-04"
  | "L1-U5-05"
  | "L1-U5-06"
  | "L1-U5-07"
  | "L1-U5-08"
  | "L1-U5-09"
  | "L1-U5-10"
  | "L1-U5-11"
  | "L1-U5-12"
  | "L1-U6-01"
  | "L1-U6-02"
  | "L1-U6-03"
  | "L1-U6-04"
  | "L1-U6-05"
  | "L1-U6-06"
  | "L1-U6-07"
  | "L1-U6-08"
  | "L1-U6-09"
  | "L1-U6-10"
  | "L1-U6-11"
  | "L1-U6-12"
  | "L1-U7-01"
  | "L1-U7-02"
  | "L1-U7-03"
  | "L1-U7-04"
  | "L1-U7-05"
  | "L1-U7-06"
  | "L1-U7-07"
  | "L1-U7-08"
  | "L1-U7-09"
  | "L1-U7-10"
  | "L1-U7-11"
  | "L1-U7-12"
  | "L1-U8-01"
  | "L1-U8-02"
  | "L1-U8-03"
  | "L1-U8-04"
  | "L1-U8-05"
  | "L1-U8-06"
  | "L1-U8-07"
  | "L1-U8-08"
  | "L1-U8-09"
  | "L1-U8-10"
  | "L1-U8-11"
  | "L1-U8-12";

function SceneFrame({
  bgColor,
  children,
}: {
  bgColor: string;
  children: React.ReactNode;
}) {
  return (
    <g>
      <rect width="210" height="240" rx="18" fill={bgColor} />
      {children}
    </g>
  );
}

function FlatChildFigure({
  x,
  y,
  shirtColor,
  headCx,
  headCy,
  hairColor,
  torsoWidth = 36,
  torsoHeight = 54,
  torsoRx = 14,
}: {
  x: number;
  y: number;
  shirtColor: string;
  headCx: number;
  headCy: number;
  hairColor?: string;
  torsoWidth?: number;
  torsoHeight?: number;
  torsoRx?: number;
}) {
  return (
    <>
      <rect
        x={x}
        y={y}
        width={torsoWidth}
        height={torsoHeight}
        rx={torsoRx}
        fill={shirtColor}
      />
      <FlatChildHead cx={headCx} cy={headCy} hairColor={hairColor} />
    </>
  );
}

const SCENE_RENDERERS: Record<PilotUnit1CardId, () => React.ReactElement> = {
  "L1-U1-01": () => (
    <SceneFrame bgColor="#FFFBEB">
      <circle cx="105" cy="120" r="76" fill="#FEF3C7" opacity="0.65" />
      <FlatApple cx={105} cy={126} scale={1.35} />
    </SceneFrame>
  ),
  "L1-U1-02": () => (
    <SceneFrame bgColor="#F0F9FF">
      <circle cx="105" cy="122" r="76" fill="#E0F2FE" opacity="0.8" />
      <FlatWaterCup cx={105} cy={126} scale={1.25} />
    </SceneFrame>
  ),
  "L1-U1-03": () => (
    <SceneFrame bgColor="#FFFBEB">
      <ellipse cx="105" cy="186" rx="46" ry="9" fill="#CBD5E1" opacity="0.7" />
      <path
        d="M66 154 Q105 170 144 154"
        stroke="#94A3B8"
        strokeWidth="3"
        strokeDasharray="6 6"
        fill="none"
      />
      <FlatStripedBall cx={105} cy={104} r={48} />
    </SceneFrame>
  ),
  "L1-U1-04": () => (
    <SceneFrame bgColor="#F8FAFC">
      <circle cx="105" cy="120" r="78" fill="#EEF2FF" />
      <FlatPictureBook cx={105} cy={122} scale={1.15} />
    </SceneFrame>
  ),
  "L1-U1-05": () => (
    <SceneFrame bgColor="#F0F9FF">
      {/* Bright star */}
      <polygon
        points="162,46 168,62 185,62 171,72 176,88 162,78 148,88 153,72 139,62 156,62"
        fill="#FACC15"
      />
      {/* Friendly child */}
      <FlatChildFigure
        x={64}
        y={132}
        torsoWidth={44}
        torsoHeight={58}
        torsoRx={16}
        shirtColor="#38BDF8"
        headCx={86}
        headCy={108}
      />
      {/* Hand cupping above eyes */}
      <path
        d="M66 142 Q50 100 78 86"
        stroke="#FDBA74"
        strokeWidth="9"
        strokeLinecap="round"
        fill="none"
      />
      {/* Pointing arm toward star */}
      <path
        d="M106 144 L144 102"
        stroke="#FDBA74"
        strokeWidth="9"
        strokeLinecap="round"
      />
      <circle cx="147" cy="99" r="5" fill="#FDBA74" />
    </SceneFrame>
  ),
  "L1-U1-06": () => (
    <SceneFrame bgColor="#F8FAFC">
      <line
        x1="105"
        y1="28"
        x2="105"
        y2="212"
        stroke="#CBD5E1"
        strokeWidth="2"
        strokeDasharray="5 5"
      />
      {/* Left: sitting child + down arrow */}
      <rect x="34" y="146" width="38" height="8" rx="3" fill="#92400E" />
      <rect x="38" y="154" width="6" height="28" fill="#78350F" />
      <rect x="62" y="154" width="6" height="28" fill="#78350F" />
      <FlatChildFigure
        x={38}
        y={122}
        torsoWidth={28}
        torsoHeight={28}
        torsoRx={10}
        shirtColor="#10B981"
        headCx={52}
        headCy={100}
      />
      <path
        d="M52 44 L52 66 M44 58 L52 68 L60 58"
        stroke="#0284C7"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      {/* Right: standing child + up arrow */}
      <FlatChildFigure
        x={142}
        y={120}
        torsoWidth={30}
        torsoHeight={44}
        torsoRx={12}
        shirtColor="#10B981"
        headCx={157}
        headCy={96}
      />
      <rect x="146" y="162" width="8" height="24" rx="4" fill="#1E293B" />
      <rect x="160" y="162" width="8" height="24" rx="4" fill="#1E293B" />
      <path
        d="M157 68 L157 44 M149 52 L157 42 L165 52"
        stroke="#D97706"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </SceneFrame>
  ),
  "L1-U1-07": () => (
    <SceneFrame bgColor="#FFFBEB">
      {/* Giant red ball */}
      <ellipse cx="76" cy="184" rx="50" ry="9" fill="#E2E8F0" />
      <circle cx="76" cy="124" r="56" fill="#EF4444" />
      <circle cx="56" cy="100" r="14" fill="#FCA5A5" opacity="0.55" />
      {/* Tiny red ball */}
      <ellipse cx="164" cy="184" rx="16" ry="4" fill="#E2E8F0" />
      <circle cx="164" cy="164" r="16" fill="#EF4444" />
      <circle cx="158" cy="158" r="4" fill="#FCA5A5" opacity="0.55" />
    </SceneFrame>
  ),
  "L1-U1-08": () => (
    <SceneFrame bgColor="#F5F3FF">
      {/* Child hugging ball */}
      <FlatChildFigure
        x={52}
        y={118}
        torsoWidth={48}
        torsoHeight={64}
        torsoRx={18}
        shirtColor="#8B5CF6"
        headCx={76}
        headCy={92}
      />
      <FlatStripedBall cx={76} cy={146} r={22} />
      {/* Pointing at nearby book */}
      <path
        d="M98 134 L132 146"
        stroke="#FDBA74"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <FlatPictureBook cx={154} cy={166} scale={0.48} />
    </SceneFrame>
  ),
  "L1-U1-09": () => (
    <SceneFrame bgColor="#FFFBEB">
      {/* Child reaching */}
      <FlatChildFigure
        x={32}
        y={114}
        torsoWidth={44}
        torsoHeight={68}
        torsoRx={16}
        shirtColor="#F59E0B"
        headCx={54}
        headCy={88}
      />
      <path
        d="M72 132 L114 126"
        stroke="#FDBA74"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <path
        d="M72 146 L114 142"
        stroke="#FDBA74"
        strokeWidth="8"
        strokeLinecap="round"
      />
      {/* Tray with apple and ball */}
      <rect x="116" y="152" width="74" height="10" rx="5" fill="#94A3B8" />
      <FlatApple cx={138} cy={132} scale={0.45} />
      <FlatStripedBall cx={170} cy={136} r={16} />
    </SceneFrame>
  ),
  "L1-U1-10": () => (
    <SceneFrame bgColor="#ECFDF5">
      {/* Sunny doorway */}
      <rect
        x="58"
        y="34"
        width="94"
        height="156"
        rx="10"
        fill="#FEF3C7"
        stroke="#F59E0B"
        strokeWidth="4"
      />
      <circle cx="105" cy="64" r="18" fill="#FACC15" />
      {/* Left waving child */}
      <FlatChildFigure
        x={44}
        y={136}
        shirtColor="#3B82F6"
        headCx={62}
        headCy={112}
      />
      <path
        d="M44 142 Q26 118 34 96"
        stroke="#FDBA74"
        strokeWidth="8"
        strokeLinecap="round"
        fill="none"
      />
      {/* Right waving child */}
      <FlatChildFigure
        x={130}
        y={136}
        shirtColor="#EC4899"
        headCx={148}
        headCy={112}
        hairColor="#78350F"
      />
      <path
        d="M166 142 Q184 118 176 96"
        stroke="#FDBA74"
        strokeWidth="8"
        strokeLinecap="round"
        fill="none"
      />
    </SceneFrame>
  ),
  "L1-U1-11": () => (
    <SceneFrame bgColor="#FFF7ED">
      {/* Child at table */}
      <FlatChildFigure
        x={44}
        y={102}
        torsoWidth={46}
        torsoHeight={52}
        torsoRx={16}
        shirtColor="#14B8A6"
        headCx={67}
        headCy={78}
      />
      {/* Table */}
      <rect x="34" y="148" width="142" height="12" rx="5" fill="#D97706" />
      <rect x="48" y="160" width="10" height="42" fill="#B45309" />
      <rect x="152" y="160" width="10" height="42" fill="#B45309" />
      {/* Plate + Apple */}
      <ellipse cx="104" cy="146" rx="22" ry="5" fill="#E2E8F0" />
      <FlatApple cx={104} cy={128} scale={0.42} />
      {/* Water cup */}
      <FlatWaterCup cx={148} cy={128} scale={0.45} />
    </SceneFrame>
  ),
  "L1-U1-12": () => (
    <SceneFrame bgColor="#EFF6FF">
      {/* Floor line */}
      <line
        x1="20"
        y1="184"
        x2="190"
        y2="184"
        stroke="#CBD5E1"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* Left child */}
      <FlatChildFigure
        x={28}
        y={130}
        torsoHeight={52}
        shirtColor="#F97316"
        headCx={46}
        headCy={106}
      />
      {/* Right child */}
      <FlatChildFigure
        x={146}
        y={130}
        torsoHeight={52}
        shirtColor="#22C55E"
        headCx={164}
        headCy={106}
        hairColor="#78350F"
      />
      {/* Rolling ball in center */}
      <path
        d="M74 166 L90 166 M120 166 L136 166"
        stroke="#94A3B8"
        strokeWidth="3"
        strokeDasharray="4 4"
      />
      <FlatStripedBall cx={105} cy={164} r={20} />
    </SceneFrame>
  ),
  "L1-U2-01": () => (
    <SceneFrame bgColor="#FFF7ED">
      <circle cx="105" cy="122" r="76" fill="#FFEDD5" opacity="0.7" />
      <FlatChildFigure
        x={58}
        y={114}
        torsoWidth={44}
        torsoHeight={68}
        shirtColor="#FB7185"
        headCx={80}
        headCy={84}
        hairColor="#451A03"
      />
      <FlatChildFigure
        x={108}
        y={110}
        torsoWidth={44}
        torsoHeight={72}
        shirtColor="#38BDF8"
        headCx={130}
        headCy={80}
        hairColor="#1E293B"
      />
    </SceneFrame>
  ),
  "L1-U2-02": () => (
    <SceneFrame bgColor="#FEFCE8">
      <circle cx="105" cy="124" r="74" fill="#FEF08A" opacity="0.5" />
      <FlatChildFigure
        x={44}
        y={128}
        torsoHeight={52}
        shirtColor="#F472B6"
        headCx={62}
        headCy={104}
      />
      <FlatChildFigure
        x={130}
        y={124}
        torsoHeight={56}
        shirtColor="#34D399"
        headCx={148}
        headCy={100}
        hairColor="#78350F"
      />
      <ellipse cx="105" cy="170" rx="22" ry="14" fill="#FDE68A" />
      <circle cx="105" cy="150" r="14" fill="#FDBA74" />
      <circle cx="100" cy="148" r="2" fill="#1E293B" />
      <circle cx="110" cy="148" r="2" fill="#1E293B" />
    </SceneFrame>
  ),
  "L1-U2-03": () => (
    <SceneFrame bgColor="#EEF2FF">
      <rect
        x="64"
        y="42"
        width="84"
        height="92"
        rx="12"
        fill="#FFFFFF"
        stroke="#C7D2FE"
        strokeWidth="6"
      />
      <FlatChildHead cx={106} cy={82} hairColor="#451A03" />
      <FlatChildFigure
        x={38}
        y={144}
        torsoHeight={50}
        shirtColor="#6366F1"
        headCx={56}
        headCy={120}
      />
      <path
        d="M74 148 L96 128"
        stroke="#FDBA74"
        strokeWidth="8"
        strokeLinecap="round"
      />
    </SceneFrame>
  ),
  "L1-U2-04": () => (
    <SceneFrame bgColor="#ECFDF5">
      <rect x="34" y="138" width="52" height="10" rx="4" fill="#D97706" />
      <rect x="42" y="148" width="8" height="44" rx="3" fill="#B45309" />
      <rect x="70" y="148" width="8" height="44" rx="3" fill="#B45309" />
      <rect x="98" y="152" width="76" height="24" rx="8" fill="#60A5FA" />
      <rect x="102" y="142" width="22" height="12" rx="5" fill="#FFFFFF" />
      <rect x="98" y="174" width="8" height="18" rx="3" fill="#92400E" />
      <rect x="166" y="174" width="8" height="18" rx="3" fill="#92400E" />
    </SceneFrame>
  ),
  "L1-U2-05": () => (
    <SceneFrame bgColor="#F0F9FF">
      <rect x="42" y="58" width="56" height="128" rx="8" fill="#FBBF24" />
      <circle cx="88" cy="124" r="5" fill="#78350F" />
      <rect
        x="114"
        y="72"
        width="60"
        height="60"
        rx="8"
        fill="#7DD3FC"
        stroke="#3B82F6"
        strokeWidth="6"
      />
      <path d="M144 72 V132 M114 102 H174" stroke="#3B82F6" strokeWidth="4" />
    </SceneFrame>
  ),
  "L1-U2-06": () => (
    <SceneFrame bgColor="#FFFBEB">
      <line
        x1="105"
        y1="24"
        x2="105"
        y2="216"
        stroke="#CBD5E1"
        strokeWidth="3"
        strokeDasharray="6 6"
      />
      <rect x="26" y="64" width="54" height="114" rx="6" fill="#FEF3C7" />
      <polygon points="26,64 62,76 62,168 26,178" fill="#F59E0B" />
      <rect x="130" y="64" width="54" height="114" rx="6" fill="#F59E0B" />
      <circle cx="174" cy="122" r="4" fill="#78350F" />
    </SceneFrame>
  ),
  "L1-U2-07": () => (
    <SceneFrame bgColor="#ECFEFF">
      <FlatWaterCup cx={82} cy={130} scale={1.1} />
      <ellipse cx="144" cy="96" rx="14" ry="20" fill="#94A3B8" />
      <rect x="140" y="114" width="8" height="64" rx="4" fill="#CBD5E1" />
    </SceneFrame>
  ),
  "L1-U2-08": () => (
    <SceneFrame bgColor="#FDF2F8">
      <FlatChildFigure
        x={34}
        y={114}
        torsoWidth={44}
        torsoHeight={68}
        shirtColor="#FB7185"
        headCx={56}
        headCy={84}
        hairColor="#451A03"
      />
      <FlatChildFigure
        x={132}
        y={130}
        torsoHeight={52}
        shirtColor="#38BDF8"
        headCx={150}
        headCy={106}
      />
      <FlatWaterCup cx={104} cy={146} scale={0.7} />
    </SceneFrame>
  ),
  "L1-U2-09": () => (
    <SceneFrame bgColor="#F5F3FF">
      <FlatChildFigure
        x={36}
        y={124}
        torsoHeight={56}
        shirtColor="#8B5CF6"
        headCx={54}
        headCy={100}
      />
      <rect x="76" y="148" width="28" height="8" rx="3" fill="#D97706" />
      <rect x="80" y="156" width="6" height="28" rx="2" fill="#B45309" />
      <rect x="148" y="68" width="38" height="88" rx="6" fill="#FBBF24" />
      <path
        d="M74 134 L138 112"
        stroke="#94A3B8"
        strokeWidth="3"
        strokeDasharray="5 5"
      />
    </SceneFrame>
  ),
  "L1-U2-10": () => (
    <SceneFrame bgColor="#EFF6FF">
      <FlatChildFigure
        x={38}
        y={114}
        torsoWidth={42}
        torsoHeight={66}
        shirtColor="#3B82F6"
        headCx={59}
        headCy={84}
      />
      <FlatChildFigure
        x={130}
        y={130}
        torsoHeight={52}
        shirtColor="#F59E0B"
        headCx={148}
        headCy={106}
      />
      <rect
        x="78"
        y="144"
        width="54"
        height="38"
        rx="6"
        fill="#FFFFFF"
        stroke="#93C5FD"
        strokeWidth="4"
      />
      <line
        x1="105"
        y1="144"
        x2="105"
        y2="182"
        stroke="#93C5FD"
        strokeWidth="3"
      />
    </SceneFrame>
  ),
  "L1-U2-11": () => (
    <SceneFrame bgColor="#F8FAFC">
      <line
        x1="105"
        y1="24"
        x2="105"
        y2="216"
        stroke="#CBD5E1"
        strokeWidth="3"
        strokeDasharray="6 6"
      />
      <circle cx="56" cy="116" r="24" fill="#FDBA74" />
      <path
        d="M44 114 Q49 119 54 114 M58 114 Q63 119 68 114"
        fill="none"
        stroke="#1E293B"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle cx="154" cy="116" r="24" fill="#FDBA74" />
      <circle cx="147" cy="112" r="2.8" fill="#1E293B" />
      <circle cx="161" cy="112" r="2.8" fill="#1E293B" />
      <path
        d="M145 123 Q154 132 163 123"
        fill="none"
        stroke="#1E293B"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </SceneFrame>
  ),
  "L1-U2-12": () => (
    <SceneFrame bgColor="#1E293B">
      <circle cx="156" cy="64" r="18" fill="#FDE047" />
      <circle cx="164" cy="60" r="15" fill="#1E293B" />
      <rect x="34" y="146" width="142" height="36" rx="10" fill="#60A5FA" />
      <rect x="42" y="132" width="34" height="18" rx="8" fill="#F8FAFC" />
      <circle cx="62" cy="128" r="16" fill="#FDBA74" />
      <path
        d="M54 128 Q58 132 62 128 M64 128 Q68 132 72 128"
        fill="none"
        stroke="#1E293B"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </SceneFrame>
  ),
  "L1-U3-01": () => (
    <SceneFrame bgColor="#FFF7ED">
      <circle cx="105" cy="122" r="76" fill="#FFEDD5" opacity="0.7" />
      <FlatChildFigure
        x={83}
        y={132}
        torsoHeight={56}
        shirtColor="#FB923C"
        headCx={105}
        headCy={104}
      />
      <path
        d="M72 134 Q64 96 90 78"
        fill="none"
        stroke="#FDBA74"
        strokeWidth="9"
        strokeLinecap="round"
      />
      <circle cx="144" cy="118" r="12" fill="#FDBA74" />
      <path
        d="M126 144 L144 118"
        stroke="#FDBA74"
        strokeWidth="9"
        strokeLinecap="round"
      />
    </SceneFrame>
  ),
  "L1-U3-02": () => (
    <SceneFrame bgColor="#FEFCE8">
      <circle cx="105" cy="120" r="56" fill="#FDBA74" />
      <circle cx="48" cy="122" r="12" fill="#FDBA74" />
      <circle cx="162" cy="122" r="12" fill="#FDBA74" />
      <circle cx="86" cy="108" r="5" fill="#1E293B" />
      <circle cx="124" cy="108" r="5" fill="#1E293B" />
      <circle cx="105" cy="124" r="7" fill="#FB7185" />
      <path
        d="M88 144 Q105 160 122 144"
        fill="none"
        stroke="#1E293B"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </SceneFrame>
  ),
  "L1-U3-03": () => (
    <SceneFrame bgColor="#ECFDF5">
      <ellipse cx="105" cy="196" rx="34" ry="8" fill="#A7F3D0" />
      <FlatChildFigure
        x={83}
        y={104}
        torsoHeight={52}
        shirtColor="#10B981"
        headCx={105}
        headCy={78}
      />
      <path
        d="M84 114 L98 96 M126 114 L112 96"
        stroke="#FDBA74"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <path
        d="M92 156 L80 180 M118 156 L130 180"
        stroke="#047857"
        strokeWidth="9"
        strokeLinecap="round"
      />
    </SceneFrame>
  ),
  "L1-U3-04": () => (
    <SceneFrame bgColor="#FFFBEB">
      <circle cx="52" cy="120" r="24" fill="#FDE047" />
      <path
        d="M42 124 Q52 136 62 124"
        fill="none"
        stroke="#1E293B"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="105" cy="120" r="24" fill="#93C5FD" />
      <path
        d="M95 130 Q105 120 115 130"
        fill="none"
        stroke="#1E293B"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="158" cy="120" r="24" fill="#FCA5A5" />
      <FlatApple cx={158} cy={70} scale={0.45} />
      <circle cx="150" cy="116" r="2.5" fill="#1E293B" />
      <circle cx="166" cy="116" r="2.5" fill="#1E293B" />
    </SceneFrame>
  ),
  "L1-U3-05": () => (
    <SceneFrame bgColor="#FEF2F2">
      <circle cx="105" cy="120" r="76" fill="#FFE4E6" opacity="0.7" />
      <FlatChildFigure
        x={83}
        y={130}
        torsoHeight={56}
        shirtColor="#F43F5E"
        headCx={105}
        headCy={102}
      />
      <circle cx="105" cy="156" r="10" fill="#FDA4AF" />
    </SceneFrame>
  ),
  "L1-U3-06": () => (
    <SceneFrame bgColor="#EFF6FF">
      <FlatChildFigure
        x={42}
        y={130}
        torsoHeight={54}
        shirtColor="#3B82F6"
        headCx={62}
        headCy={104}
      />
      <FlatChildFigure
        x={128}
        y={130}
        torsoHeight={54}
        shirtColor="#F59E0B"
        headCx={148}
        headCy={104}
        hairColor="#78350F"
      />
      <path
        d="M84 128 L96 116 M126 128 L114 116"
        stroke="#FDBA74"
        strokeWidth="8"
        strokeLinecap="round"
      />
    </SceneFrame>
  ),
  "L1-U3-07": () => (
    <SceneFrame bgColor="#F8FAFC">
      <line
        x1="105"
        y1="24"
        x2="105"
        y2="216"
        stroke="#CBD5E1"
        strokeWidth="3"
        strokeDasharray="6 6"
      />
      <rect x="34" y="110" width="44" height="54" rx="10" fill="#FB923C" />
      <path
        d="M48 96 Q54 84 48 74 M62 96 Q68 84 62 74"
        fill="none"
        stroke="#FDBA74"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <rect x="132" y="110" width="46" height="46" rx="10" fill="#38BDF8" />
      <rect x="142" y="120" width="26" height="26" rx="6" fill="#BAE6FD" />
    </SceneFrame>
  ),
  "L1-U3-08": () => (
    <SceneFrame bgColor="#F5F3FF">
      <FlatChildFigure
        x={44}
        y={128}
        torsoHeight={54}
        shirtColor="#8B5CF6"
        headCx={64}
        headCy={102}
      />
      <FlatStripedBall cx={74} cy={80} r={14} />
      <FlatChildFigure
        x={132}
        y={134}
        torsoHeight={50}
        shirtColor="#22C55E"
        headCx={150}
        headCy={110}
        hairColor="#78350F"
      />
    </SceneFrame>
  ),
  "L1-U3-09": () => (
    <SceneFrame bgColor="#F0FDF4">
      <line
        x1="105"
        y1="24"
        x2="105"
        y2="216"
        stroke="#CBD5E1"
        strokeWidth="3"
        strokeDasharray="6 6"
      />
      <circle cx="56" cy="126" r="24" fill="#FDBA74" />
      <circle cx="50" cy="122" r="5" fill="#78350F" />
      <circle cx="64" cy="134" r="6" fill="#92400E" />
      <circle cx="154" cy="126" r="24" fill="#FDBA74" />
      <circle cx="136" cy="100" r="6" fill="#BAE6FD" />
      <circle cx="172" cy="106" r="8" fill="#E0F2FE" />
    </SceneFrame>
  ),
  "L1-U3-10": () => (
    <SceneFrame bgColor="#ECFEFF">
      <rect
        x="64"
        y="148"
        width="82"
        height="24"
        rx="10"
        fill="#FFFFFF"
        stroke="#94A3B8"
        strokeWidth="4"
      />
      <path
        d="M105 72 V94"
        stroke="#64748B"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <path
        d="M105 98 L98 134 M105 98 L112 134"
        stroke="#38BDF8"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <circle cx="96" cy="140" r="12" fill="#FDBA74" />
      <circle cx="114" cy="140" r="12" fill="#FDBA74" />
      <circle cx="105" cy="136" r="8" fill="#E0F2FE" />
    </SceneFrame>
  ),
  "L1-U3-11": () => (
    <SceneFrame bgColor="#FFFBEB">
      <rect x="62" y="128" width="86" height="58" rx="12" fill="#D97706" />
      <rect x="56" y="120" width="98" height="14" rx="7" fill="#F59E0B" />
      <FlatStripedBall cx={88} cy={108} r={16} />
      <FlatPictureBook cx={126} cy={104} scale={0.34} />
    </SceneFrame>
  ),
  "L1-U3-12": () => (
    <SceneFrame bgColor="#EEF2FF">
      <FlatChildFigure
        x={44}
        y={122}
        torsoWidth={40}
        torsoHeight={62}
        shirtColor="#6366F1"
        headCx={64}
        headCy={94}
      />
      <FlatChildFigure
        x={128}
        y={130}
        torsoHeight={54}
        shirtColor="#EC4899"
        headCx={148}
        headCy={104}
        hairColor="#78350F"
      />
      <circle cx="42" cy="94" r="6" fill="#FDBA74" />
      <circle cx="170" cy="104" r="6" fill="#FDBA74" />
    </SceneFrame>
  ),
  "L1-U4-01": () => (
    <SceneFrame bgColor="#FFFBEB">
      <circle cx="56" cy="96" r="24" fill="#EF4444" />
      <circle cx="105" cy="76" r="26" fill="#3B82F6" />
      <circle cx="154" cy="96" r="24" fill="#FACC15" />
      <path
        d="M56 120 Q50 156 58 186 M105 102 Q100 146 106 186 M154 120 Q160 156 150 186"
        fill="none"
        stroke="#94A3B8"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </SceneFrame>
  ),
  "L1-U4-02": () => (
    <SceneFrame bgColor="#F0FDF4">
      <path
        d="M44 134 C44 92, 92 80, 96 126 C92 152, 56 154, 44 134 Z"
        fill="#22C55E"
      />
      <path
        d="M46 134 Q70 120 90 118"
        fill="none"
        stroke="#15803D"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="144" cy="126" r="30" fill="#FB923C" />
      <circle cx="144" cy="94" r="4" fill="#16A34A" />
    </SceneFrame>
  ),
  "L1-U4-03": () => (
    <SceneFrame bgColor="#EFF6FF">
      <rect x="64" y="102" width="82" height="78" rx="16" fill="#F59E0B" />
      <FlatStripedBall cx={105} cy={92} r={22} />
      <FlatChildHead cx={56} cy={126} hairColor="#451A03" />
    </SceneFrame>
  ),
  "L1-U4-04": () => (
    <SceneFrame bgColor="#FEFCE8">
      <circle cx="68" cy="120" r="34" fill="#FACC15" />
      <rect x="114" y="88" width="64" height="64" rx="10" fill="#38BDF8" />
    </SceneFrame>
  ),
  "L1-U4-05": () => (
    <SceneFrame bgColor="#FFF1F2">
      <circle cx="66" cy="86" r="34" fill="#EF4444" />
      <circle cx="144" cy="86" r="16" fill="#3B82F6" />
      <rect x="38" y="138" width="54" height="54" rx="8" fill="#FACC15" />
      <rect x="130" y="152" width="28" height="28" rx="6" fill="#22C55E" />
    </SceneFrame>
  ),
  "L1-U4-06": () => (
    <SceneFrame bgColor="#F5F3FF">
      <rect x="30" y="148" width="24" height="24" rx="5" fill="#EF4444" />
      <rect x="61" y="148" width="24" height="24" rx="5" fill="#3B82F6" />
      <rect x="92" y="148" width="24" height="24" rx="5" fill="#FACC15" />
      <rect x="123" y="148" width="24" height="24" rx="5" fill="#22C55E" />
      <rect x="154" y="148" width="24" height="24" rx="5" fill="#FB923C" />
      <circle cx="105" cy="96" r="22" fill="#FDBA74" />
      <path
        d="M88 84 V60 M96 78 V52 M105 76 V50 M114 78 V54 M122 86 V64"
        stroke="#FDBA74"
        strokeWidth="7"
        strokeLinecap="round"
      />
    </SceneFrame>
  ),
  "L1-U4-07": () => (
    <SceneFrame bgColor="#FFFBEB">
      <FlatChildHead cx={105} cy={78} />
      <circle
        cx="90"
        cy="78"
        r="11"
        fill="none"
        stroke="#F59E0B"
        strokeWidth="4"
      />
      <circle
        cx="120"
        cy="78"
        r="11"
        fill="none"
        stroke="#F59E0B"
        strokeWidth="4"
      />
      <FlatApple cx={54} cy={156} scale={0.65} />
      <FlatApple cx={105} cy={156} scale={0.65} />
      <FlatApple cx={156} cy={156} scale={0.65} />
    </SceneFrame>
  ),
  "L1-U4-08": () => (
    <SceneFrame bgColor="#FFF7ED">
      <circle cx="56" cy="144" r="22" fill="#FB923C" />
      <polygon points="38,132 46,112 56,126" fill="#EA580C" />
      <polygon points="74,132 66,112 56,126" fill="#EA580C" />
      <circle cx="114" cy="140" r="24" fill="#92400E" />
      <ellipse cx="92" cy="142" rx="7" ry="14" fill="#78350F" />
      <ellipse cx="136" cy="142" rx="7" ry="14" fill="#78350F" />
      <circle cx="158" cy="86" r="16" fill="#38BDF8" />
      <polygon points="174,84 184,88 174,92" fill="#F59E0B" />
    </SceneFrame>
  ),
  "L1-U4-09": () => (
    <SceneFrame bgColor="#ECFEFF">
      <ellipse cx="74" cy="126" rx="28" ry="18" fill="#FB923C" />
      <polygon points="46,126 30,114 30,138" fill="#F97316" />
      <circle cx="88" cy="122" r="3" fill="#1E293B" />
      <circle cx="146" cy="124" r="22" fill="#FACC15" />
      <circle cx="136" cy="100" r="14" fill="#FACC15" />
      <polygon points="122,98 110,102 122,106" fill="#FB923C" />
    </SceneFrame>
  ),
  "L1-U4-10": () => (
    <SceneFrame bgColor="#F0F9FF">
      <FlatChildFigure
        x={44}
        y={128}
        torsoHeight={54}
        shirtColor="#38BDF8"
        headCx={64}
        headCy={102}
      />
      <path
        d="M44 134 L22 114 M84 134 L106 114"
        stroke="#FDBA74"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <FlatChildFigure
        x={128}
        y={132}
        torsoHeight={50}
        shirtColor="#22C55E"
        headCx={148}
        headCy={108}
        hairColor="#78350F"
      />
    </SceneFrame>
  ),
  "L1-U4-11": () => (
    <SceneFrame bgColor="#F0FDF4">
      <rect x="62" y="130" width="86" height="56" rx="12" fill="#D97706" />
      <rect x="56" y="122" width="98" height="14" rx="7" fill="#F59E0B" />
      <rect x="74" y="92" width="28" height="28" rx="6" fill="#22C55E" />
      <circle cx="122" cy="104" r="16" fill="#FACC15" />
    </SceneFrame>
  ),
  "L1-U4-12": () => (
    <SceneFrame bgColor="#FFFBEB">
      <circle cx="54" cy="116" r="14" fill="#FACC15" />
      <circle cx="90" cy="116" r="14" fill="#FACC15" />
      <circle cx="126" cy="116" r="14" fill="#FACC15" />
      <ellipse cx="76" cy="156" rx="18" ry="12" fill="#FB923C" />
      <ellipse cx="134" cy="156" rx="18" ry="12" fill="#FB923C" />
    </SceneFrame>
  ),
  "L1-U5-01": () => (
    <SceneFrame bgColor="#FFFBEB">
      <ellipse cx="72" cy="152" rx="42" ry="14" fill="#FDE68A" />
      <rect x="44" y="100" width="56" height="52" rx="14" fill="#D97706" />
      <rect x="52" y="108" width="40" height="36" rx="8" fill="#FEF3C7" />
      <path
        d="M124 88 L172 88 L164 164 L132 164 Z"
        fill="#FFFFFF"
        stroke="#BAE6FD"
        strokeWidth="3"
      />
    </SceneFrame>
  ),
  "L1-U5-02": () => (
    <SceneFrame bgColor="#FEFCE8">
      <path d="M36 146 Q62 172 90 124 Q72 146 42 136 Z" fill="#FACC15" />
      <ellipse cx="105" cy="116" rx="18" ry="24" fill="#FDE68A" />
      <rect x="92" y="132" width="26" height="22" rx="6" fill="#38BDF8" />
      <path d="M138 96 L176 96 L170 162 L144 162 Z" fill="#FB923C" />
      <path
        d="M160 72 L154 110"
        stroke="#F43F5E"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </SceneFrame>
  ),
  "L1-U5-03": () => (
    <SceneFrame bgColor="#FFF7ED">
      <path d="M34 128 Q64 164 94 128 Z" fill="#38BDF8" />
      <circle cx="64" cy="122" r="22" fill="#FFFFFF" />
      <ellipse cx="122" cy="126" rx="22" ry="14" fill="#B45309" />
      <circle cx="144" cy="126" r="6" fill="#F5F5F4" />
      <polygon points="122,162 178,162 164,136" fill="#FACC15" />
    </SceneFrame>
  ),
  "L1-U5-04": () => (
    <SceneFrame bgColor="#FFF1F2">
      <FlatChildFigure
        x={38}
        y={128}
        torsoHeight={56}
        shirtColor="#F59E0B"
        headCx={56}
        headCy={102}
      />
      <FlatApple cx={84} cy={104} scale={0.45} />
      <FlatChildFigure
        x={128}
        y={128}
        torsoHeight={56}
        shirtColor="#38BDF8"
        headCx={146}
        headCy={102}
        hairColor="#78350F"
      />
      <FlatWaterCup cx={120} cy={106} scale={0.45} />
    </SceneFrame>
  ),
  "L1-U5-05": () => (
    <SceneFrame bgColor="#F0F9FF">
      <FlatChildFigure
        x={83}
        y={114}
        torsoWidth={44}
        torsoHeight={60}
        shirtColor="#F59E0B"
        headCx={105}
        headCy={84}
      />
      <rect x="44" y="156" width="122" height="14" rx="7" fill="#D97706" />
      <rect x="58" y="138" width="30" height="18" rx="5" fill="#FDE68A" />
      <FlatWaterCup cx={142} cy={136} scale={0.42} />
    </SceneFrame>
  ),
  "L1-U5-06": () => (
    <SceneFrame bgColor="#ECFEFF">
      <FlatWaterCup cx={80} cy={126} scale={1.1} />
      <ellipse cx="148" cy="100" rx="14" ry="20" fill="#D97706" />
      <rect x="144" y="118" width="8" height="58" rx="4" fill="#B45309" />
    </SceneFrame>
  ),
  "L1-U5-07": () => (
    <SceneFrame bgColor="#FDF2F8">
      <FlatChildFigure
        x={83}
        y={118}
        torsoWidth={44}
        torsoHeight={66}
        shirtColor="#38BDF8"
        headCx={105}
        headCy={90}
        hairColor="#78350F"
      />
      <path d="M56 146 Q105 162 154 146 Z" fill="#FB7185" />
    </SceneFrame>
  ),
  "L1-U5-08": () => (
    <SceneFrame bgColor="#FFFBEB">
      <FlatChildFigure
        x={38}
        y={128}
        torsoHeight={56}
        shirtColor="#F59E0B"
        headCx={56}
        headCy={102}
      />
      <FlatApple cx={56} cy={186} scale={0.45} />
      <FlatChildFigure
        x={128}
        y={128}
        torsoHeight={56}
        shirtColor="#38BDF8"
        headCx={146}
        headCy={102}
        hairColor="#78350F"
      />
      <FlatWaterCup cx={146} cy={186} scale={0.45} />
    </SceneFrame>
  ),
  "L1-U5-09": () => (
    <SceneFrame bgColor="#F0FDF4">
      <FlatChildFigure
        x={36}
        y={114}
        torsoWidth={44}
        torsoHeight={68}
        shirtColor="#22C55E"
        headCx={58}
        headCy={84}
      />
      <FlatApple cx={94} cy={106} scale={0.48} />
      <path d="M108 124 Q124 140 138 112 Q128 126 112 120 Z" fill="#FACC15" />
      <FlatChildFigure
        x={136}
        y={130}
        torsoHeight={52}
        shirtColor="#F59E0B"
        headCx={154}
        headCy={106}
      />
    </SceneFrame>
  ),
  "L1-U5-10": () => (
    <SceneFrame bgColor="#FEFCE8">
      <FlatChildFigure
        x={38}
        y={118}
        torsoHeight={52}
        shirtColor="#F59E0B"
        headCx={56}
        headCy={94}
      />
      <FlatChildFigure
        x={132}
        y={118}
        torsoHeight={52}
        shirtColor="#38BDF8"
        headCx={150}
        headCy={94}
        hairColor="#78350F"
      />
      <rect x="44" y="158" width="122" height="14" rx="7" fill="#D97706" />
      <circle cx="105" cy="148" r="10" fill="#FACC15" />
    </SceneFrame>
  ),
  "L1-U5-11": () => (
    <SceneFrame bgColor="#FFF7ED">
      <FlatChildFigure
        x={36}
        y={114}
        torsoWidth={44}
        torsoHeight={66}
        shirtColor="#FB7185"
        headCx={58}
        headCy={84}
      />
      <FlatChildFigure
        x={134}
        y={130}
        torsoHeight={52}
        shirtColor="#F59E0B"
        headCx={152}
        headCy={106}
      />
      <ellipse
        cx="105"
        cy="138"
        rx="22"
        ry="8"
        fill="#E0F2FE"
        stroke="#38BDF8"
        strokeWidth="3"
      />
    </SceneFrame>
  ),
  "L1-U5-12": () => (
    <SceneFrame bgColor="#F0FDF4">
      <rect x="40" y="162" width="130" height="22" rx="8" fill="#FDE68A" />
      <FlatChildFigure
        x={44}
        y={118}
        torsoHeight={48}
        shirtColor="#F59E0B"
        headCx={62}
        headCy={92}
      />
      <FlatChildFigure
        x={128}
        y={118}
        torsoHeight={48}
        shirtColor="#38BDF8"
        headCx={146}
        headCy={92}
        hairColor="#78350F"
      />
      <FlatApple cx={105} cy={146} scale={0.5} />
    </SceneFrame>
  ),
  "L1-U6-01": () => (
    <SceneFrame bgColor="#FFFBEB">
      {/* Red shirt & blue pants */}
      <path
        d="M44 76 L62 66 L86 66 L104 76 L98 96 L88 92 L88 134 L60 134 L60 92 L50 96 Z"
        fill="#EF4444"
      />
      <path
        d="M118 76 L158 76 L162 152 L144 152 L138 106 L132 152 L114 152 Z"
        fill="#3B82F6"
      />
    </SceneFrame>
  ),
  "L1-U6-02": () => (
    <SceneFrame bgColor="#F0F9FF">
      {/* Socks, shoes, hat */}
      <path
        d="M44 102 L58 102 L58 132 L72 138 L66 148 L44 138 Z"
        fill="#FACC15"
      />
      <rect x="82" y="122" width="46" height="22" rx="10" fill="#EF4444" />
      <ellipse cx="152" cy="110" rx="28" ry="8" fill="#38BDF8" />
      <path d="M134 110 C134 86, 170 86, 170 110 Z" fill="#0284C7" />
    </SceneFrame>
  ),
  "L1-U6-03": () => (
    <SceneFrame bgColor="#FFF7ED">
      {/* Orange coat & blue dress */}
      <path d="M42 74 L62 64 L84 64 L104 74 L98 148 L48 148 Z" fill="#F97316" />
      <path d="M126 68 L156 68 L170 152 L112 152 Z" fill="#38BDF8" />
    </SceneFrame>
  ),
  "L1-U6-04": () => (
    <SceneFrame bgColor="#F0FDF4">
      <rect x="44" y="156" width="122" height="14" rx="6" fill="#D97706" />
      <FlatChildFigure
        x={86}
        y={114}
        torsoHeight={46}
        shirtColor="#F59E0B"
        headCx={105}
        headCy={88}
      />
      <ellipse cx="105" cy="64" rx="26" ry="7" fill="#38BDF8" />
      <path d="M88 64 C88 46, 122 46, 122 64 Z" fill="#0284C7" />
    </SceneFrame>
  ),
  "L1-U6-05": () => (
    <SceneFrame bgColor="#EFF6FF">
      <FlatChildFigure
        x={72}
        y={120}
        torsoHeight={48}
        shirtColor="#38BDF8"
        headCx={90}
        headCy={92}
        hairColor="#78350F"
      />
      <ellipse cx="90" cy="68" rx="22" ry="6" fill="#FACC15" />
      <ellipse cx="150" cy="124" rx="20" ry="6" fill="#EF4444" />
    </SceneFrame>
  ),
  "L1-U6-06": () => (
    <SceneFrame bgColor="#FFFBEB">
      {/* Hot sun left, cold coat right */}
      <circle cx="58" cy="54" r="14" fill="#FBBF24" />
      <FlatChildFigure
        x={42}
        y={126}
        torsoHeight={44}
        shirtColor="#F59E0B"
        headCx={60}
        headCy={98}
      />
      <circle cx="152" cy="54" r="12" fill="#BAE6FD" />
      <FlatChildFigure
        x={132}
        y={126}
        torsoHeight={44}
        shirtColor="#F97316"
        headCx={150}
        headCy={98}
        hairColor="#78350F"
      />
    </SceneFrame>
  ),
  "L1-U6-07": () => (
    <SceneFrame bgColor="#F5F3FF">
      {/* Big hat vs small hat */}
      <ellipse cx="76" cy="134" rx="44" ry="12" fill="#38BDF8" />
      <path d="M48 134 C48 90, 104 90, 104 134 Z" fill="#0284C7" />
      <ellipse cx="156" cy="146" rx="18" ry="6" fill="#38BDF8" />
      <path d="M144 146 C144 128, 168 128, 168 146 Z" fill="#0284C7" />
    </SceneFrame>
  ),
  "L1-U6-08": () => (
    <SceneFrame bgColor="#F0FDFA">
      {/* Clean shirt vs dirty shirt */}
      <rect
        x="42"
        y="84"
        width="52"
        height="68"
        rx="8"
        fill="#FFFFFF"
        stroke="#BAE6FD"
        strokeWidth="3"
      />
      <circle cx="56" cy="70" r="4" fill="#FACC15" />
      <rect
        x="116"
        y="84"
        width="52"
        height="68"
        rx="8"
        fill="#FFFFFF"
        stroke="#E5E7EB"
        strokeWidth="3"
      />
      <circle cx="136" cy="112" r="7" fill="#92400E" opacity="0.7" />
      <circle cx="150" cy="128" r="5" fill="#92400E" opacity="0.7" />
    </SceneFrame>
  ),
  "L1-U6-09": () => (
    <SceneFrame bgColor="#FFFBEB">
      <FlatChildFigure
        x={82}
        y={120}
        torsoHeight={50}
        shirtColor="#F59E0B"
        headCx={100}
        headCy={92}
      />
      <ellipse cx="148" cy="118" rx="18" ry="6" fill="#EF4444" />
    </SceneFrame>
  ),
  "L1-U6-10": () => (
    <SceneFrame bgColor="#F0F9FF">
      <ellipse cx="105" cy="166" rx="56" ry="14" fill="#FDE68A" />
      <FlatChildFigure
        x={86}
        y={118}
        torsoHeight={46}
        shirtColor="#F59E0B"
        headCx={105}
        headCy={90}
      />
      <rect x="74" y="156" width="22" height="12" rx="5" fill="#EF4444" />
      <rect x="114" y="156" width="22" height="12" rx="5" fill="#EF4444" />
    </SceneFrame>
  ),
  "L1-U6-11": () => (
    <SceneFrame bgColor="#FFF7ED">
      <rect
        x="132"
        y="44"
        width="44"
        height="54"
        rx="6"
        fill="#E0F2FE"
        stroke="#78350F"
        strokeWidth="3"
      />
      <FlatChildFigure
        x={64}
        y={120}
        torsoHeight={48}
        shirtColor="#F97316"
        headCx={82}
        headCy={92}
        hairColor="#78350F"
      />
    </SceneFrame>
  ),
  "L1-U6-12": () => (
    <SceneFrame bgColor="#F0FDF4">
      <rect x="34" y="54" width="142" height="122" rx="10" fill="#FEF3C7" />
      <FlatChildFigure
        x={54}
        y={122}
        torsoHeight={46}
        shirtColor="#F59E0B"
        headCx={72}
        headCy={94}
      />
      <FlatChildFigure
        x={120}
        y={122}
        torsoHeight={46}
        shirtColor="#38BDF8"
        headCx={138}
        headCy={94}
        hairColor="#78350F"
      />
    </SceneFrame>
  ),
  "L1-U7-01": () => (
    <SceneFrame bgColor="#FFFBEB">
      {/* Striped bouncy ball */}
      <circle cx="105" cy="120" r="44" fill="#EF4444" />
      <path
        d="M68 96 Q105 112 142 96"
        stroke="#FACC15"
        strokeWidth="12"
        fill="none"
      />
      <path
        d="M68 144 Q105 128 142 144"
        stroke="#38BDF8"
        strokeWidth="12"
        fill="none"
      />
    </SceneFrame>
  ),
  "L1-U7-02": () => (
    <SceneFrame bgColor="#FFF7ED">
      {/* Teddy bear & blocks */}
      <circle cx="76" cy="96" r="20" fill="#B45309" />
      <circle cx="58" cy="80" r="8" fill="#B45309" />
      <circle cx="94" cy="80" r="8" fill="#B45309" />
      <ellipse cx="76" cy="134" rx="24" ry="26" fill="#D97706" />
      <rect x="122" y="132" width="28" height="28" rx="4" fill="#EF4444" />
      <rect x="150" y="132" width="28" height="28" rx="4" fill="#38BDF8" />
      <rect x="136" y="104" width="28" height="28" rx="4" fill="#FACC15" />
    </SceneFrame>
  ),
  "L1-U7-03": () => (
    <SceneFrame bgColor="#F0F9FF">
      {/* Drum & puzzle */}
      <rect x="44" y="104" width="58" height="44" rx="8" fill="#EF4444" />
      <ellipse cx="73" cy="104" rx="29" ry="9" fill="#FEF3C7" />
      <rect x="118" y="96" width="52" height="52" rx="8" fill="#FDE68A" />
      <circle cx="134" cy="112" r="9" fill="#38BDF8" />
      <rect x="146" y="124" width="16" height="16" rx="3" fill="#22C55E" />
    </SceneFrame>
  ),
  "L1-U7-04": () => (
    <SceneFrame bgColor="#F0FDF4">
      <FlatChildFigure
        x={76}
        y={122}
        torsoHeight={48}
        shirtColor="#F59E0B"
        headCx={94}
        headCy={94}
      />
      <circle cx="94" cy="54" r="14" fill="#EF4444" />
      <rect x="138" y="128" width="24" height="24" rx="4" fill="#3B82F6" />
      <rect x="138" y="104" width="24" height="24" rx="4" fill="#FACC15" />
    </SceneFrame>
  ),
  "L1-U7-05": () => (
    <SceneFrame bgColor="#EFF6FF">
      <FlatChildFigure
        x={64}
        y={120}
        torsoHeight={48}
        shirtColor="#38BDF8"
        headCx={82}
        headCy={92}
        hairColor="#78350F"
      />
      <circle cx="152" cy="146" r="18" fill="#EF4444" />
    </SceneFrame>
  ),
  "L1-U7-06": () => (
    <SceneFrame bgColor="#F0FDFA">
      {/* Bubble wand & bubbles */}
      <line
        x1="66"
        y1="166"
        x2="94"
        y2="118"
        stroke="#FACC15"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <circle
        cx="100"
        cy="106"
        r="14"
        fill="none"
        stroke="#FACC15"
        strokeWidth="5"
      />
      <circle
        cx="122"
        cy="74"
        r="16"
        fill="#E0F2FE"
        stroke="#38BDF8"
        strokeWidth="2"
        opacity="0.8"
      />
      <circle
        cx="152"
        cy="56"
        r="11"
        fill="#FCE7F3"
        stroke="#EC4899"
        strokeWidth="2"
        opacity="0.8"
      />
      <circle
        cx="144"
        cy="98"
        r="13"
        fill="#DCFCE7"
        stroke="#22C55E"
        strokeWidth="2"
        opacity="0.8"
      />
    </SceneFrame>
  ),
  "L1-U7-07": () => (
    <SceneFrame bgColor="#FFFBEB">
      <FlatChildFigure
        x={86}
        y={120}
        torsoHeight={48}
        shirtColor="#38BDF8"
        headCx={105}
        headCy={92}
        hairColor="#78350F"
      />
    </SceneFrame>
  ),
  "L1-U7-08": () => (
    <SceneFrame bgColor="#F5F3FF">
      <FlatChildFigure
        x={64}
        y={122}
        torsoHeight={46}
        shirtColor="#F59E0B"
        headCx={82}
        headCy={94}
      />
      <rect x="128" y="128" width="26" height="26" rx="4" fill="#EF4444" />
      <rect x="128" y="102" width="26" height="26" rx="4" fill="#FACC15" />
    </SceneFrame>
  ),
  "L1-U7-09": () => (
    <SceneFrame bgColor="#F0FDF4">
      <FlatChildFigure
        x={48}
        y={124}
        torsoHeight={44}
        shirtColor="#F59E0B"
        headCx={66}
        headCy={96}
      />
      <FlatChildFigure
        x={126}
        y={124}
        torsoHeight={44}
        shirtColor="#38BDF8"
        headCx={144}
        headCy={96}
        hairColor="#78350F"
      />
      <rect x="94" y="136" width="22" height="22" rx="4" fill="#FACC15" />
    </SceneFrame>
  ),
  "L1-U7-10": () => (
    <SceneFrame bgColor="#FFF7ED">
      <FlatChildFigure
        x={48}
        y={122}
        torsoHeight={46}
        shirtColor="#F59E0B"
        headCx={66}
        headCy={94}
      />
      <FlatChildFigure
        x={126}
        y={122}
        torsoHeight={46}
        shirtColor="#38BDF8"
        headCx={144}
        headCy={94}
        hairColor="#78350F"
      />
      <rect x="86" y="138" width="38" height="26" rx="6" fill="#EF4444" />
    </SceneFrame>
  ),
  "L1-U7-11": () => (
    <SceneFrame bgColor="#F0F9FF">
      <FlatChildFigure
        x={48}
        y={122}
        torsoHeight={46}
        shirtColor="#38BDF8"
        headCx={66}
        headCy={94}
        hairColor="#78350F"
      />
      <FlatChildFigure
        x={126}
        y={122}
        torsoHeight={46}
        shirtColor="#F59E0B"
        headCx={144}
        headCy={94}
      />
      <circle cx="105" cy="152" r="14" fill="#EF4444" />
    </SceneFrame>
  ),
  "L1-U7-12": () => (
    <SceneFrame bgColor="#FFFBEB">
      <FlatChildFigure
        x={48}
        y={122}
        torsoHeight={46}
        shirtColor="#F59E0B"
        headCx={66}
        headCy={94}
      />
      <FlatChildFigure
        x={126}
        y={122}
        torsoHeight={46}
        shirtColor="#38BDF8"
        headCx={144}
        headCy={94}
        hairColor="#78350F"
      />
      <circle
        cx="105"
        cy="68"
        r="12"
        fill="#E0F2FE"
        stroke="#38BDF8"
        strokeWidth="2"
      />
      <circle
        cx="122"
        cy="52"
        r="9"
        fill="#FCE7F3"
        stroke="#EC4899"
        strokeWidth="2"
      />
    </SceneFrame>
  ),
  "L1-U8-01": () => (
    <SceneFrame bgColor="#F0FDF4">
      {/* Cow & sheep */}
      <ellipse
        cx="72"
        cy="134"
        rx="28"
        ry="20"
        fill="#FFFFFF"
        stroke="#E5E7EB"
        strokeWidth="2"
      />
      <circle
        cx="56"
        cy="112"
        r="14"
        fill="#FFFFFF"
        stroke="#E5E7EB"
        strokeWidth="2"
      />
      <circle cx="76" cy="132" r="7" fill="#374151" />
      <ellipse cx="144" cy="136" rx="24" ry="18" fill="#FEF3C7" />
      <circle cx="132" cy="118" r="12" fill="#FDE68A" />
    </SceneFrame>
  ),
  "L1-U8-02": () => (
    <SceneFrame bgColor="#F0FDFA">
      {/* Frog & bunny */}
      <ellipse cx="70" cy="144" rx="28" ry="8" fill="#86EFAC" />
      <circle cx="70" cy="122" r="18" fill="#22C55E" />
      <circle cx="62" cy="106" r="6" fill="#22C55E" />
      <circle cx="78" cy="106" r="6" fill="#22C55E" />
      <ellipse cx="144" cy="132" rx="20" ry="22" fill="#B45309" />
      <ellipse cx="136" cy="88" rx="6" ry="18" fill="#B45309" />
      <ellipse cx="152" cy="88" rx="6" ry="18" fill="#B45309" />
    </SceneFrame>
  ),
  "L1-U8-03": () => (
    <SceneFrame bgColor="#FFFBEB">
      {/* Star & triangle */}
      <polygon
        points="68,84 78,108 104,108 83,124 91,148 68,134 45,148 53,124 32,108 58,108"
        fill="#FACC15"
      />
      <polygon points="146,88 180,148 112,148" fill="#F97316" />
    </SceneFrame>
  ),
  "L1-U8-04": () => (
    <SceneFrame bgColor="#F0F9FF">
      <FlatChildFigure
        x={64}
        y={102}
        torsoHeight={46}
        shirtColor="#F59E0B"
        headCx={82}
        headCy={74}
      />
      <ellipse cx="146" cy="128" rx="14" ry="16" fill="#B45309" />
    </SceneFrame>
  ),
  "L1-U8-05": () => (
    <SceneFrame bgColor="#F0FDF4">
      <FlatChildFigure
        x={48}
        y={122}
        torsoHeight={46}
        shirtColor="#F59E0B"
        headCx={66}
        headCy={94}
      />
      <ellipse cx="146" cy="134" rx="16" ry="18" fill="#B45309" />
      <ellipse cx="140" cy="98" rx="5" ry="14" fill="#B45309" />
      <ellipse cx="152" cy="98" rx="5" ry="14" fill="#B45309" />
    </SceneFrame>
  ),
  "L1-U8-06": () => (
    <SceneFrame bgColor="#FDF2F8">
      {/* Pink, purple, brown balloons */}
      <ellipse cx="58" cy="108" rx="22" ry="28" fill="#F472B6" />
      <ellipse cx="105" cy="102" rx="22" ry="28" fill="#A855F7" />
      <ellipse cx="152" cy="108" rx="22" ry="28" fill="#92400E" />
    </SceneFrame>
  ),
  "L1-U8-07": () => (
    <SceneFrame bgColor="#FFF7ED">
      <FlatChildFigure
        x={44}
        y={122}
        torsoHeight={46}
        shirtColor="#F59E0B"
        headCx={62}
        headCy={94}
      />
      <FlatChildFigure
        x={128}
        y={124}
        torsoHeight={44}
        shirtColor="#38BDF8"
        headCx={146}
        headCy={96}
        hairColor="#78350F"
      />
    </SceneFrame>
  ),
  "L1-U8-08": () => (
    <SceneFrame bgColor="#F5F3FF">
      <FlatChildFigure
        x={64}
        y={122}
        torsoHeight={46}
        shirtColor="#38BDF8"
        headCx={82}
        headCy={94}
        hairColor="#78350F"
      />
      <ellipse cx="146" cy="138" rx="22" ry="16" fill="#FEF3C7" />
    </SceneFrame>
  ),
  "L1-U8-09": () => (
    <SceneFrame bgColor="#FDF2F8">
      <FlatChildFigure
        x={64}
        y={124}
        torsoHeight={46}
        shirtColor="#38BDF8"
        headCx={82}
        headCy={96}
        hairColor="#78350F"
      />
      <polygon
        points="122,52 127,64 140,64 130,72 134,84 122,76 110,84 114,72 104,64 117,64"
        fill="#F472B6"
      />
      <polygon
        points="156,52 161,64 174,64 164,72 168,84 156,76 144,84 148,72 138,64 151,64"
        fill="#F472B6"
      />
    </SceneFrame>
  ),
  "L1-U8-10": () => (
    <SceneFrame bgColor="#F0FDF4">
      <FlatChildFigure
        x={44}
        y={122}
        torsoHeight={44}
        shirtColor="#F59E0B"
        headCx={62}
        headCy={94}
      />
      <FlatChildFigure
        x={86}
        y={122}
        torsoHeight={44}
        shirtColor="#38BDF8"
        headCx={104}
        headCy={94}
        hairColor="#78350F"
      />
      <circle cx="148" cy="136" r="14" fill="#22C55E" />
    </SceneFrame>
  ),
  "L1-U8-11": () => (
    <SceneFrame bgColor="#FFFBEB">
      <rect x="78" y="122" width="54" height="44" rx="8" fill="#FDE68A" />
      <polygon
        points="105,74 112,92 132,92 116,104 122,122 105,110 88,122 94,104 78,92 98,92"
        fill="#A855F7"
      />
    </SceneFrame>
  ),
  "L1-U8-12": () => (
    <SceneFrame bgColor="#F0FDF4">
      <FlatChildFigure
        x={48}
        y={122}
        torsoHeight={46}
        shirtColor="#F59E0B"
        headCx={66}
        headCy={94}
      />
      <FlatChildFigure
        x={126}
        y={122}
        torsoHeight={46}
        shirtColor="#38BDF8"
        headCx={144}
        headCy={94}
        hairColor="#78350F"
      />
      <polygon
        points="105,46 111,62 128,62 114,72 120,88 105,78 90,88 96,72 82,62 99,62"
        fill="#FACC15"
      />
    </SceneFrame>
  ),
};

function hasScene(cardId: string): cardId is PilotUnit1CardId {
  return Object.prototype.hasOwnProperty.call(SCENE_RENDERERS, cardId);
}

/**
 * Renders a strictly text-free flat-vector SVG illustration for a Teaching Card front.
 */
export function TeachingCardIllustration({
  cardId,
  className = "h-full w-full",
}: IllustrationProps): React.ReactElement {
  const renderScene = hasScene(cardId) ? SCENE_RENDERERS[cardId] : undefined;

  return (
    <svg
      viewBox={VIEWBOX}
      role="img"
      aria-label={`Illustration for ${cardId}`}
      data-illustration-id={cardId}
      className={className}
    >
      {renderScene ? (
        renderScene()
      ) : (
        <rect width="210" height="240" rx="18" fill="#F8FAFC" />
      )}
    </svg>
  );
}
