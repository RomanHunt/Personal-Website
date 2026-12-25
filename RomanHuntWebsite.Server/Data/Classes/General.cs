using HandlebarsDotNet.MemberAccessors.EnumerableAccessors;
using Microsoft.EntityFrameworkCore.Diagnostics;
using RomanHuntWebsite.Server.Data.Models;
using System.ComponentModel.DataAnnotations;
using TypeGen.Core.TypeAnnotations;

namespace RomanHuntWebsite.Server.General
{
    [ExportTsInterface]
    public class KeyValue
    {
        public int Id { get; set; }
        public string? Name { get; set; }
    }

    [ExportTsInterface]
    public class TestClass
    {
        public List<TestObj> Objects { get; set; }
        public TestClass()
        {
            this.Objects = new List<TestObj>();
        }
    }

    [ExportTsInterface]
    public class TestObj
    {
        public string? Title { get; set; }
        public string? Description { get; set; }
    }

    [ExportTsInterface]
    public class NewUserSubmit
    {
        public string? UserName { get; set; }
        public string? Email { get; set; }
        public string? Password { get; set; }
    }

    [ExportTsInterface]
    public class NewUserReturn
    {
        public string? ResponseMessage { get; set; }
        public bool Successful { get; set; }
    }

    [ExportTsInterface]
    public class LoginSubmit
    {
        public string? UserName { get; set; }
        public string? Password { get; set; }
    }

    [ExportTsInterface]
    public class LoginReturn
    {
        public string? UserId { get; set; }
        public string? UserName { get; set; }
        public string? ResponseMessage { get; set; }
        public bool Successful { get; set; }
    }

    [ExportTsInterface]
    public class AccountEmailSubmit
    {
        public string? Email { get; set; }
        public bool ForgotPassword { get; set; }
        public bool AccountActivation { get; set; }
    }

    [ExportTsInterface]
    public class AccountEmailReturn
    {
        public string? ResponseMessage { get; set; }
    }

    [ExportTsInterface]
    public class ChangePasswordSubmit
    {
        public string? Token { get; set; }
        public string? Password { get; set; }
    }

    [ExportTsInterface]
    public class ChangePasswordReturn
    {
        public string? ResponseMessage { get; set; }
    }

    [ExportTsInterface]
    public class ActivateAccountReturn
    {
        public string? ResponseMessage { get; set; }
    }

    [ExportTsInterface]
    public class GetChatFolderSubmit
    {
        public int? ChatFolderId { get; set; }
        public int? UserId { get; set; }
    }

    [ExportTsInterface]
    public class GetChatFolderReturn
    {
        public List<ChatFolderSummary> ChatFolders { get; set; }
        public List<ChatSummary> Chats { get; set; }
        public string? ChatFolderName { get; set; }
        public int ChatFolderId { get; set; }
        public int? ParentChatFolderId { get; set; }
        public GetChatFolderReturn()
        {
            this.ChatFolders = new List<ChatFolderSummary>();
            this.Chats = new List<ChatSummary>();
        }
    }

    [ExportTsInterface]
    public class CreateChatFolderSubmit
    {
        public string? ChatName { get; set; }
        public int? ParentFolderId { get; set; }
        public bool IsPublic { get; set; }
        public List<int> AllowedUserIds { get; set; }
        public int UserId { get; set; }
        public CreateChatFolderSubmit()
        {
            this.AllowedUserIds = new List<int>();
        }
    }
  
    [ExportTsInterface]
    public class ChatFolderSummary
    {
        public int? FolderId { get; set; }
        public string? FolderName { get; set; }
    }

    [ExportTsInterface]
    public class ChatSummary
    {
        public int? ChatId { get; set; }
        public int MessageCount { get; set; }
        public DateTime LastUpdated { get; set; }
        public string? ChatName { get; set; }
    }

    [ExportTsInterface]
    public class ChatMessage
    {
        public int Id { get; set; }
        public string? Text { get; set; }
        public string? UserName { get; set; }
        public DateTime LastUpdated { get; set; }
        public int UserId { get; set; }
    }

    [ExportTsInterface]
    public class CreateChatSubmit
    {
        public string? ChatName { get; set; }
        public int? ParentFolderId { get; set; }
        public bool IsPublic { get; set; }
        public List<int> AllowedUserIds { get; set; }
        public int UserId { get; set; }
        public CreateChatSubmit()
        {
            this.AllowedUserIds = new List<int>();
        }
    }

