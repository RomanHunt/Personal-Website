/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */

export interface AccountEmailReturn {
    responseMessage: string | null;
}


/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */

export interface AccountEmailSubmit {
    email: string | null;
    forgotPassword: boolean;
    accountActivation: boolean;
}


/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */

export interface ActivateAccountReturn {
    responseMessage: string | null;
}


/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */

export interface ChangePasswordReturn {
    responseMessage: string | null;
}


/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */

export interface ChangePasswordSubmit {
    token: string | null;
    password: string | null;
}


/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */

export interface ChatFolderSummary {
    folderId: number | null;
    folderName: string | null;
}


/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */

export interface ChatMessage {
    id: number;
    text: string | null;
    userName: string | null;
    lastUpdated: Date;
    userId: number;
}


/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */

export interface ChatSummary {
    chatId: number | null;
    messageCount: number;
    lastUpdated: Date;
    chatName: string | null;
}


/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */

export interface CreateChatFolderSubmit {
    chatName: string | null;
    parentFolderId: number | null;
    isPublic: boolean;
    allowedUserIds: number[];
    userId: number;
}


/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */

export interface CreateChatMessageSubmit {
    userId: number;
    chatMessageId: number | null;
    chatMessageText: string | null;
    chatId: number;
    pageNumber: number;
}


/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */

export interface CreateChatReturn {
    id: number;
    chatName: string | null;
}


/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */

export interface CreateChatSubmit {
    chatName: string | null;
    parentFolderId: number | null;
    isPublic: boolean;
    allowedUserIds: number[];
    userId: number;
}


/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */


export interface GetChatFolderReturn {
    chatFolders: ChatFolderSummary[];
    chats: ChatSummary[];
    chatFolderName: string | null;
    chatFolderId: number;
    parentChatFolderId: number | null;
}


/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */


export interface GetChatFolderRoot {
    rootChatFolder: GetChatFolderReturn | null;
    userIds: UserSummary[];
}


/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */

export interface GetChatFolderSubmit {
    chatFolderId: number | null;
    userId: number | null;
}


/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */


export interface GetChatReturn {
    id: number;
    messages: ChatMessage[];
    chatName: string | null;
    totalMessages: number;
}


/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */

export interface GetChatSubmit {
    chatId: number;
    userId: number;
    pageNumber: number;
}


/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */

export interface KeyValue {
    id: number;
    name: string | null;
}


/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */

export interface LoginReturn {
    userId: string | null;
    userName: string | null;
    responseMessage: string | null;
    successful: boolean;
}


/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */

export interface LoginSubmit {
    userName: string | null;
    password: string | null;
}


/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */

export interface NewUserReturn {
    responseMessage: string | null;
    successful: boolean;
}


/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */

export interface NewUserSubmit {
    userName: string | null;
    email: string | null;
    password: string | null;
}


/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */

export interface SetAvatarReturn {
    responseMessage: string | null;
    successful: boolean;
}


/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */


export interface SetImageReturn {
    responseMessage: string | null;
    successful: boolean;
    image: KeyValue | null;
}


/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */

export enum TabletopCharacterCategory {
    Physical = 0,
    Mental = 1,
    Social = 2,
}


/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */


export interface TabletopCharacterDetail {
    id: number | null;
    name: string | null;
    playerId: number | null;
    species: string | null;
    isMale: boolean;
    age: string | null;
    level: number;
    strength: number;
    dexterity: number;
    vitality: number;
    logic: number;
    wit: number;
    willpower: number;
    charisma: number;
    resolution: number;
    empathy: number;
    physicalPool: number;
    mentalPool: number;
    socialPool: number;
    physicalPoolMax: number;
    mentalPoolMax: number;
    socialPoolMax: number;
    templateIds: number[];
    archetypes: string[];
    positivePhysicalTraits: string[];
    negativePhysicalTraits: string[];
    positiveMentalTraits: string[];
    negativeMentalTraits: string[];
    positiveSocialTraits: string[];
    negativeSocialTraits: string[];
    powerIds: number[];
    factionIds: number[];
    skillIds: number[];
    inspiration: number;
    items: TabletopCharacterItem[];
    specialPools: TabletopCharacterSpecialPool[];
    physicalSkills: TabletopCharacterSkill[];
    mentalSkills: TabletopCharacterSkill[];
    socialSkills: TabletopCharacterSkill[];
    physicalStressLethal: number;
    physicalStressNonlethal: number;
    mentalStressLethal: number;
    mentalStressNonlethal: number;
    socialStressLethal: number;
    socialStressNonlethal: number;
    physicalEffects: TabletopCharacterEffect[];
    mentalEffects: TabletopCharacterEffect[];
    socialEffects: TabletopCharacterEffect[];
    physicalPointsPerLevel: number;
    socialPointsPerLevel: number;
    mentalPointsPerLevel: number;
    notes: string | null;
    currentUserId: number;
    bonusCategoryId: number;
}


/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */

export enum TabletopCharacterEffectDurationUnit {
    Round = 0,
    Hour = 1,
    Day = 2,
    Session = 3,
}


/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */

export interface TabletopCharacterEffect {
    name: string | null;
    description: string | null;
    duration: number;
    durationUnitId: number;
}


/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */

export interface TabletopCharacterItem {
    name: string | null;
    notes: string | null;
    quantity: number;
}


/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */

export interface TabletopCharacterListQuery {
    sortDescending: boolean;
    pageNumber: number;
    sortBy: string | null;
    nameFilter: string | null;
}


/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */


export interface TabletopCharacterList {
    characters: TabletopCharacterSummary[];
    totalCharacters: number;
}


/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */

