import taxonomyJson from "@/curriculum/english-taxonomy.json";
import pilotUnit1Json from "@/curriculum/english-pilot-unit-1.json";
import unitL1U2Json from "@/curriculum/english-unit-l1-u2.json";
import unitL1U3Json from "@/curriculum/english-unit-l1-u3.json";
import unitL1U4Json from "@/curriculum/english-unit-l1-u4.json";
import unitL1U5Json from "@/curriculum/english-unit-l1-u5.json";
import unitL1U6Json from "@/curriculum/english-unit-l1-u6.json";
import unitL1U7Json from "@/curriculum/english-unit-l1-u7.json";
import unitL1U8Json from "@/curriculum/english-unit-l1-u8.json";
import unitMapJson from "@/curriculum/english-unit-map.json";
import type {
  AcquisitionLevel,
  AcquisitionLevelId,
  CatalogValidationResult,
  CurriculumUnitMap,
  CurriculumUnitMapEntry,
  EnglishCardType,
  EnglishLibraryId,
  EnglishUnit,
  MasterCurriculumTaxonomy,
  ResolvedCardTaxonomyLinks,
  TaxonomyCategory,
  TaxonomyItem,
  TeachingCard,
  TeachingCardStepIcon,
} from "@/domain/english-types";

export const MASTER_TAXONOMY =
  taxonomyJson as unknown as MasterCurriculumTaxonomy;

export const PILOT_UNIT_1 = pilotUnit1Json as unknown as EnglishUnit;

export const UNIT_L1_U2 = unitL1U2Json as unknown as EnglishUnit;

export const UNIT_L1_U3 = unitL1U3Json as unknown as EnglishUnit;

export const UNIT_L1_U4 = unitL1U4Json as unknown as EnglishUnit;

export const UNIT_L1_U5 = unitL1U5Json as unknown as EnglishUnit;

export const UNIT_L1_U6 = unitL1U6Json as unknown as EnglishUnit;

export const UNIT_L1_U7 = unitL1U7Json as unknown as EnglishUnit;

export const UNIT_L1_U8 = unitL1U8Json as unknown as EnglishUnit;

export const CURRICULUM_UNIT_MAP = unitMapJson as unknown as CurriculumUnitMap;

export const ENGLISH_UNITS: EnglishUnit[] = [
  PILOT_UNIT_1,
  UNIT_L1_U2,
  UNIT_L1_U3,
  UNIT_L1_U4,
  UNIT_L1_U5,
  UNIT_L1_U6,
  UNIT_L1_U7,
  UNIT_L1_U8,
];

export const LIBRARY_IDS: readonly EnglishLibraryId[] = [
  "vocabulary",
  "language_structure",
  "communication",
];

export const LIBRARY_LABELS: Record<EnglishLibraryId, string> = {
  vocabulary: "Vocabulary",
  language_structure: "Language Structure",
  communication: "Communication",
};

export const CARD_TYPE_LABELS: Record<EnglishCardType, string> = {
  vocabulary: "Vocabulary Card",
  action_concept: "Action & Concept Card",
  situation: "Situation Card",
  grammar_pattern: "Grammar Pattern Card",
  conversation: "Conversation Card",
};

const ARABIC_CHAR_RE = /[\u0600-\u06FF]/;

const VALID_STEP_ICONS: ReadonlySet<string> = new Set<TeachingCardStepIcon>([
  "point",
  "move",
  "say",
  "book",
  "ball",
  "switch",
  "cup",
  "apple",
  "wave",
  "chair",
]);

const taxonomyItemById = new Map<string, TaxonomyItem>(
  MASTER_TAXONOMY.items.map((item) => [item.id, item])
);

/** Returns all three Acquisition Levels in curriculum order (L1, L2, L3). */
export function getAcquisitionLevels(): AcquisitionLevel[] {
  return MASTER_TAXONOMY.acquisition_levels;
}