    [ExportTsInterface]
    public class CreateChatReturn
    {
        public int Id { get; set; }
        public string? ChatName { get; set; }
    }

    [ExportTsInterface]
    public class GetChatSubmit
    {
        public int ChatId { get; set; }
        public int UserId { get; set; }
        public int PageNumber { get; set; }
    }

    [ExportTsInterface]
    public class GetChatReturn
    {
        public int Id { get; set; }
        public List<ChatMessage> Messages { get; set; }
        public string? ChatName { get; set; }
        public int TotalMessages { get; set; }

        public GetChatReturn()
        {
            Messages = new List<ChatMessage>();
        }
    }

    [ExportTsInterface]
    public class CreateChatMessageSubmit
    {
        public int UserId { get; set; }
        public int? ChatMessageId { get; set; }
        public string? ChatMessageText { get; set; }
        public int ChatId { get; set; }
        public int PageNumber { get; set; }
    }

    [ExportTsInterface]
    public class GetChatFolderRoot
    {
        public GetChatFolderReturn? RootChatFolder { get; set; }
        public List<UserSummary> UserIds { get; set; }

        public GetChatFolderRoot()
        {
            this.UserIds = new List<UserSummary>();
        }
    }

    // Use Chat Detail for return

    [ExportTsInterface]
    public class SetAvatarReturn
    {
        public string? ResponseMessage { get; set; }
        public bool Successful { get; set; }
    }

    [ExportTsInterface]
    public class SetImageReturn
    {
        public string? ResponseMessage { get; set; }
        public bool Successful { get; set; }
        public KeyValue? Image { get; set; }
    }

    [ExportTsInterface]
    public class UserSummary
    {
       public int UserId { get; set; }
       public string? Name { get; set; }
       public string? Avatar { get; set; }
    }

    [ExportTsInterface]
    public class UserSettings
    {
        public int UserId { get; set; }
        public string? Name { get; set; }
        public string? Avatar { get; set; }
    }

    [ExportTsInterface]
    public class UserSettingsSubmit
    {
        public int UserId { get; set; }
        public string? Name { get; set; }
    }

    [ExportTsInterface]
    public class UserSettingsSubmitResult
    {
        public bool Successful { get; set; }
        public string? ErrorMessage { get; set; }
    }

    [ExportTsInterface]
    public class TabletopCharactersList
    {
        public List<TabletopCharacterSummary> Characters { get; set; }
        public TabletopCharactersList()
        {
            this.Characters = new List<TabletopCharacterSummary>();
        }
    }

    [ExportTsInterface]
    public class TabletopCharacterListQuery
    {
        public bool SortDescending { get; set; }
        public int PageNumber { get; set; }
        public string? SortBy { get; set; }
        public string? NameFilter { get; set; }
    }

    [ExportTsInterface]
    public class TabletopCharacterList
    {
        public List<TabletopCharacterSummary> Characters { get; set; }
        public int TotalCharacters { get; set; }

        public TabletopCharacterList()
        {
            this.Characters = new List<TabletopCharacterSummary>();
        }
    }

    [ExportTsInterface]
    public class TabletopCharacterSummary
    {
        public int Id { get; set; }
        public string? Name { get; set; }
        public string? PlayerName { get; set; }
        public DateTime CreatedOn { get; set; }
        public string? Species { get; set; }
        public string? Gender { get; set; }
        public string? Age { get; set; }
        public int Level { get; set; }
        public int Strength { get; set; }
        public int Dexterity { get; set; }
        public int Vitality { get; set; }
        public int Logic { get; set; }
        public int Wit { get; set; }
        public int Willpower { get; set; }
        public int Charisma { get; set; }
        public int Resolution { get; set; }
        public int Empathy { get; set; }

    }

    [ExportTsInterface]
    public class TabletopCharacterSheetCharacters
    {
        public List<General.KeyValue> Characters { get; set; } = new List<General.KeyValue>();
    }

