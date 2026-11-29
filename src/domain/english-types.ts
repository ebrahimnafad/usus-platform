/**
 * Core domain types for Spoken English Acquisition (/english).
 * Canonical terminology is defined in GLOSSARY.md and ADR-0021.
 */

export type AcquisitionLevelId = "L1" | "L2" | "L3";

export type EnglishLibraryId =
  "vocabulary" | "language_structure" | "communication";

export type EnglishCardType =
  | "vocabulary"
  | "action_concept"
  | "grammar_pattern"
  | "situation"
  | "conversation";

export interface AcquisitionLevel {
  id: AcquisitionLevelId;
  name: string;
  name_ar: string;
  focus: string;
  focus_ar: string;
}

export interface TaxonomyCategory {
  id: string;
  name: string;
}

export interface TaxonomyItem {
  id: string;
  library: EnglishLibraryId;
  category: string;
  label: string;
  level: AcquisitionLevelId;
  recommended_card_type: EnglishCardType;
  prerequisites: string[];
  linked_structures: string[];
  expands_to: string[];
}

export interface MasterCurriculumTaxonomy {
  schema_version: string;
  title: string;
  dialect: string;
  age_band: string;
  acquisition_levels: AcquisitionLevel[];
  card_types: EnglishCardType[];
  libraries: Record<EnglishLibraryId, TaxonomyCategory[]>;
  items: TaxonomyItem[];
}

export interface TeachingCardFront {
  text_free: boolean;
  corner_id: string;
  illustration_brief: string;
  image_prompt?: string;
}

export interface TeachingCardPatternChip {
  role: string;
  pattern: string;
}

export type TeachingCardStepIcon =
  | "point"
  | "move"
  | "say"
  | "book"
  | "ball"
  | "switch"
  | "cup"
  | "apple"
  | "wave"
  | "chair";

export interface TeachingCardPlayStep {
  label: string;
  prompt: string;
  icon?: TeachingCardStepIcon;
}

export interface TeachingCardSupportLadder {
  steps: [string, string, string];
}

export interface TeachingCardBack {
  target_vocabulary: string[];
  pattern_chips?: TeachingCardPatternChip[];
  main_dialogue: string;
  play_steps: TeachingCardPlayStep[];
  support_ladder: TeachingCardSupportLadder;
  qr_target: string;
}

export interface TeachingCardTeacherSheet {
  ipa_american: string;
  audio_ref: string;
  prop_tag_ar?: string;
  tpr_and_props: string;
  teaching_notes: string;
  common_mistakes: string;
}

export interface TeachingCard {
  card_id: string;
  card_type: EnglishCardType;
  taxonomy_refs: string[];
  front: TeachingCardFront;
  back: TeachingCardBack;
  teacher_sheet: TeachingCardTeacherSheet;
}

export interface UnitPacingSession {
  session: number;
  title: string;
  title_ar: string;
  new_card_ids: string[];
  review_card_ids: string[];
  focus_ar: string;
}

export interface ResolvedCardTaxonomyLinks {
  prerequisites: TaxonomyItem[];
  linked_structures: TaxonomyItem[];
  expands_to: TaxonomyItem[];
}

export interface UnitPropItem {
  icon: string;
  label_ar: string;
  label_en: string;
}

export interface EnglishUnit {
  unit_id: string;
  level: AcquisitionLevelId;
  title: string;
  title_ar: string;
  description_ar: string;
  card_size: string;
  print_layout: string;
  teacher_sheet_size: string;
  pacing?: UnitPacingSession[];
  unit_props?: UnitPropItem[];
  cards: TeachingCard[];
}

export interface CatalogValidationResult {
  valid: boolean;
  errors: string[];
}

export type CurriculumUnitStatus = "authored" | "planned";

export interface CurriculumUnitMapEntry {
  unit_id: string;
  level: AcquisitionLevelId;
  order: number;
  title: string;
  title_ar: string;
  theme_ar: string;
  status: CurriculumUnitStatus;
  taxonomy_refs: string[];
}

export interface CurriculumUnitMap {
  schema_version: string;
  units: CurriculumUnitMapEntry[];
}
