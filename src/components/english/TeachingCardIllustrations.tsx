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
  | "L1-U1-12";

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