    [ExportTsInterface]
    public class TabletopCharacterSheet
    {
        public int? Id { get; set; }
        public string? Name { get; set; }
        public string? Species { get; set; }
        public bool IsMale { get; set; }
        public string? Age { get; set; }
        public int Level { get; set; }
        public int Strength { get; set; }
        public int Dexterity { get; set; }
        public int Vitality { get; set; }
        public int Logic { get; set; }
        public int Wit { get; set; }
        public int Willpower { get; set; }
        public int Charisma { get; set; }
        public int Resolution { get; set; }
        public int Empathy { get; set; }
        public int PhysicalPool { get; set; }
        public int MentalPool { get; set; }
        public int SocialPool { get; set; }
        public int PhysicalPoolMax { get; set; }
        public int MentalPoolMax { get; set; }
        public int SocialPoolMax { get; set; }
        public List<string> Archetypes { get; set; }
        public List<string> PositivePhysicalTraits { get; set; }
        public List<string> NegativePhysicalTraits { get; set; }
        public List<string> PositiveMentalTraits { get; set; }
        public List<string> NegativeMentalTraits { get; set; }
        public List<string> PositiveSocialTraits { get; set; }
        public List<string> NegativeSocialTraits { get; set; }
        public int Inspiration { get; set; }
        public List<TabletopCharacterItem> Items { get; set; }
        public List<General.TabletopCharacterSpecialPool> SpecialPools { get; set; }
        public List<TabletopCharacterSkill> PhysicalSkills { get; set; }
        public List<TabletopCharacterSkill> MentalSkills { get; set; }
        public List<TabletopCharacterSkill> SocialSkills { get; set; }
        public int PhysicalStressLethal { get; set; }
        public int PhysicalStressNonlethal { get; set; }
        public int MentalStressLethal { get; set; }
        public int MentalStressNonlethal { get; set; }
        public int SocialStressLethal { get; set; }
        public int SocialStressNonlethal { get; set; }
        public List<TabletopCharacterEffect> PhysicalEffects { get; set; }
        public List<TabletopCharacterEffect> MentalEffects { get; set; }
        public List<TabletopCharacterEffect> SocialEffects { get; set; }
        public List<string> Factions { get; set; }
        public List<string> Images { get; set; }
        public List<string> Templates { get; set; }
        public List<TabletopPower> Powers { get; set; }
        public List<TabletopCharacterSkill> Skills { get; set; }

        public TabletopCharacterSheet()
        {
            this.NegativeMentalTraits = new List<string>();
            this.NegativePhysicalTraits = new List<string>();
            this.NegativeSocialTraits = new List<string>();
            this.PositiveMentalTraits = new List<string>();
            this.PositiveSocialTraits = new List<string>();
            this.PositivePhysicalTraits = new List<string>();
            this.Archetypes = new List<string>();
            this.Factions = new List<string>();
            this.Images = new List<string>();
            this.Powers = new List<TabletopPower>();
            this.Skills = new List<TabletopCharacterSkill>();
            this.Templates = new List<string>();
            this.PhysicalEffects = new List<TabletopCharacterEffect>();
            this.MentalEffects = new List<TabletopCharacterEffect>();
            this.SocialEffects = new List<TabletopCharacterEffect>();
            this.PhysicalSkills = new List<TabletopCharacterSkill>();
            this.MentalSkills = new List<TabletopCharacterSkill>();
            this.SocialSkills = new List<TabletopCharacterSkill>();
            this.Items = new List<TabletopCharacterItem>();
            this.SpecialPools = new List<TabletopCharacterSpecialPool>();
        }
    }


    [ExportTsInterface]
    public class TabletopCharacterView
    {
        public TabletopCharacterDetail? Detail { get; set; }
        public List<TabletopFaction> Factions { get; set; }
        public List<General.KeyValue> Users { get; set; }
        public List<TabletopCharacterSpeciesCategory> Species { get; set; }
        public List<TabletopPower> Powers { get; set; }
        public List<TabletopCharacterSkill> Skills { get; set; }
        public List<General.KeyValue> Templates { get; set; }
        public List<General.KeyValue> Images { get; set; }

        public TabletopCharacterView()
        {
            this.Factions = new List<TabletopFaction>();
            this.Users = new List<General.KeyValue>();
            this.Species = new List<TabletopCharacterSpeciesCategory>();
            this.Powers = new List<TabletopPower>();
            this.Skills = new List<TabletopCharacterSkill>();
            this.Templates = new List<KeyValue>();
            this.Images = new List<KeyValue>();
        }
    }