/** Looks up an Acquisition Level by ID. */
export function getAcquisitionLevel(
  id: AcquisitionLevelId
): AcquisitionLevel | undefined {
  return MASTER_TAXONOMY.acquisition_levels.find((level) => level.id === id);
}

/** Returns all 42 canonical categories tagged with their owning library. */
export function getAllCategories(
  taxonomy: MasterCurriculumTaxonomy = MASTER_TAXONOMY
): Array<TaxonomyCategory & { library: EnglishLibraryId }> {
  return LIBRARY_IDS.flatMap((library) =>
    taxonomy.libraries[library].map((cat) => ({
      ...cat,
      library,
    }))
  );
}

/** Looks up a Master Curriculum Taxonomy node by ID. */
export function getTaxonomyItem(id: string): TaxonomyItem | undefined {
  return taxonomyItemById.get(id);
}

/** Returns all Units belonging to a given Acquisition Level. */
export function getUnitsByLevel(levelId: AcquisitionLevelId): EnglishUnit[] {
  return ENGLISH_UNITS.filter((unit) => unit.level === levelId);
}

/** Returns all Curriculum Unit Map entries for an Acquisition Level, sorted by order. */
export function getUnitMapEntriesByLevel(
  levelId: AcquisitionLevelId
): CurriculumUnitMapEntry[] {
  return CURRICULUM_UNIT_MAP.units
    .filter((entry) => entry.level === levelId)
    .sort((a, b) => a.order - b.order);
}

/** Looks up an English Unit by ID. */
export function getEnglishUnit(unitId: string): EnglishUnit | undefined {
  return ENGLISH_UNITS.find((unit) => unit.unit_id === unitId);
}

/** Looks up a Teaching Card within a Unit by card ID. */
export function getTeachingCard(
  unitId: string,
  cardId: string
): TeachingCard | undefined {
  return getEnglishUnit(unitId)?.cards.find((card) => card.card_id === cardId);
}

/**
 * Resolves a Teaching Card's `taxonomy_refs` into deduplicated
 * `prerequisites`, `linked_structures`, and `expands_to` taxonomy items.
 */
export function resolveCardTaxonomyLinks(
  card: TeachingCard
): ResolvedCardTaxonomyLinks {
  const collect = (
    field: "prerequisites" | "linked_structures" | "expands_to"
  ): TaxonomyItem[] => {
    const seen = new Set<string>();
    const resolved: TaxonomyItem[] = [];
    for (const refId of card.taxonomy_refs) {
      const source = taxonomyItemById.get(refId);
      if (!source) continue;
      for (const targetId of source[field]) {
        if (seen.has(targetId)) continue;
        const target = taxonomyItemById.get(targetId);
        if (!target) continue;
        seen.add(targetId);
        resolved.push(target);
      }
    }
    return resolved;
  };

  return {
    prerequisites: collect("prerequisites"),
    linked_structures: collect("linked_structures"),
    expands_to: collect("expands_to"),
  };
}

function collectDanglingRefs(
  refs: string[],
  knownIds: Set<string>,
  ownerLabel: string,
  fieldLabel: string,
  errors: string[]
): void {
  for (const ref of refs) {
    if (!knownIds.has(ref)) {
      errors.push(`${ownerLabel}: dangling ${fieldLabel} reference "${ref}"`);
    }
  }
}

function requireNonEmptyText(
  value: string,
  ownerLabel: string,
  fieldLabel: string,
  errors: string[]
): boolean {
  if (value.trim().length === 0) {
    errors.push(`${ownerLabel}: ${fieldLabel} must not be empty`);
    return false;
  }
  return true;
}

function requireArabicText(
  value: string,
  ownerLabel: string,
  fieldLabel: string,
  errors: string[]
): void {
  if (!requireNonEmptyText(value, ownerLabel, fieldLabel, errors)) return;
  if (!ARABIC_CHAR_RE.test(value)) {
    errors.push(`${ownerLabel}: ${fieldLabel} must contain Arabic script`);
  }
}

