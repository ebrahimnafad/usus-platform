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
    if (!levelIds.has(unit.level)) {
      errors.push(`Unit "${unit.unit_id}": unknown level "${unit.level}"`);
    }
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
        if (card.front.image_prompt.trim().length === 0) {
          errors.push(
            `Card "${card.card_id}": front.image_prompt must not be empty`
          );
        }
        if (ARABIC_CHAR_RE.test(card.front.image_prompt)) {
          errors.push(
            `Card "${card.card_id}": front.image_prompt must not contain Arabic script`
          );
        }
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

      const backTexts = [
        ...card.back.target_vocabulary,
        card.back.main_dialogue,
        card.back.explore_and_discover,
        card.back.personal_connection,
        card.back.language_expansion,
        card.back.response_cues.silent_or_arabic,
        card.back.response_cues.single_word,
        card.back.response_cues.full_phrase,
      ];
      if (backTexts.some((t) => ARABIC_CHAR_RE.test(t))) {
        errors.push(
          `Card "${card.card_id}": card back must be 100% English (found Arabic script)`
        );
      }

      if (card.teacher_sheet.prop_tag_ar !== undefined) {
        if (card.teacher_sheet.prop_tag_ar.trim().length === 0) {
          errors.push(
            `Card "${card.card_id}": teacher_sheet.prop_tag_ar must not be empty`
          );
        } else if (!ARABIC_CHAR_RE.test(card.teacher_sheet.prop_tag_ar)) {
          errors.push(
            `Card "${card.card_id}": teacher_sheet.prop_tag_ar must contain Arabic script`
          );
        }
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
        if (prop.icon.trim().length === 0) {
          errors.push(`${prefix}: icon must not be empty`);
        }
        if (prop.label_ar.trim().length === 0) {
          errors.push(`${prefix}: label_ar must not be empty`);
        } else if (!ARABIC_CHAR_RE.test(prop.label_ar)) {
          errors.push(`${prefix}: label_ar must contain Arabic script`);
        }
        if (prop.label_en.trim().length === 0) {
          errors.push(`${prefix}: label_en must not be empty`);
        } else if (ARABIC_CHAR_RE.test(prop.label_en)) {
          errors.push(`${prefix}: label_en must not contain Arabic script`);
        }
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
