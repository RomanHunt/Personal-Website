using RomanHuntWebsite.Server.General;
using System.Collections;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace RomanHuntWebsite.Server.Data.Models
{
    [Table("ProjectItems")] // Maps this class explicitly to a MySQL table
    public class ProjectItem
    {
        [Key] // Defines this property as the Primary Key
        public int Id { get; set; }

        [Required]
        [MaxLength(150)]
        public string Title { get; set; } = string.Empty;

        [Required]
        [MaxLength(1000)]
        public string Description { get; set; } = string.Empty;

        [MaxLength(255)]
        public string? ImageUrl { get; set; }

        [MaxLength(255)]
        public string? ProjectUrl { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }

    [Table("Users")] // Maps this class explicitly to a MySQL table
    public class User
    {
        [Key] // Defines this property as the Primary Key
        public int Id { get; set; }

        [Required]
        [MaxLength(300)]
        public string Email { get; set; } = string.Empty;

        [Required]
        [Column("Password_Hash")]
        public string PasswordHash { get; set; } = string.Empty;

        [MaxLength(300)]
        public string Username { get; set; } = string.Empty;

        public bool IsActive { get; set; }

        [Column("Date_Created")]
        public DateTime DateCreated { get; set; } = DateTime.UtcNow;

        public ICollection<PasswordResetToken> PasswordResetTokens { get; set; } = new List<PasswordResetToken>();
        public ICollection<ChatFolderPermission> ChatFolderPermissions { get; set; } = new List<ChatFolderPermission>();
        public ICollection<ChatMessage> ChatMessages { get; set; } = new List<ChatMessage>();
        public ICollection<ChatPermission> ChatPermissions { get; set; } = new List<ChatPermission>();
        public ICollection<TabletopPower> TabletopPowers { get; set; } = new List<TabletopPower>();

        public ICollection<TabletopCharacter> TabletopCharacterPlayers { get; set; } = new List<TabletopCharacter>();
        public ICollection<TabletopCharacter> TabletopCharacterCreates { get; set; } = new List<TabletopCharacter>();
        public ICollection<TabletopCharacter> TabletopCharacterUpdates { get; set; } = new List<TabletopCharacter>();
        public ICollection<TabletopFaction> TabletopFactions { get; set; } = new List<TabletopFaction>();
        public ICollection<TabletopSkill> TabletopSkills { get; set; } = new List<TabletopSkill>();

        public byte[]? Avatar { get; set; }
        public bool IsEmailConfirmed { get; set; }

    }

    [Table("PasswordResetTokens")] // Maps this class explicitly to a MySQL table
    public class PasswordResetToken
    {
        [Key] // Defines this property as the Primary Key
        public int Id { get; set; }
        public int UserId { get; set; }
        [Required]
        public string TokenHash { get; set; } = string.Empty;
        public DateTime ExpiresAt { get; set; } = DateTime.UtcNow;
        public bool IsUsed { get; set; }
        public User User { get; set; } = null!;
    }

    [Table("ChatFolders")] // Maps this class explicitly to a MySQL table
    public class ChatFolder
    {
        [Key] // Defines this property as the Primary Key
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public int? ParentChatFolderId { get; set; }
        public bool IsPublic { get; set; }
        public DateTime DateCreated { get; set; } = DateTime.UtcNow;
        public int CreatedBy { get; set; }
        public bool IsActive { get; set; }
        public ChatFolder ParentChatFolder { get; set; } = null!;
        public ICollection<Chat> Chats { get; set; } = new List<Chat>();
        public ICollection<ChatFolderPermission> ChatFolderPermissions { get; set; } = new List<ChatFolderPermission>();
        public ICollection<ChatFolder> ChatFolders { get; set; } = new List<ChatFolder>();
        public User User { get; set; } = null!;
    }


    [Table("Chats")] // Maps this class explicitly to a MySQL table
    public class Chat
    {
        [Key] // Defines this property as the Primary Key
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public int? ParentChatFolderId { get; set; }
        public DateTime DateCreated { get; set; } = DateTime.UtcNow;
        public DateTime LastUpdated { get; set; } = DateTime.UtcNow;
        public DateTime? LastMessageAt { get; set; }
        public bool IsPublic { get; set; }
        public int CreatedBy { get; set; }
        public bool IsActive { get; set; }
        public ChatFolder ParentChatFolder { get; set; } = null!;
        public ICollection<ChatMessage> ChatMessages { get; set; } = new List<ChatMessage>();
        public ICollection<ChatPermission> ChatPermissions { get; set; } = new List<ChatPermission>();
        public User User { get; set; } = null!;
    }

    [Table("ChatFolderPermissions")] // Maps this class explicitly to a MySQL table
    public class ChatFolderPermission
    {
        [Key] // Defines this property as the Primary Key
        public int Id { get; set; }
        public int UserId { get; set; }
        public int ChatFolderId { get; set; }
        public DateTime DateCreated { get; set; } = DateTime.UtcNow;
        public bool IsActive { get; set; }
        public ChatFolder ChatFolder { get; set; } = null!;
        public User User { get; set; } = null!;
    }

    [Table("ChatMessages")] // Maps this class explicitly to a MySQL table
    public class ChatMessage
    {
        [Key] // Defines this property as the Primary Key
        public int Id { get; set; }
        public int UserId { get; set; }
        public int ChatId { get; set; }
        public string Text { get; set; } = string.Empty;
        public DateTime DateCreated { get; set; } = DateTime.UtcNow;
        public DateTime LastUpdated { get; set; } = DateTime.UtcNow;
        public bool IsActive { get; set; }
        public Chat Chat { get; set; } = null!;
        public User User { get; set; } = null!;
    }

    [Table("ChatPermissions")] // Maps this class explicitly to a MySQL table
    public class ChatPermission
    {
        [Key] // Defines this property as the Primary Key
        public int Id { get; set; }
        public int UserId { get; set; }
        public int ChatId { get; set; }
        public DateTime DateCreated { get; set; } = DateTime.UtcNow;
        public bool IsActive { get; set; }
        public Chat Chat { get; set; } = null!;
        public User User { get; set; } = null!;
    }

    [Table("TabletopCharacters")] // Maps this class explicitly to a MySQL table
    public class TabletopCharacter
    {
        [Key] // Defines this property as the Primary Key
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Age { get; set; } = string.Empty;
        public string Species { get; set; } = string.Empty;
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
        public int? PlayerId { get; set; }
        public string? Templates { get; set; }
        public string? Archetypes { get; set; }
        public string PositivePhysicalTraits { get; set; } = string.Empty;
        public string NegativePhysicalTraits { get; set; } = string.Empty;
        public string PositiveMentalTraits { get; set; } = string.Empty;
        public string NegativeMentalTraits { get; set; } = string.Empty;
        public string PositiveSocialTraits { get; set; } = string.Empty;
        public string NegativeSocialTraits { get; set; } = string.Empty;
        public DateTime DateCreated { get; set; } = DateTime.UtcNow;
        public DateTime DateUpdated { get; set; } = DateTime.UtcNow;
        public bool IsActive { get; set; } = true;
        public string? Items { get; set; }
        public int Inspiration { get; set; }
        public string? SpecialPools { get; set; }
        public int PhysicalStressLethal { get; set; }
        public int MentalStressLethal { get; set; }
        public int SocialStressLethal { get; set; }
        public int PhysicalStressNonlethal { get; set; }
        public int MentalStressNonlethal { get; set; }
        public int SocialStressNonlethal { get; set; }
        public string? ActivePhysicalEffects { get; set; }
        public string? ActiveMentalEffects { get; set; }
        public string? ActiveSocialEffects { get; set; }
        public int PhysicalPointsPerLevel { get; set; }
        public int MentalPointsPerLevel { get; set; }
        public int SocialPointsPerLevel { get; set; }
        public int CreatedBy { get; set; }
        public int UpdatedBy { get; set; }
        public User? UserPlayer { get; set; }
        public User UserCreatedBy { get; set; } = null!;
        public User UserUpdatedBy { get; set; } = null!;
        public bool IsMale { get; set; }
        public string? Notes { get; set; }
        public int BonusCategoryId { get; set; }
        public ICollection<TabletopCharacterPower> TabletopCharacterPowers { get; set; } = new List<TabletopCharacterPower>();
        public ICollection<TabletopCharacterFaction> TabletopCharacterFactions { get; set; } = new List<TabletopCharacterFaction>();
        public ICollection<TabletopCharacterSkill> TabletopCharacterSkills { get; set; } = new List<TabletopCharacterSkill>();
        public ICollection<TabletopCharacterImage> TabletopCharacterImages { get; set; } = new List<TabletopCharacterImage>();
    }

    [Table("TabletopPowers")] // Maps this class explicitly to a MySQL table
    public class TabletopPower
    {
        [Key] // Defines this property as the Primary Key
        public int Id { get; set; }
        public string Name { get; set; } = String.Empty;
        public string? Description { get; set; }
        public string? PassiveEffect { get; set; }
        public string? FreeEffect { get; set; }
        public string? ActiveEffect { get; set; }
        public bool IsActive { get; set; } = true;
        public DateTime DateCreated { get; set; } = DateTime.UtcNow;
        public int CreatedBy { get; set; }
        public User User { get; set; } = null!;
        public int TabletopCharacterCategoryId { get; set; }
        public int TabletopCharacterPowerSourceId { get; set; }
        public int Tier { get; set; }
        public ICollection<TabletopCharacterPower> TabletopCharacterPowers { get; set; } = new List<TabletopCharacterPower>();
    }


    [Table("TabletopCharacterPowers")] // Maps this class explicitly to a MySQL table
    public class TabletopCharacterPower
    {
        [Key] // Defines this property as the Primary Key
        public int Id { get; set; }
        public int TabletopCharacterId { get; set; }
        public int TabletopPowerId { get; set; }
        public bool IsActive { get; set; } = true;
        public DateTime DateCreated { get; set; } = DateTime.Now;

        public TabletopCharacter TabletopCharacter { get; set; } = null!;
        public TabletopPower TabletopPower { get; set; } = null!;
    }


    [Table("TabletopFactions")] // Maps this class explicitly to a MySQL table
    public class TabletopFaction
    {
        [Key] // Defines this property as the Primary Key
        public int Id { get; set; }
        public string Name { get; set; } = String.Empty;
        public string? Notes { get; set; }
        public bool IsActive { get; set; } = true;
        public DateTime DateCreated { get; set; } = DateTime.Now;
        public int CreatedBy { get; set; }
        public ICollection<Data.Models. TabletopCharacterFaction> TabletopCharacterFactions { get; set; } = new List<TabletopCharacterFaction>();
        public User User { get; set; } = null!;

    }

    [Table("TabletopCharacterFactions")] // Maps this class explicitly to a MySQL table
    public class TabletopCharacterFaction
    {
        [Key] // Defines this property as the Primary Key
        public int Id { get; set; }
        public int TabletopCharacterId { get; set; }
        public int TabletopFactionId { get; set; }
        public bool IsActive { get; set; } = true;
        public DateTime DateCreated { get; set; } = DateTime.Now;

        public TabletopCharacter TabletopCharacter { get; set; } = null!;
        public TabletopFaction TabletopFaction { get; set; } = null!;
    }



    [Table("TabletopSkills")] // Maps this class explicitly to a MySQL table
    public class TabletopSkill
    {
        [Key] // Defines this property as the Primary Key
        public int Id { get; set; }
        public string Name { get; set; } = String.Empty;
        public string? Description { get; set; }
        public int? ParentId { get; set; }
        public int LevelId { get; set; }
        public bool IsActive { get; set; } = true;
        public DateTime DateCreated { get; set; } = DateTime.UtcNow;
        public int CreatedBy { get; set; }
        public User User { get; set; } = null!;
        public int TabletopCharacterCategoryId { get; set; }
        public ICollection<TabletopCharacterSkill> TabletopCharacterSkills { get; set; } = new List<TabletopCharacterSkill>();
        public ICollection<TabletopSkill> ChildSkills { get; set; } = new List<TabletopSkill>();
        public TabletopSkill? Parent { get; set; } = null;
    }


    [Table("TabletopCharacterSkills")] // Maps this class explicitly to a MySQL table
    public class TabletopCharacterSkill
    {
        [Key] // Defines this property as the Primary Key
        public int Id { get; set; }
        public int TabletopCharacterId { get; set; }
        public int TabletopSkillId { get; set; }
        public bool IsActive { get; set; } = true;
        public DateTime DateCreated { get; set; } = DateTime.Now;

        public TabletopCharacter TabletopCharacter { get; set; } = null!;
        public TabletopSkill TabletopSkill { get; set; } = null!;
    }

    [Table("TabletopCharacterImages")] // Maps this class explicitly to a MySQL table
    public class TabletopCharacterImage
    {
        [Key] // Defines this property as the Primary Key
        public int Id { get; set; }
        public string ImagePath { get; set; } = string.Empty;
        public int TabletopCharacterId { get; set; }
        public bool IsActive { get; set; } = true;
        public bool IsPrimary { get; set; } = false;
        public DateTime DateCreated { get; set; } = DateTime.Now;

        public TabletopCharacter TabletopCharacter { get; set; } = null!;
    }

}