function requireEnglishText(
  value: string,
  ownerLabel: string,
  fieldLabel: string,
  errors: string[]
): void {
  if (!requireNonEmptyText(value, ownerLabel, fieldLabel, errors)) return;
  if (ARABIC_CHAR_RE.test(value)) {
    errors.push(`${ownerLabel}: ${fieldLabel} must not contain Arabic script`);
  }
}

function validateTaxonomy(
  taxonomy: MasterCurriculumTaxonomy,
  errors: string[]
): {
  itemIds: Set<string>;
  levelIds: Set<string>;
  cardTypes: Set<string>;
} {
  const levelIds = new Set<string>(
    taxonomy.acquisition_levels.map((l) => l.id)
  );
  for (const requiredLevel of ["L1", "L2", "L3"] as const) {
    if (!levelIds.has(requiredLevel)) {
      errors.push(`Missing acquisition level "${requiredLevel}"`);
    }
  }
  for (const level of taxonomy.acquisition_levels) {
    const owner = `Acquisition level "${level.id}"`;
    requireEnglishText(level.name ?? "", owner, "name", errors);
    requireArabicText(level.name_ar ?? "", owner, "name_ar", errors);
    requireEnglishText(level.focus ?? "", owner, "focus", errors);
    requireArabicText(level.focus_ar ?? "", owner, "focus_ar", errors);
  }

  const cardTypes = new Set<string>(taxonomy.card_types);
  const categoriesByLibrary = new Map<EnglishLibraryId, Set<string>>(
    LIBRARY_IDS.map((lib) => [
      lib,
      new Set(taxonomy.libraries[lib].map((c) => c.id)),
    ])
  );

  const totalCategories = getAllCategories(taxonomy).length;
  if (totalCategories !== 42) {
    errors.push(`Expected 42 canonical categories, found ${totalCategories}`);
  }

  const itemIds = new Set<string>();
  for (const item of taxonomy.items) {
    if (itemIds.has(item.id)) {
      errors.push(`Duplicate taxonomy item ID "${item.id}"`);
    }
    itemIds.add(item.id);

    const validCategories = categoriesByLibrary.get(item.library);
    if (!validCategories || !validCategories.has(item.category)) {
      errors.push(
        `Taxonomy item "${item.id}": unknown category "${item.category}" for library "${item.library}"`
      );
    }
    if (!levelIds.has(item.level)) {
      errors.push(`Taxonomy item "${item.id}": unknown level "${item.level}"`);
    }
    if (!cardTypes.has(item.recommended_card_type)) {
      errors.push(
        `Taxonomy item "${item.id}": unknown card type "${item.recommended_card_type}"`
      );
    }
  }

  const refFields = [
    "prerequisites",
    "linked_structures",
    "expands_to",
  ] as const;
  for (const item of taxonomy.items) {
    for (const field of refFields) {
      collectDanglingRefs(
        item[field],
        itemIds,
        `Taxonomy item "${item.id}"`,
        field,
        errors
      );
    }
  }

  detectPrerequisiteCycles(taxonomy.items, errors);

  return { itemIds, levelIds, cardTypes };
}

function detectPrerequisiteCycles(
  items: TaxonomyItem[],
  errors: string[]
): void {
  const itemById = new Map(items.map((item) => [item.id, item]));
  const state = new Map<string, "visiting" | "visited">();

  const visit = (id: string, stack: string[]): void => {
    const current = state.get(id);
    if (current === "visited") return;
    if (current === "visiting") {
      const cycleStart = stack.indexOf(id);
      const cycle = [...stack.slice(cycleStart), id].join(" -> ");
      errors.push(`Taxonomy prerequisite cycle detected: ${cycle}`);
      return;
    }

    const item = itemById.get(id);
    if (!item) return;

    state.set(id, "visiting");
    stack.push(id);
    for (const prereqId of item.prerequisites) {
      if (itemById.has(prereqId)) {
        visit(prereqId, stack);
      }
    }
    stack.pop();
    state.set(id, "visited");
  };

  for (const item of items) {
    if (!state.has(item.id)) {
      visit(item.id, []);
    }
  }
}

