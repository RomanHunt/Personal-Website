using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RomanHuntWebsite.Server.General;

namespace RomanHuntWebsite.Server.Controllers.Api
{
    [ApiController]
    [Route("api/[controller]")]
    [AllowAnonymous]
    public class GeneralController : ControllerBase
    {
        private readonly IBaseManager _baseManager;

        public GeneralController(IBaseManager baseManager)
        {
            _baseManager = baseManager;
        }
        
        [HttpPost("[action]")]
        public async Task<General.NewUserReturn> NewUser(General.NewUserSubmit model)
        {
            return await _baseManager.SaveNewUserAsync(model);
        }

        [HttpPost("[action]")]
        public async Task<General.LoginReturn> Login(General.LoginSubmit model)
        {
            return await _baseManager.VerifyLoginAsync(model);
        }

        [HttpGet("[action]")]
        public async Task<TestClass> TestController()
        {
            return await _baseManager.GetTestMethodAsync();       
        }

        [HttpPost("[action]")]
        public async Task<General.AccountEmailReturn> UserEmail(General.AccountEmailSubmit model)
        {
            return await _baseManager.SendUserEmailAsync(model);
        }

        [HttpGet("[action]/{token}")]
        public async Task<ActivateAccountReturn> ActivateAccount(string token)
        {
            return await _baseManager.ActivateAccountAsync(token);
        }

        [HttpPost("[action]")]
        public async Task<General.ChangePasswordReturn> ResetPassword(General.ChangePasswordSubmit model)
        {
            return await _baseManager.ResetPasswordAsync(model);
        }


        [HttpPost("[action]")]
        public async Task<General.GetChatFolderReturn> ChatFolder(General.GetChatFolderSubmit model)
        {
            return await _baseManager.GetChatFolderAsync(model);
        }

        [HttpPost("[action]")]
        public async Task<General.GetChatFolderReturn> CreateChatFolder(General.CreateChatFolderSubmit model)
        {
            return await _baseManager.CreateChatFolderAsync(model);
        }

        [HttpPost("[action]")]
        public async Task<GetChatReturn> Chat(General.GetChatSubmit model)
        {
            return await _baseManager.GetChatAsync(model);
        }

        [HttpPost("[action]")]
        public async Task<General.CreateChatReturn> CreateChat(General.CreateChatSubmit model)
        {
            return await _baseManager.CreateChatAsync(model);
        }

        [HttpPost("[action]")]
        public async Task<GetChatReturn> CreateMessage(General.CreateChatMessageSubmit model)
        {
            return await _baseManager.CreateMessageAsync(model);
        }

        [HttpPost("[action]")]
        public async Task<GetChatFolderRoot> ChatFolderRoot(GetChatFolderSubmit model)
        {
            return await _baseManager.GetChatFolderRootAsync(model);
        }

        [HttpPost("[action]/{userId}/avatar")]
        public async Task<SetAvatarReturn> UploadAvatar(int userId, [FromForm] IFormFile avatar)
        {
            return await _baseManager.UploadAvatarAsync(userId, avatar);
        }

        [HttpPost("[action]/{characterId}")]
        public async Task<SetImageReturn> UploadTabletopCharacterImage(int characterId, [FromForm] IFormFile avatar, [FromForm] bool isPrimary)
        {
            return await _baseManager.UploadTabletopCharacterImageAsync(characterId, avatar, isPrimary);
        }

        [HttpGet("[action]/{userId}")]
        public async Task<UserSettings> UserSettings(int userId)
        {
            return await _baseManager.GetUserSettingsAsync(userId);
        }

        [HttpPost("[action]")]
        public async Task<UserSettingsSubmitResult> SaveUserSettings(UserSettingsSubmit model)
        {
            return await _baseManager.SaveUserSettingsAsync(model);
        }

        [HttpPost("[action]")]
        public async Task<TabletopCharacterList> TabletopCharactersList(TabletopCharacterListQuery query)
        {
            return await _baseManager.GetTabletopCharactersList(query);
        }

        [HttpPost("[action]")]
        public async Task<TabletopCharacterSave> SaveTabletopCharacterDetail(TabletopCharacterDetail detail)
        {
            return await _baseManager.SaveTabletopCharacterDetailAsync(detail);
        }

        [HttpGet("[action]")]
        [HttpGet("[action]/{characterId}")]
        public async Task<TabletopCharacterView> TabletopCharacterView(int? characterId)
        {
            return await _baseManager.GetTabletopCharacterViewAsync(characterId);
        }

        [HttpGet("[action]")]
        public async Task<TabletopSettingsView> TabletopSetings()
        {
            return await _baseManager.GetTabletopSetingsAsync();
        }

        [HttpPost("[action]")]
        public async Task<TabletopSettingsSave> SaveTabletopSettings(TabletopSettingsDetail detail)
        {
            return await _baseManager.SaveTabletopSettingsAsync(detail);
        }

        [HttpPatch("[action]/{imageId}")]
        public async Task<TabletopImageUpdate> TabletopCharacterImageSetPrimary(int imageId)
        {
            return await _baseManager.TabletopCharacterImageSetPrimaryAsync(imageId);
        }

        [HttpDelete("[action]/{imageId}")]
        public async Task<TabletopImageUpdate> DeleteTabletopCharacterImage(int imageId)
        {
            return await _baseManager.DeleteTabletopCharacterImageAsync(imageId);
        }

        [HttpGet("[action]/{userId}")]
        public async Task<TabletopCharacterSheetCharacters> UserTabletopCharacters(int userId)
        {
            return await _baseManager.GetUserTabletopCharactersAsync(userId);
        }

        [HttpGet("[action]/{characterId}")]
        public async Task<TabletopCharacterSheet> UserTabletopCharacterSheet(int characterId)
        {
            return await _baseManager.GetTabletopCharacterSheetAsync(characterId);
        }
    }
}