    [ExportTsInterface]
    public class TabletopCharacterSpeciesCategory
    {
        public string? CategoryName { get; set; }
        public List<string> Species { get; set; }
        public string? Description { get; set; }

        public TabletopCharacterSpeciesCategory()
        {
            this.Species = new List<string>();
        }
    }

    [ExportTsInterface]
    public class TabletopCharacterDetail
    {
        public int? Id { get; set; }
        public string? Name { get; set; }
        public int? PlayerId { get; set; }
        public string? Species { get; set; }
        public bool IsMale { get; set; }
        public string? Age { get; set; }
        public int Level { get; set; }
        public int Strength { get; set; }
        public int Dexterity { get; set; }
        public int Vitality { get; set; }
        public int Logic { get; set; }
        public int Wit { get; set; }
        public int Willpower { get; set; }
        public int Charisma { get; set; }
        public int Resolution { get; set; }
        public int Empathy { get; set; }
        public int PhysicalPool { get; set; }
        public int MentalPool { get; set; }
        public int SocialPool { get; set; }
        public int PhysicalPoolMax { get; set; }
        public int MentalPoolMax { get; set; }
        public int SocialPoolMax { get; set; }
        public List<int> TemplateIds { get; set; }
        public List<string> Archetypes { get; set; }
        public List<string> PositivePhysicalTraits { get; set; }
        public List<string> NegativePhysicalTraits { get; set; }
        public List<string> PositiveMentalTraits { get; set; }
        public List<string> NegativeMentalTraits { get; set; }
        public List<string> PositiveSocialTraits { get; set; }
        public List<string> NegativeSocialTraits { get; set; }
        public List<int> PowerIds { get; set; }
        public List<int> FactionIds { get; set; }
        public List<int> SkillIds { get; set; }
        public int Inspiration { get; set; }
        public List<TabletopCharacterItem> Items { get; set; }
        public List<General.TabletopCharacterSpecialPool> SpecialPools { get; set; }
        public List<TabletopCharacterSkill> PhysicalSkills { get; set; }
        public List<TabletopCharacterSkill> MentalSkills { get; set; }
        public List<TabletopCharacterSkill> SocialSkills { get; set; }
        public int PhysicalStressLethal { get; set; }
        public int PhysicalStressNonlethal { get; set; }
        public int MentalStressLethal { get; set; }
        public int MentalStressNonlethal { get; set; }
        public int SocialStressLethal { get; set; }
        public int SocialStressNonlethal { get; set; }
        public List<TabletopCharacterEffect> PhysicalEffects { get; set; }
        public List<TabletopCharacterEffect> MentalEffects { get; set; }
        public List<TabletopCharacterEffect> SocialEffects { get; set; }
        public int PhysicalPointsPerLevel { get; set; }
        public int SocialPointsPerLevel { get; set; }
        public int MentalPointsPerLevel { get; set; }
        public string? Notes { get; set; }
        public int CurrentUserId { get; set; }
        public int BonusCategoryId { get; set; }

        public TabletopCharacterDetail()
        {
            this.PhysicalEffects = new List<TabletopCharacterEffect>();
            this.MentalEffects = new List<TabletopCharacterEffect>();
            this.SocialEffects = new List<TabletopCharacterEffect>();
            this.PhysicalSkills = new List<TabletopCharacterSkill>();
            this.MentalSkills = new List<TabletopCharacterSkill>();
            this.SocialSkills = new List<TabletopCharacterSkill>();
            this.Items = new List<TabletopCharacterItem>();
            this.SpecialPools = new List<TabletopCharacterSpecialPool>();
            this.TemplateIds = new List<int>();
            this.NegativeMentalTraits = new List<string>();
            this.NegativePhysicalTraits = new List<string>();
            this.NegativeSocialTraits = new List<string>();
            this.PositiveMentalTraits = new List<string>();
            this.PositiveSocialTraits = new List<string>();
            this.PositivePhysicalTraits = new List<string>();
            this.Archetypes = new List<string>();
            this.PowerIds = new List<int>();
            this.FactionIds = new List<int>();
            this.SkillIds = new List<int>();
        }

    }

    public class TabletopCharacterSpecialPoolWrapper
    {
        public List<General.TabletopCharacterSpecialPool> Pools { get; set; }

        public TabletopCharacterSpecialPoolWrapper()
        {
            this.Pools = new List<General.TabletopCharacterSpecialPool>();
        }
    }

