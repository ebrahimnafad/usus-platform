import taxonomyJson from "@/curriculum/english-taxonomy.json";
import pilotUnit1Json from "@/curriculum/english-pilot-unit-1.json";
import type {
  AcquisitionLevel,
  AcquisitionLevelId,
  CatalogValidationResult,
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

export const ENGLISH_UNITS: EnglishUnit[] = [PILOT_UNIT_1];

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

  return { itemIds, levelIds, cardTypes };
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
        requireNonEmptyText(
          card.back.support_ladder.silent_tip ?? "",
          cardOwner,
          "back.support_ladder.silent_tip",
          errors
        );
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
          ? [
              ...card.back.support_ladder.steps,
              card.back.support_ladder.silent_tip ?? "",
            ]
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

/**
 * Validates the Master Curriculum Taxonomy and Unit card decks against
 * structural, referential, text-free front, and English-only back invariants.
 */
export function validateEnglishCatalog(
  taxonomy: MasterCurriculumTaxonomy = MASTER_TAXONOMY,
  units: EnglishUnit[] = ENGLISH_UNITS
): CatalogValidationResult {
  const errors: string[] = [];
  const { itemIds, levelIds, cardTypes } = validateTaxonomy(taxonomy, errors);
  validateUnits(units, itemIds, levelIds, cardTypes, errors);
  return { valid: errors.length === 0, errors };
}