function validateUnits(
  units: EnglishUnit[],
  itemIds: Set<string>,
  levelIds: Set<string>,
  cardTypes: Set<string>,
  errors: string[]
): void {
  for (const unit of units) {
    const unitOwner = `Unit "${unit.unit_id}"`;
    if (!levelIds.has(unit.level)) {
      errors.push(`${unitOwner}: unknown level "${unit.level}"`);
    }
    requireEnglishText(unit.title ?? "", unitOwner, "title", errors);
    requireArabicText(unit.title_ar ?? "", unitOwner, "title_ar", errors);
    requireArabicText(
      unit.description_ar ?? "",
      unitOwner,
      "description_ar",
      errors
    );
    const cardIds = new Set<string>();
    for (const card of unit.cards) {
      if (cardIds.has(card.card_id)) {
        errors.push(
          `Unit "${unit.unit_id}": duplicate card ID "${card.card_id}"`
        );
      }
      cardIds.add(card.card_id);

      if (!cardTypes.has(card.card_type)) {
        errors.push(
          `Card "${card.card_id}": unknown card type "${card.card_type}"`
        );
      }
      if (card.front.text_free !== true) {
        errors.push(`Card "${card.card_id}": front.text_free must be true`);
      }
      if (card.front.corner_id !== card.card_id) {
        errors.push(
          `Card "${card.card_id}": front.corner_id "${card.front.corner_id}" must match card_id`
        );
      }
      if (card.front.image_prompt !== undefined) {
        requireEnglishText(
          card.front.image_prompt,
          `Card "${card.card_id}"`,
          "front.image_prompt",
          errors
        );
      }
      if (card.taxonomy_refs.length === 0) {
        errors.push(`Card "${card.card_id}": taxonomy_refs must not be empty`);
      }
      collectDanglingRefs(
        card.taxonomy_refs,
        itemIds,
        `Card "${card.card_id}"`,
        "taxonomy_refs",
        errors
      );

      const cardOwner = `Card "${card.card_id}"`;

      if (card.back.pattern_chips !== undefined) {
        if (card.back.pattern_chips.length === 0) {
          errors.push(
            `${cardOwner}: back.pattern_chips must not be empty when provided`
          );
        }
        for (let i = 0; i < card.back.pattern_chips.length; i++) {
          const chip = card.back.pattern_chips[i];
          requireNonEmptyText(
            chip?.role ?? "",
            cardOwner,
            `back.pattern_chips[${i}].role`,
            errors
          );
          requireNonEmptyText(
            chip?.pattern ?? "",
            cardOwner,
            `back.pattern_chips[${i}].pattern`,
            errors
          );
        }
      }

      if (
        !Array.isArray(card.back.play_steps) ||
        card.back.play_steps.length === 0
      ) {
        errors.push(
          `${cardOwner}: back.play_steps must contain at least 1 step`
        );
      } else {
        for (let i = 0; i < card.back.play_steps.length; i++) {
          const step = card.back.play_steps[i];
          requireNonEmptyText(
            step?.label ?? "",
            cardOwner,
            `back.play_steps[${i}].label`,
            errors
          );
          requireNonEmptyText(
            step?.prompt ?? "",
            cardOwner,
            `back.play_steps[${i}].prompt`,
            errors
          );
          if (step?.icon !== undefined && !VALID_STEP_ICONS.has(step.icon)) {
            errors.push(
              `${cardOwner}: back.play_steps[${i}].icon "${step.icon}" is not a valid step icon`
            );
          }
        }
      }

      if (
        !card.back.support_ladder ||
        !Array.isArray(card.back.support_ladder.steps) ||
        card.back.support_ladder.steps.length !== 3
      ) {
        errors.push(
          `${cardOwner}: back.support_ladder.steps must contain exactly 3 steps`
        );
      } else {
        for (let i = 0; i < card.back.support_ladder.steps.length; i++) {
          requireNonEmptyText(
            card.back.support_ladder.steps[i] ?? "",
            cardOwner,
            `back.support_ladder.steps[${i}]`,
            errors
          );
        }
      }

      const backTexts = [
        ...card.back.target_vocabulary,
        ...(card.back.pattern_chips?.flatMap((chip) => [
          chip?.role ?? "",
          chip?.pattern ?? "",
        ]) ?? []),
        card.back.main_dialogue,
        ...(Array.isArray(card.back.play_steps)
          ? card.back.play_steps.flatMap((step) => [
              step?.label ?? "",
              step?.prompt ?? "",
            ])
          : []),
        ...(card.back.support_ladder &&
        Array.isArray(card.back.support_ladder.steps)
          ? card.back.support_ladder.steps
          : []),
      ];
      if (
        backTexts.some((t) => typeof t === "string" && ARABIC_CHAR_RE.test(t))
      ) {
        errors.push(
          `Card "${card.card_id}": card back must be 100% English (found Arabic script)`
        );
      }

      if (card.teacher_sheet.prop_tag_ar !== undefined) {
        requireArabicText(
          card.teacher_sheet.prop_tag_ar,
          `Card "${card.card_id}"`,
          "teacher_sheet.prop_tag_ar",
          errors
        );
      }
    }

    if (unit.pacing) {
      const introduced = new Set<string>();
      for (const session of unit.pacing) {
        collectDanglingRefs(
          session.new_card_ids,
          cardIds,
          `Unit "${unit.unit_id}" pacing session ${session.session}`,
          "new_card_ids",
          errors
        );
        collectDanglingRefs(
          session.review_card_ids,
          cardIds,
          `Unit "${unit.unit_id}" pacing session ${session.session}`,
          "review_card_ids",
          errors
        );
        for (const id of session.new_card_ids) {
          introduced.add(id);
        }
      }
      for (const cardId of cardIds) {
        if (!introduced.has(cardId)) {
          errors.push(
            `Unit "${unit.unit_id}": pacing does not introduce card "${cardId}"`
          );
        }
      }
    }

    if (unit.unit_props !== undefined) {
      for (let i = 0; i < unit.unit_props.length; i++) {
        const prop = unit.unit_props[i];
        const prefix = `Unit "${unit.unit_id}" unit_props[${i}]`;
        requireNonEmptyText(prop.icon, prefix, "icon", errors);
        requireArabicText(prop.label_ar, prefix, "label_ar", errors);
        requireEnglishText(prop.label_en, prefix, "label_en", errors);
      }
    }
  }
}