    public class TabletopCharacterSpecialPool
    {
        public string? Name { get; set; }
        public int TypeId { get; set; }
        public int CurrentValue { get; set; }
        public int MaxValue { get; set; }
    }


    [ExportTsInterface]
    public class TabletopCharacterItem
    {
        public string? Name { get; set; }
        public string? Notes { get; set; }
        public int Quantity { get; set; }
    }

    public class TabletopCharacterItemWrapper
    {
        public List<TabletopCharacterItem> Items { get; set; }

        public TabletopCharacterItemWrapper()
        {
            this.Items = new List<TabletopCharacterItem>();
        }
    }


    [ExportTsInterface]
    public class TabletopFaction
    {

        public int? Id { get; set; }
        public string? Name { get; set; }
        public string? Description { get; set; }
        public int CharacterCount { get; set; }
    }

    /*
    [ExportTsInterface]
    public class TabletopCharacterFaction
    {
        public int FactionId { get; set; }
        public string? FactionName { get; set; }       
        public string? Notes { get; set; }
    }
    */
    public class TabletopCharacterFactionWrapper
    {
        public List<TabletopCharacterFaction> Factions { get; set; }
        public TabletopCharacterFactionWrapper()
        {
            this.Factions = new List<TabletopCharacterFaction>();
        }
    }

    [ExportTsInterface]
    public class TabletopCharacterSkill
    {
        public int? Id { get; set; }
        public string? Name { get; set; }
        public List<TabletopCharacterSkill> ChildSkills { get; set; }
        public int? ParentId { get; set; }
        public int LevelId { get; set; }
        public string? Description { get; set; }
        public int CategoryId { get; set; }
        public int CharacterCount { get; set; }

        public TabletopCharacterSkill()
        {
            this.ChildSkills = new List<TabletopCharacterSkill>();
        }
    }

    [ExportTsInterface]
    public class TabletopCharacterEffect
    {
        public string? Name { get; set; }
        public string? Description { get; set; }
        public int Duration { get; set; }
        public int DurationUnitId { get; set; }
    }

    public class TabletopCharacterEffectWrapper
    {
        public List<TabletopCharacterEffect> Effects { get; set; }

        public TabletopCharacterEffectWrapper()
        {
            this.Effects = new List<TabletopCharacterEffect>();
        }
    }

    [ExportTsInterface]
    public class TabletopCharacterSave
    {
        public string? ErrorMessage { get; set; }
        public TabletopCharacterDetail? Detail { get; set; }
    }

    [ExportTsInterface]
    public class TabletopPower
    {
        public int? Id { get; set; }
        public string? Name { get; set; }
        public string? Description { get; set; }
        public string? PassiveEffect { get; set; }
        public string? ActiveEffect { get; set; }
        public string? FreeEffect { get; set; }
        public int TabletopCharacterCategoryId { get; set; }
        public int TabletopCharacterPowerSourceId { get; set; }
        public int CharacterCount { get; set; }
        public int Tier { get; set; }
    }

    [ExportTsInterface]
    public class TabletopSettingsView
    {
        public TabletopSettingsDetail? Detail { get; set; }
    }

    [ExportTsInterface]
    public class TabletopSettingsDetail
    {
        public List<TabletopFaction> Factions { get; set; }
        public List<TabletopPower> Powers { get; set; }
        public List<TabletopCharacterSkill> Skills { get; set; }
        public int? UserId { get; set; }

        public TabletopSettingsDetail()
        {
            this.Factions = new List<TabletopFaction>();
            this.Powers = new List<TabletopPower>();
            this.Skills = new List<TabletopCharacterSkill>();
        }
    }

    [ExportTsInterface]
    public class TabletopSettingsSave
    {
        public string? ErrorMessage { get; set; }
        public TabletopSettingsDetail? Detail { get; set; }
    }

    public class ImageFtpSettings
    {
        public string Host { get; set; } = string.Empty;
        public int Port { get; set; } = 21;
        public string Username { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
        public string BaseDirectory { get; set; } = "/";
        public string PublicBaseUrl { get; set; } = string.Empty;
    }

    [ExportTsInterface]
    public class TabletopImageUpdate
    {
        public string? ErrorMessage { get; set; }
        public bool Successful { get; set; }
    }
}