export enum TabletopCharacterPowerSource {
    Mundane = 0,
    Other = 1,
    Amber = 2,
    Amethyst = 3,
    Andarra = 4,
    Diamond = 5,
    Emerald = 6,
    Ruby = 7,
    Sapphire = 8,
    Arcane = 9,
    Spirit = 10,
    Thelemics = 11,
    Therianthropy = 12,
    Vampirism = 13,
}


/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */


export interface TabletopCharacterSave {
    errorMessage: string | null;
    detail: TabletopCharacterDetail | null;
}


/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */


export interface TabletopCharacterSheetCharacters {
    characters: KeyValue[];
}


/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */


export interface TabletopCharacterSheet {
    id: number | null;
    name: string | null;
    species: string | null;
    isMale: boolean;
    age: string | null;
    level: number;
    strength: number;
    dexterity: number;
    vitality: number;
    logic: number;
    wit: number;
    willpower: number;
    charisma: number;
    resolution: number;
    empathy: number;
    physicalPool: number;
    mentalPool: number;
    socialPool: number;
    physicalPoolMax: number;
    mentalPoolMax: number;
    socialPoolMax: number;
    archetypes: string[];
    positivePhysicalTraits: string[];
    negativePhysicalTraits: string[];
    positiveMentalTraits: string[];
    negativeMentalTraits: string[];
    positiveSocialTraits: string[];
    negativeSocialTraits: string[];
    inspiration: number;
    items: TabletopCharacterItem[];
    specialPools: TabletopCharacterSpecialPool[];
    physicalSkills: TabletopCharacterSkill[];
    mentalSkills: TabletopCharacterSkill[];
    socialSkills: TabletopCharacterSkill[];
    physicalStressLethal: number;
    physicalStressNonlethal: number;
    mentalStressLethal: number;
    mentalStressNonlethal: number;
    socialStressLethal: number;
    socialStressNonlethal: number;
    physicalEffects: TabletopCharacterEffect[];
    mentalEffects: TabletopCharacterEffect[];
    socialEffects: TabletopCharacterEffect[];
    factions: string[];
    images: string[];
    templates: string[];
    powers: TabletopPower[];
    skills: TabletopCharacterSkill[];
}


/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */

export enum TabletopCharacterSkillLevel {
    General = 0,
    Specialization = 1,
    Expertise = 2,
    Method = 3,
}


/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */

export interface TabletopCharacterSkill {
    id: number | null;
    name: string | null;
    childSkills: TabletopCharacterSkill[];
    parentId: number | null;
    levelId: number;
    description: string | null;
    categoryId: number;
    characterCount: number;
}


/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */

export class TabletopCharacterSpecialPool {
    name: string | null;
    typeId: number;
    currentValue: number;
    maxValue: number;
}


/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */

export interface TabletopCharacterSpeciesCategory {
    categoryName: string | null;
    species: string[];
    description: string | null;
}


/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */

export interface TabletopCharacterSummary {
    id: number;
    name: string | null;
    playerName: string | null;
    createdOn: Date;
    species: string | null;
    gender: string | null;
    age: string | null;
    level: number;
    strength: number;
    dexterity: number;
    vitality: number;
    logic: number;
    wit: number;
    willpower: number;
    charisma: number;
    resolution: number;
    empathy: number;
}


/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */

export enum TabletopCharacterTemplate {
    Amber = 0,
    AmberPure = 1,
    Amethyst = 2,
    AmethystPure = 3,
    Andarra = 4,
    AndarraPure = 5,
    Diamond = 6,
    DiamondPure = 7,
    Emerald = 8,
    EmeraldPure = 9,
    Ruby = 10,
    RubyPure = 11,
    Sapphire = 12,
    Arcanist = 13,
    Psychic = 14,
    Thelemar = 15,
    Therianthrope = 16,
    Vampire = 17,
}


/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */


export interface TabletopCharacterView {
    detail: TabletopCharacterDetail | null;
    factions: TabletopFaction[];
    users: KeyValue[];
    species: TabletopCharacterSpeciesCategory[];
    powers: TabletopPower[];
    skills: TabletopCharacterSkill[];
    templates: KeyValue[];
    images: KeyValue[];
}


/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */


export interface TabletopCharactersList {
    characters: TabletopCharacterSummary[];
}


/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */

export interface TabletopFaction {
    id: number | null;
    name: string | null;
    description: string | null;
    characterCount: number;
}


/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */

export interface TabletopImageUpdate {
    errorMessage: string | null;
    successful: boolean;
}


/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */

export interface TabletopPower {
    id: number | null;
    name: string | null;
    description: string | null;
    passiveEffect: string | null;
    activeEffect: string | null;
    freeEffect: string | null;
    tabletopCharacterCategoryId: number;
    tabletopCharacterPowerSourceId: number;
    characterCount: number;
    tier: number;
}


/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */


export interface TabletopSettingsDetail {
    factions: TabletopFaction[];
    powers: TabletopPower[];
    skills: TabletopCharacterSkill[];
    userId: number | null;
}


/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */


export interface TabletopSettingsSave {
    errorMessage: string | null;
    detail: TabletopSettingsDetail | null;
}


/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */


export interface TabletopSettingsView {
    detail: TabletopSettingsDetail | null;
}


/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */


export interface TestClass {
    objects: TestObj[];
}


/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */

export interface TestObj {
    title: string | null;
    description: string | null;
}


/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */

export interface UserSettingsSubmitResult {
    successful: boolean;
    errorMessage: string | null;
}


/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */

export interface UserSettingsSubmit {
    userId: number;
    name: string | null;
}


/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */

export interface UserSettings {
    userId: number;
    name: string | null;
    avatar: string | null;
}


/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */

export interface UserSummary {
    userId: number;
    name: string | null;
    avatar: string | null;
}