function validateUnitMap(
  unitMap: CurriculumUnitMap,
  taxonomy: MasterCurriculumTaxonomy,
  units: EnglishUnit[],
  itemIds: Set<string>,
  levelIds: Set<string>,
  errors: string[]
): void {
  const itemById = new Map(taxonomy.items.map((item) => [item.id, item]));
  const levelRank = new Map(
    taxonomy.acquisition_levels.map((level, idx) => [level.id, idx])
  );
  const unitById = new Map(units.map((u) => [u.unit_id, u]));
  const seenUnitIds = new Set<string>();
  const coveredCategories = new Set<string>();

  for (const entry of unitMap.units) {
    const owner = `UnitMap "${entry.unit_id}"`;
    if (seenUnitIds.has(entry.unit_id)) {
      errors.push(`${owner}: duplicate unit_id`);
    }
    seenUnitIds.add(entry.unit_id);

    if (!levelIds.has(entry.level)) {
      errors.push(`${owner}: unknown level "${entry.level}"`);
    }
    requireEnglishText(entry.title ?? "", owner, "title", errors);
    requireArabicText(entry.title_ar ?? "", owner, "title_ar", errors);
    requireArabicText(entry.theme_ar ?? "", owner, "theme_ar", errors);

    if (entry.status !== "authored" && entry.status !== "planned") {
      errors.push(`${owner}: invalid status "${String(entry.status)}"`);
    }
    if (entry.status === "authored") {
      const authoredUnit = unitById.get(entry.unit_id);
      if (!authoredUnit) {
        errors.push(`${owner}: marked authored but missing from ENGLISH_UNITS`);
      } else {
        const mapRefs = new Set(entry.taxonomy_refs);
        for (const card of authoredUnit.cards) {
          for (const ref of card.taxonomy_refs) {
            if (!mapRefs.has(ref)) {
              errors.push(
                `${owner}: missing card taxonomy_ref "${ref}" from "${card.card_id}"`
              );
            }
          }
        }
      }
    }

    collectDanglingRefs(
      entry.taxonomy_refs,
      itemIds,
      owner,
      "taxonomy_refs",
      errors
    );

    const libs = new Set<EnglishLibraryId>();
    const entryLevelRank = levelRank.get(entry.level);
    for (const ref of entry.taxonomy_refs) {
      const item = itemById.get(ref);
      if (!item) continue;
      libs.add(item.library);
      coveredCategories.add(item.category);

      const itemLevelRank = levelRank.get(item.level);
      if (
        entryLevelRank !== undefined &&
        itemLevelRank !== undefined &&
        itemLevelRank > entryLevelRank
      ) {
        errors.push(
          `${owner}: item "${item.id}" (${item.level}) exceeds unit level "${entry.level}"`
        );
      }
    }
    for (const lib of LIBRARY_IDS) {
      if (!libs.has(lib)) {
        errors.push(`${owner}: must reference at least one "${lib}" item`);
      }
    }
  }

  const orderedEntries = [...unitMap.units].sort((a, b) => {
    const rankA = levelRank.get(a.level) ?? Number.MAX_SAFE_INTEGER;
    const rankB = levelRank.get(b.level) ?? Number.MAX_SAFE_INTEGER;
    if (rankA !== rankB) return rankA - rankB;
    return a.order - b.order;
  });

  const firstIntroducedUnitIdx = new Map<string, number>();
  orderedEntries.forEach((entry, idx) => {
    for (const ref of entry.taxonomy_refs) {
      if (!firstIntroducedUnitIdx.has(ref)) {
        firstIntroducedUnitIdx.set(ref, idx);
      }
    }
  });

  orderedEntries.forEach((entry, idx) => {
    const owner = `UnitMap "${entry.unit_id}"`;
    for (const ref of entry.taxonomy_refs) {
      const item = itemById.get(ref);
      if (!item) continue;
      for (const prereqId of item.prerequisites) {
        const prereqIdx = firstIntroducedUnitIdx.get(prereqId);
        if (prereqIdx === undefined || prereqIdx > idx) {
          errors.push(
            `${owner}: item "${item.id}" requires prerequisite "${prereqId}" before it is introduced`
          );
        }
      }
    }
  });

  for (const cat of getAllCategories(taxonomy)) {
    if (!coveredCategories.has(cat.id)) {
      errors.push(`UnitMap: category "${cat.id}" is not covered by any unit`);
    }
  }
}

/**
 * Validates the Master Curriculum Taxonomy, Curriculum Unit Map, and Unit card decks against
 * structural, referential, text-free front, and English-only back invariants.
 */
export function validateEnglishCatalog(
  taxonomy: MasterCurriculumTaxonomy = MASTER_TAXONOMY,
  units: EnglishUnit[] = ENGLISH_UNITS,
  unitMap: CurriculumUnitMap = CURRICULUM_UNIT_MAP
): CatalogValidationResult {
  const errors: string[] = [];
  const { itemIds, levelIds, cardTypes } = validateTaxonomy(taxonomy, errors);
  validateUnits(units, itemIds, levelIds, cardTypes, errors);
  validateUnitMap(unitMap, taxonomy, units, itemIds, levelIds, errors);
  return { valid: errors.length === 0, errors };
}

export interface UnitSpiralReviewGroup {
  sourceUnitId: string;
  sourceTitle: string;
  items: TaxonomyItem[];
}

export interface UnitOverviewSummary {
  cardShortLabels: Record<string, string>;
  spiralReviewGroups: UnitSpiralReviewGroup[];
  vocabulary: string[];
  patterns: string[];
  cardTypeCounts: Array<{
    type: EnglishCardType;
    label: string;
    count: number;
  }>;
}

/**
 * Derives human-readable card labels, cross-unit Spiral Review groups, and
 * language snapshot data for a Unit's dedicated Page 1 Teacher Sheet overview.
 */
export function getUnitOverviewSummary(
  unit: EnglishUnit,
  taxonomy: MasterCurriculumTaxonomy = MASTER_TAXONOMY,
  unitMap: CurriculumUnitMap = CURRICULUM_UNIT_MAP
): UnitOverviewSummary {
  const cardShortLabels: Record<string, string> = {};
  const vocabSet = new Set<string>();
  const patternSet = new Set<string>();
  const typeCounts = new Map<EnglishCardType, number>();
  const unitTaxonomyRefs = new Set<string>();

  for (const card of unit.cards) {
    const shortVocab = card.back.target_vocabulary.slice(0, 2).join(" / ");
    const fallbackPattern = card.back.pattern_chips?.[0]?.pattern ?? "";
    cardShortLabels[card.card_id] =
      shortVocab || fallbackPattern || card.card_id;

    for (const word of card.back.target_vocabulary) {
      vocabSet.add(word);
    }
    for (const chip of card.back.pattern_chips ?? []) {
      patternSet.add(chip.pattern);
    }
    for (const ref of card.taxonomy_refs) {
      unitTaxonomyRefs.add(ref);
    }
    typeCounts.set(card.card_type, (typeCounts.get(card.card_type) ?? 0) + 1);
  }

  // Fallback to language_structure taxonomy labels if a unit has few pattern_chips
  const localItemById = new Map(taxonomy.items.map((item) => [item.id, item]));
  if (patternSet.size === 0) {
    for (const ref of unitTaxonomyRefs) {
      const item = localItemById.get(ref);
      if (item?.library === "language_structure") {
        patternSet.add(item.label);
      }
    }
  }

  // Compute cross-unit Spiral Review: items used in this unit whose first
  // appearance in CURRICULUM_UNIT_MAP was in an earlier unit.
  const firstUnitForRef = new Map<string, CurriculumUnitMapEntry>();
  const currentIdx = unitMap.units.findIndex((u) => u.unit_id === unit.unit_id);
  const priorUnits = currentIdx > 0 ? unitMap.units.slice(0, currentIdx) : [];

  for (const prior of priorUnits) {
    for (const ref of prior.taxonomy_refs) {
      if (!firstUnitForRef.has(ref)) {
        firstUnitForRef.set(ref, prior);
      }
    }
  }

  const groupedBySource = new Map<string, UnitSpiralReviewGroup>();
  for (const ref of unitTaxonomyRefs) {
    const sourceEntry = firstUnitForRef.get(ref);
    const item = localItemById.get(ref);
    if (!sourceEntry || !item) continue;

    let group = groupedBySource.get(sourceEntry.unit_id);
    if (!group) {
      group = {
        sourceUnitId: sourceEntry.unit_id,
        sourceTitle: sourceEntry.title,
        items: [],
      };
      groupedBySource.set(sourceEntry.unit_id, group);
    }
    group.items.push(item);
  }

  const orderedCardTypes: EnglishCardType[] = [
    "vocabulary",
    "action_concept",
    "grammar_pattern",
    "situation",
    "conversation",
  ];
  const cardTypeCounts = orderedCardTypes
    .map((type) => ({
      type,
      label: CARD_TYPE_LABELS[type],
      count: typeCounts.get(type) ?? 0,
    }))
    .filter((entry) => entry.count > 0);

  return {
    cardShortLabels,
    spiralReviewGroups: [...groupedBySource.values()],
    vocabulary: [...vocabSet],
    patterns: [...patternSet],
    cardTypeCounts,
  };
}
