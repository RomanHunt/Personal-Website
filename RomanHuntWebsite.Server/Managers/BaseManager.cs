using Ganss.Xss;
using HandlebarsDotNet;
using Microsoft.EntityFrameworkCore;
using Newtonsoft.Json;
using Resend;
using RomanHuntWebsite.Server.Data;
using RomanHuntWebsite.Server.General;
using SkiaSharp;
using System.Net.Mail;
using System.Security.Cryptography;
using System.Text;


namespace RomanHuntWebsite.Server
{
    public interface IBaseManager
    {
        Task<General.TestClass> GetTestMethodAsync();
        Task<General.NewUserReturn> SaveNewUserAsync(General.NewUserSubmit model);
        Task<General.LoginReturn> VerifyLoginAsync(General.LoginSubmit model);
        Task<General.AccountEmailReturn> SendUserEmailAsync(General.AccountEmailSubmit model);
        Task<General.ActivateAccountReturn> ActivateAccountAsync(string token);
        Task<General.ChangePasswordReturn> ResetPasswordAsync(General.ChangePasswordSubmit model);
        Task<General.GetChatFolderReturn> GetChatFolderAsync(General.GetChatFolderSubmit model);
        Task<General.GetChatFolderReturn> CreateChatFolderAsync(CreateChatFolderSubmit model);
        Task<General.GetChatReturn> GetChatAsync(General.GetChatSubmit model);
        Task<General.CreateChatReturn> CreateChatAsync(General.CreateChatSubmit model);
        Task<General.GetChatReturn> CreateMessageAsync(General.CreateChatMessageSubmit model);
        Task<GetChatFolderRoot> GetChatFolderRootAsync(GetChatFolderSubmit model);
        Task<SetAvatarReturn> UploadAvatarAsync(int userId, IFormFile file);
        Task<UserSettings> GetUserSettingsAsync(int userId);
        Task<UserSettingsSubmitResult> SaveUserSettingsAsync(UserSettingsSubmit model);
        Task<TabletopCharacterList> GetTabletopCharactersList(TabletopCharacterListQuery query);
        Task<TabletopCharacterSave> SaveTabletopCharacterDetailAsync(TabletopCharacterDetail detail);
        Task<General.TabletopCharacterView> GetTabletopCharacterViewAsync(int? characterId);
        Task<General.TabletopSettingsView> GetTabletopSetingsAsync();
        Task<General.TabletopSettingsSave> SaveTabletopSettingsAsync(TabletopSettingsDetail detail);
    }

    public class BaseManager : IBaseManager
    {
        private readonly AppDbContext _dataContext;
        private readonly Microsoft.AspNetCore.Identity.PasswordHasher<Data.Models.User> _passwordHasher;
        private readonly IResend _resend;
        private readonly IConfiguration _configuration;

        public BaseManager(AppDbContext context, IResend resend, IConfiguration configuration)
        {
            _dataContext = context;
            _passwordHasher = new();
            _resend = resend;
            _configuration = configuration;

        }

        public async Task<General.TestClass> GetTestMethodAsync()
        {
            var dataTest = await _dataContext.ProjectItems
                .Select(o => new General.TestObj()
                {
                    Description = o.Description,
                    Title = o.Title,
                }).ToListAsync();

            return new General.TestClass()
            {
                Objects = dataTest
            };
        }

        public async Task<General.NewUserReturn> SaveNewUserAsync(General.NewUserSubmit model)
        {
            if (string.IsNullOrWhiteSpace(model.Email))
            {
                return new General.NewUserReturn()
                {
                    Successful = false,
                    ResponseMessage = "Missing email address"
                };
            }
            if (string.IsNullOrWhiteSpace(model.UserName))
            {
                return new General.NewUserReturn()
                {
                    Successful = false,
                    ResponseMessage = "Missing username"
                };
            }
            if (string.IsNullOrWhiteSpace(model.Password))
            {
                return new General.NewUserReturn()
                {
                    Successful = false,
                    ResponseMessage = "Missing password"
                };
            }

            try
            {
                // Try to parse the email address
                var mailAddress = new MailAddress(model.Email);

                if (mailAddress.Address != model.Email)
                {
                    return new General.NewUserReturn()
                    {
                        Successful = false,
                        ResponseMessage = "Invalid email address"
                    };
                }

            }
            catch (FormatException)
            {
                return new General.NewUserReturn()
                {
                    Successful = false,
                    ResponseMessage = "Invalid email address"
                };
            }

            try
            {
                var existingMatch = await _dataContext.Users
                    .Where(o => o.IsActive && (o.Username == model.UserName || o.Email == model.Email))
                    .Select(o => new
                    {
                        EmailMatch = o.Email == model.Email,
                        UserNameMatch = o.Username == model.UserName
                    }).FirstOrDefaultAsync();

                if (existingMatch != null)
                {
                    return new General.NewUserReturn()
                    {
                        Successful = false,
                        ResponseMessage = existingMatch.EmailMatch == true ? "Email address already in use" : "User name already exists"
                    };
                }

                var newUser = new Data.Models.User()
                {
                    Email = model.Email ?? string.Empty,
                    Username = model.UserName ?? string.Empty,
                    IsActive = true,
                    IsEmailConfirmed = false,
                };

                string hashedPassword = _passwordHasher.HashPassword(newUser, model.Password ?? string.Empty);
                newUser.PasswordHash = hashedPassword;

                _dataContext.Users.Add(newUser);
                await _dataContext.SaveChangesAsync();

                await SendUserEmailAsync(new AccountEmailSubmit()
                {
                    AccountActivation = true,
                    Email = model.Email,
                });

                return new General.NewUserReturn()
                {
                    ResponseMessage = "User successfully saved. Check your email for an activation email.",
                    Successful = true,
                };
            }
            catch(Exception ex)
            {
                return new General.NewUserReturn()
                {
                    ResponseMessage = ex.Message,
                    Successful = false
                };
            }
        }

        public async Task<General.LoginReturn> VerifyLoginAsync(General.LoginSubmit model)
        {
            var response = new General.LoginReturn();

            // 1. Fetch user from MySQL
            var user = await _dataContext.Users
                .Where(o => o.IsActive)
                .FirstOrDefaultAsync(u => u.Username == model.UserName && u.IsActive);

            if (user == null)
            {
                response.ResponseMessage = "Invalid username or password";
                return response;
            }

            if (user.IsEmailConfirmed == false)
            {
                response.ResponseMessage = "Account email has not been confirmed yet. Please check your email or request a new confirmation email";
                return response;
            }

            // 2. Verify the password hash
            var verificationResult = _passwordHasher.VerifyHashedPassword(user, user.PasswordHash, model.Password ?? string.Empty);

            // 3. Evaluate the result
            if (verificationResult == Microsoft.AspNetCore.Identity.PasswordVerificationResult.Failed)
            {
                response.ResponseMessage = "Invalid username or password";
                return response;
            }

            // Note: SuccessRehashNeeded means the password is valid, but the system's global 
            // hashing settings (like iterations) changed, so it's a good idea to re-save the hash.
            if (verificationResult == Microsoft.AspNetCore.Identity.PasswordVerificationResult.SuccessRehashNeeded)
            {
                user.PasswordHash = _passwordHasher.HashPassword(user, model.Password ?? string.Empty);
                await _dataContext.SaveChangesAsync();
            }

            response.Successful = true;
            response.UserId = user.Id.ToString();
            response.UserName = user.Username;
            response.ResponseMessage = "Login successful";

            return response;
        }

        public async Task<General.AccountEmailReturn> SendUserEmailAsync(General.AccountEmailSubmit model)
        {
            var response = new General.AccountEmailReturn()
            {
                ResponseMessage = model.AccountActivation == false ?
                    "If your email address is associated with an active account, an account recovery email will be sent to it shortly." :
                    "An account activation email will be sent to the provided email address"
            };

            try
            {
                var match = await _dataContext.Users
                    .Where(o => o.IsActive && o.Email == model.Email)
                    .FirstOrDefaultAsync();

                if (match != null)
                {
                    if (model.ForgotPassword || model.AccountActivation)
                    {
                        // Send Forgot Password email

                        byte[] tokenBytes = RandomNumberGenerator.GetBytes(32);

                        string token = Convert.ToBase64String(tokenBytes)
                            .TrimEnd('=')
                            .Replace('+', '-')
                            .Replace('/', '_');


                        string tokenHash = Convert.ToHexString(
                            SHA256.HashData(Encoding.UTF8.GetBytes(token)));

                        var newResetToken = new Data.Models.PasswordResetToken()
                        {
                            IsUsed = false,
                            UserId = match.Id,
                            TokenHash = tokenHash,
                            ExpiresAt = DateTime.Now.AddMinutes(30)
                           
                        };

                        _dataContext.PasswordResetTokens.Add(newResetToken);
                        await _dataContext.SaveChangesAsync();

                        var tokenType = model.ForgotPassword ? "reset-password" : "activate-account";
                        var emailStr = model.ForgotPassword ? "reset your password" : "activate your account";

                        var url = $"{_configuration["Email:Domain"]}/{tokenType}?token={token}";

                        var message = new EmailMessage
                        {
                            From = _configuration["Email:From"] ?? string.Empty,
                            To = match.Email,
                            Subject = model.ForgotPassword ? "Reset password" : "Activate account",
                            HtmlBody =
                                "<p>Hello,</p>" +
                                $"<p><a href=\"{url}\">Click here {emailStr}</a>. The link will expire 30 minutes after this email was requested.</p>" +
                                "<p>If you did not request this email, you can ignore it.</p>",
                        };

                        await _resend.EmailSendAsync(message);
                    }
                    else
                    {
                        // Send Forgot Username email

                        var username = match.Username;

                        var message = new EmailMessage
                        {
                            From = _configuration["Email:From"] ?? string.Empty,
                            To = match.Email,
                            Subject = "Your username",
                            TextBody =
                                           $"Hello,\n\n" +
                                           $"Your username is: {match.Username}\n\n" +
                                           "If you did not request this email, you can ignore it."
                        };

                        await _resend.EmailSendAsync(message);
                    }
                }
            }
            catch (Exception ex)
            {
                response.ResponseMessage = ex.Message;
            }

            return response;
        }

        public async Task<General.ActivateAccountReturn> ActivateAccountAsync(string token)
        {
            var response = new General.ActivateAccountReturn()
            {
                ResponseMessage = "Account activation successful. You may now log in."
            };

            try
            {
                string tokenHash = Convert.ToHexString(
                     SHA256.HashData(Encoding.UTF8.GetBytes(token)));

                /*
                var match = await _dataContext.PasswordResetTokens
                    .Where(o => o.TokenHash == token && o.IsUsed == false && o.User.IsActive &&
                        o.User.IsEmailConfirmed == false)
                    .FirstOrDefaultAsync();
                */
                
                var match = await _dataContext.PasswordResetTokens
                    .Where(o => o.TokenHash == tokenHash && o.IsUsed == false && o.ExpiresAt > DateTime.Now && o.User.IsActive &&
                        o.User.IsEmailConfirmed == false)
                    .FirstOrDefaultAsync();
                
                if (match == null)
                {
                    response.ResponseMessage = "No matching valid token found. Try sending an account activation email again.";
                    return response;
                }

                match.IsUsed = true;

                var userMatch = await _dataContext.Users
                    .Where(o => match.UserId == o.Id)
                    .FirstOrDefaultAsync();

                userMatch!.IsEmailConfirmed = true;

                await _dataContext.SaveChangesAsync();
            }
            catch (Exception ex)
            {
                response.ResponseMessage = ex.Message;
            }

            return response;
        }

        public async Task<General.ChangePasswordReturn> ResetPasswordAsync(General.ChangePasswordSubmit model)
        {
            var response = new General.ChangePasswordReturn()
            {
                ResponseMessage = "Password reset successful. You may now log in."
            };

            if (string.IsNullOrWhiteSpace(model.Password))
            {
                response.ResponseMessage = "Missing new password";
                return response;
            }

            if (string.IsNullOrWhiteSpace(model.Token))
            {
                response.ResponseMessage = "Missing token";
                return response;
            }

            try
            {
                string tokenHash = Convert.ToHexString(
                    SHA256.HashData(Encoding.UTF8.GetBytes(model.Token)));


                var match = await _dataContext.PasswordResetTokens
                    .Where(o => o.TokenHash == tokenHash && o.IsUsed == false && o.ExpiresAt > DateTime.Now && o.User.IsActive)
                    .FirstOrDefaultAsync();


                if (match == null)
                {
                    response.ResponseMessage = "No matching valid token found. Try sending a password reset email again.";
                    return response;
                }

                match.IsUsed = true;

                var userMatch = await _dataContext.Users
                    .Where(o => match.UserId == o.Id)
                    .FirstOrDefaultAsync();

                string hashedPassword = _passwordHasher.HashPassword(userMatch!, model.Password ?? string.Empty);

                userMatch!.PasswordHash = hashedPassword;

                await _dataContext.SaveChangesAsync();
            }
            catch (Exception ex)
            {
                response.ResponseMessage = ex.Message;
            }

            return response;
        }



        public async Task<General.GetChatFolderReturn> GetChatFolderAsync(General.GetChatFolderSubmit model)
        {
            var folder = await _dataContext.ChatFolders
                .Where(o => o.IsActive && o.Id == model.ChatFolderId && (o.IsPublic ||
                    o.ChatFolderPermissions.Any(p => p.IsActive && p.UserId == model.UserId)))
                .Select(o => new General.GetChatFolderReturn()
                {
                    ChatFolderId = o.Id,
                    ParentChatFolderId = o.ParentChatFolderId,
                    ChatFolderName = o.Name,
                    Chats = o.Chats.Where(c => c.IsActive && (c.IsPublic
                        || c.ChatPermissions.Any(p => p.IsActive && p.UserId == model.UserId)))
                        .Select(c => new General.ChatSummary()
                        {
                            ChatId = c.Id,
                            ChatName = c.Name,
                            LastUpdated = c.LastUpdated,
                            MessageCount = c.ChatMessages.Where(m => m.IsActive).Count()
                        }).OrderBy(c => c.LastUpdated).ToList(),
                    ChatFolders = o.ChatFolders.Where(f => f.IsActive && (f.IsPublic
                        || f.ChatFolderPermissions.Any(p => p.IsActive && p.UserId == model.UserId)))
                        .Select(f => new General.ChatFolderSummary()
                        {
                            FolderId = f.Id,
                            FolderName = f.Name,
                        }).OrderBy(f => f.FolderName).ToList()
                })
                .FirstOrDefaultAsync();

            if (folder == null)
            {
                throw new ArgumentException("Folder not found");
            }

            return folder;
        }

        public async Task<General.GetChatFolderReturn> CreateChatFolderAsync(CreateChatFolderSubmit model)
        {
            var now = DateTime.Now;

            var newFolder = new Data.Models.ChatFolder()
            {
                DateCreated = now,
                ParentChatFolderId = model.ParentFolderId,
                IsPublic = model.IsPublic,
                IsActive = true,
                Name = model.ChatName ?? string.Empty,
                CreatedBy = model.UserId,
            };

            _dataContext.ChatFolders.Add(newFolder);

            await _dataContext.SaveChangesAsync();

            model.AllowedUserIds.ForEach(o =>
            {
                var newPerm = new Data.Models.ChatFolderPermission()
                {
                    IsActive = true,
                    UserId = o,
                    DateCreated = now,
                    ChatFolderId = newFolder.Id,
                };

                _dataContext.ChatFolderPermissions.Add(newPerm);
            });
            await _dataContext.SaveChangesAsync();

            var submit = new General.GetChatFolderSubmit()
            {
                UserId = model.UserId,
                ChatFolderId = newFolder.Id,
            };

            return await GetChatFolderAsync(submit);
        }

        public async Task<General.GetChatReturn> GetChatAsync(General.GetChatSubmit model)
        {
            int pageSize = 20;
            // Assuming pageNumber 0 is the first page (or latest messages)
            int skipCount = model.PageNumber * pageSize;

            var chatMetadata = await _dataContext.Chats
                .Where(o => o.IsActive && o.Id == model.ChatId && (o.IsPublic || o.ChatPermissions
                .Any(p => p.IsActive || p.UserId == model.UserId)))
                .Select(o => new 
                { 
                    o.Id,
                    o.Name 
                }).FirstOrDefaultAsync();

            // If no chat matches or user doesn't have permission, return null early
            if (chatMetadata == null)
            {
                throw new ArgumentException("Chat not found");
            }

            var totalMessages = await _dataContext.ChatMessages
                .CountAsync(o => o.ChatId == chatMetadata.Id && o.IsActive);
                
            // 2. Fetch the paginated messages directly from the ChatMessages db set
            var paginatedMessages = await _dataContext.ChatMessages
                .Where(o => o.ChatId == chatMetadata.Id && o.IsActive)
                .OrderBy(o => o.DateCreated)
                .Skip(skipCount)
                .Take(pageSize)
                .Select(m => new ChatMessage()
                {
                    LastUpdated = m.LastUpdated,
                    Text = m.Text,
                    UserId = m.UserId,
                    UserName = m.User.Username,
                    Id = m.Id
                })
                .ToListAsync(); // Executing asynchronously directly on the flat table safely

            return new General.GetChatReturn() 
            {
                ChatName = chatMetadata.Name,
                Id = chatMetadata.Id,
                TotalMessages = totalMessages,
                Messages = paginatedMessages.Select(o => new ChatMessage() 
                {
                    Id = o.Id,
                    Text = o.Text, 
                    LastUpdated = o.LastUpdated, //.AddYears(1000), // Years added for sci-fi flavor
                    UserId = o.UserId,
                    UserName = o.UserName                    
                }).ToList()            
            };
        }

        public async Task<General.CreateChatReturn> CreateChatAsync(General.CreateChatSubmit model)
        {
            var now = DateTime.Now;

            var newChat = new Data.Models.Chat()
            {
                LastUpdated = now,
                DateCreated = now,
                ParentChatFolderId = model.ParentFolderId,
                Name = model.ChatName ?? string.Empty,
                IsActive = true,
                IsPublic = model.IsPublic,
                CreatedBy = model.UserId,
            };

            _dataContext.Chats.Add(newChat);

            await _dataContext.SaveChangesAsync();

            model.AllowedUserIds.ForEach(o =>
            {
                var newPerm = new Data.Models.ChatPermission()
                {
                    IsActive = true,
                    UserId = o,
                    DateCreated = now,
                    ChatId = newChat.Id,
                };

                _dataContext.ChatPermissions.Add(newPerm);
            });

            await _dataContext.SaveChangesAsync();

            return new General.CreateChatReturn()
            {
                ChatName = newChat.Name,
                Id = newChat.Id,                
            };
        }

        public async Task<General.GetChatReturn> CreateMessageAsync(General.CreateChatMessageSubmit model)
        {
            if (string.IsNullOrWhiteSpace(model.ChatMessageText))
            {
                throw new ArgumentException("Missing message");
            }

            var sanitizer = new HtmlSanitizer();
            string scrubbedHtml = sanitizer.Sanitize(model.ChatMessageText);

            var now = DateTime.UtcNow;

            if (model.ChatMessageId == null || model.ChatMessageId == 0)
            {
                // Create message


                var newMessage = new Data.Models.ChatMessage()
                {
                    DateCreated = now,
                    ChatId = model.ChatId,
                    IsActive = true,
                    LastUpdated = now,
                    UserId = model.UserId,
                    Text = scrubbedHtml
                };

                _dataContext.ChatMessages.Add(newMessage);

                var existingChat = await _dataContext.Chats
                    .Where(o => o.IsActive && o.Id == model.ChatId)
                    .FirstOrDefaultAsync();

                if (existingChat == null)
                {
                    throw new ArgumentException("Chat not found");
                }

                existingChat.LastUpdated = now;

                await _dataContext.SaveChangesAsync();
            }
            else
            {
                // Update message

                var existingMessage = await _dataContext.ChatMessages
                    .Where(o => o.IsActive && o.Id == model.ChatMessageId)
                    .FirstOrDefaultAsync();

                if (existingMessage == null)
                {
                    throw new ArgumentException("Message not found");
                }

                if (string.Equals(existingMessage.Text, scrubbedHtml) == false)
                {
                    existingMessage.Text = scrubbedHtml;
                    existingMessage.LastUpdated = now;

                    var existingChat = await _dataContext.Chats
                        .Where(o => o.IsActive && o.Id == model.ChatId)
                        .FirstOrDefaultAsync();

                    if (existingChat == null)
                    {
                        throw new ArgumentException("Chat not found");
                    }

                    existingChat.LastUpdated = now;

                    await _dataContext.SaveChangesAsync();
                }
            }

            var submit = new GetChatSubmit()
            {
                ChatId = model.ChatId,
                UserId = model.UserId,
                PageNumber = model.PageNumber, 
            };

            return await GetChatAsync(submit);
        }

        public async Task<GetChatFolderRoot> GetChatFolderRootAsync(GetChatFolderSubmit model)
        {
            var rootChatFolder = await GetChatFolderAsync(model);

            var userIds = await GetUserProfiles(null);

            return new GetChatFolderRoot()
            {
                RootChatFolder = rootChatFolder,
                UserIds = userIds
            };
        }

        public async Task<SetAvatarReturn> UploadAvatarAsync(int userId, IFormFile file)
        {
            var response = new SetAvatarReturn()
            {
                Successful = false
            };

            // 1. Basic Validation
            if (file == null || file.Length == 0)
            {
                response.ResponseMessage = "No file uploaded.";
                return response;
            }

            // 2. Locate the user
            var user = await _dataContext.Users.FirstOrDefaultAsync(o => o.Id == userId && o.IsActive);
            if (user == null)
            {
                response.ResponseMessage = "User not found.";
                return response;
            }

            try
            {
                // 3. Load the image into SkiaSharp
                using var inputStream = file.OpenReadStream();
                using var originalBitmap = SKBitmap.Decode(inputStream);

                if (originalBitmap == null)
                {
                    response.ResponseMessage = "Invalid image format or corrupted file.";
                    return response;
                }

                // 4. Create a new 256x256 blank bitmap canvas
                using var resizedBitmap = new SKBitmap(256, 256);

                // 5. High-quality scale/resize the original into the 256x256 canvas
                originalBitmap.ScalePixels(resizedBitmap, SKSamplingOptions.Default);

                // 6. Encode the resized bitmap as a compressed JPEG
                using var image = SKImage.FromBitmap(resizedBitmap);
                using var data = image.Encode(SKEncodedImageFormat.Jpeg, 85); // 85% quality keeps it tiny but crisp

                using var outputStream = new MemoryStream();
                data.SaveTo(outputStream);

                // 7. Update the Database Entity and Save
                user.Avatar = outputStream.ToArray();
                await _dataContext.SaveChangesAsync();

                response.Successful = true;
                response.ResponseMessage = "User avatar uploaded successfully.";
                return response;
            }
            catch (System.Exception ex)
            {
                response.ResponseMessage = $"Internal server error: {ex.Message}";
                return response;
            }
        }

        public async Task<UserSettings> GetUserSettingsAsync(int userId)
        {
            var profiles = await GetUserProfiles(userId);

            if (profiles.Count == 0)
            {
                throw new ArgumentException("User not found");
            }

            var profile = profiles[0];


            // Add additional settings such as AI helper as needed

            return new UserSettings()
            {
                Avatar = profile.Avatar,
                Name = profile.Name,
                UserId = profile.UserId
            };
        }

        private async Task<List<UserSummary>> GetUserProfiles(int? userId)
        {
            var users = _dataContext.Users.Where(o => o.IsActive);

            if (userId != null)
            {
                users = users.Where(o => o.Id == userId);
            }

            var userData = await users
                .Select(o => new
                {
                    o.Id,
                    o.Avatar,
                    o.Username
                }).ToListAsync();

            // Convert the raw byte array to a Base64 string for the frontend

            var avatars = users
                .Select(o => new UserSummary()
                {
                    UserId = o.Id,
                    Avatar = o.Avatar != null ? Convert.ToBase64String(o.Avatar) : null,
                    Name = o.Username
                }).ToList();

            return avatars;   
        }

        public async Task<UserSettingsSubmitResult> SaveUserSettingsAsync(UserSettingsSubmit model)
        {
            var result = new UserSettingsSubmitResult()
            {
                Successful = false
            };

            var match = await _dataContext.Users
                .Where(o => o.IsActive && model.UserId == o.Id)
                .FirstOrDefaultAsync();

            if (match == null)
            {
                result.ErrorMessage = "User not found";
                return result;
            }
            try
            {
                if (match.Username != model.Name) // Add other settings here as needed
                {
                    if (match.Username != model.Name && string.IsNullOrWhiteSpace(model.Name) == false)
                    {
                        match.Username = model.Name;
                    }

                    await _dataContext.SaveChangesAsync();
                }

                result.Successful = true;
                return result;
            } 
            catch(Exception ex)
            {
                result.ErrorMessage = ex.Message;
                return result;
            }
        }

        private List<TabletopCharacterSpeciesCategory> GetTabletopSpecies()
        {
            var result = new List<TabletopCharacterSpeciesCategory>();

            var mundanus = new TabletopCharacterSpeciesCategory()
            {
               CategoryName = "Mundanus (Earth/Mobius)",
               Description = "Sentient species and variants natively found on the Mundanus, including normal Mobians",
               Species = new List<string>()
               {
                    "Human",
                    "Human Vampire",
                    "Garou (Werewolf)",
                    "Mobian Kani (Dog)",
                    "Mobian Kani (Husky)",
                    "Mobian Kani (German Shepherd)",
                    "Mobian Felidae (Cat)",
                    "Mobian Felidae (Lion)",
                    "Mobian Felidae (Tiger)",
                    "Mobian Felidae (Leopard)",
                    "Mobian Felidae (Snow Leopard)",
                    "Mobian Renard (Fox)",
                    "Mobian Renard (Arctic Fox)",
                    "Mobian Lupine (Wolf)",
                    "Mobian Cetani (Dolphin)",
                    "Mobian Dolgani (Polar Bear)",
                    "Mobian Scirusian (Squirrel)",
                    "Mobian Procyean (Raccoon)",
                    "Mobian Hedgehog",
                    "Mobian Equestari (Horse)",
                    "Mobian Deer",
                    "Mobian Avian (Bird)",
                    "Mobian Avian (Eagle)",
                    "Mobian Avian (Falcon)",
                    "Mobian Avian (Hummingbird)",
                    "Mobian Crocodile",
                    "Mobian Chameleon",
                    "Mobian Nictus (Bat)",
                    "Mobian Roden (Mouse)",
                    "Mobian Roden (Rat)",
                    "Mobian Weasel",
                    "Mobian Coyote",
                    "Mobian Lepursian (Rabbit)",
                    "Mobian Walrus",
                    "Mobian Rhinoceros",
                    "Mobian Elephant",
                    "Mobian Ursini (Bear)",
                    "Mobian Skunk"
               }
            };

            mundanus.Species = mundanus.Species.OrderBy(o => o).ToList();
            result.Add(mundanus);

            var chaos = new TabletopCharacterSpeciesCategory()
            {
                CategoryName = "Chaos",
                Description = "Sentient species and variants found in Chaos, excluding normal Mobians",
                Species = new List<string>()
               {
                    "Mobian Dragon",
                    "Mobian Hellhound",
                    "Mobian Unicorn",
                    "Mobian Thestral",
                    "Mobian Kobold",
                    "Mobian Alicorn",
                    "Mobian Velociraptor",
                    "Mobian Dinosaur",
                    "Mobian Griffon"
               }
            };

            chaos.Species = chaos.Species.OrderBy(o => o).ToList();
            result.Add(chaos);

            var spirit = new TabletopCharacterSpeciesCategory()
            {
                CategoryName = "Spirit",
                Description = "Sentient species and variants found in the Spirit Realms",
                Species = new List<string>()
               {
                    "Ivitan",
                    "Ivitan (Mobian Hybrid)",
                    "Oni",
                    "Yokai",
               }
            };

            spirit.Species = spirit.Species.OrderBy(o => o).ToList();
            result.Add(spirit);

            var zoeh = new TabletopCharacterSpeciesCategory()
            {
                CategoryName = "Zo'eh",
                Description = "Sentient species and variants found in the lands of Zo'eh. First Cycle characters only unless given GM permission.",
                Species = new List<string>()
               {
                    "Human",
                    "Human (Galshean)",
                    "Elf",
                    "Dwarf",
                    "Alicorn",
                    "Unicorn",
                    "Pegasus",
                    "Terran (Earth Pony)",
                    "Aquastari",
                    "Breezy",
                    "Zebra",
                    "Yak",
                    "Griffon",
                    "Dragon",
                    "Siren",
                    "Changeling (Pure)",
                    "Changeling (Corrupted)",
                    "Thestral",
                    "Kirin",
                    "Diamond Dog",
                    "Buffalo"

               }
            };

            zoeh.Species = zoeh.Species.OrderBy(o => o).ToList();
            result.Add(zoeh);

            return result;
        }

        public async Task<TabletopCharacterList> GetTabletopCharactersList(TabletopCharacterListQuery query)
        {
            int pageSize = 20;
            int skipCount = query.PageNumber * pageSize;

            var totalCharacters = await _dataContext.TabletopCharacters.CountAsync(o => o.IsActive);

            var queryable = _dataContext.TabletopCharacters.AsNoTracking(); // Avoid change tracking overhead

            queryable = queryable.Where(p => p.IsActive);

            // 1. Filtering
            if (!string.IsNullOrWhiteSpace(query.NameFilter))
            {
                queryable = queryable.Where(p => p.Name.Contains(query.NameFilter));
            }

            // Add other filters here as desired


            // 2. Sorting 

            queryable = query.SortBy?.ToLower() switch
            {
                "name" => query.SortDescending ? queryable.OrderByDescending(p => p.Name) : queryable.OrderBy(p => p.Name),
                "species" => query.SortDescending ? queryable.OrderByDescending(p => p.Species) : queryable.OrderBy(p => p.Species),
                "playerId" => query.SortDescending ? queryable.OrderByDescending(p => p.PlayerId) : queryable.OrderBy(p => p.PlayerId),
                _ => queryable.OrderBy(p => p.Id)
            };

            // 3. Total Count for Paging UI
            var totalRecords = await queryable.CountAsync();

            // 4. Pagination
            var items = await queryable
                .Skip(skipCount)
                .Take(pageSize)
                .Select(o => new TabletopCharacterSummary()
                {
                    Dexterity = o.Dexterity,
                    Age = o.Age,
                    Charisma = o.Charisma,
                    CreatedOn = o.DateCreated,
                    Empathy = o.Empathy,
                    Gender = o.IsMale ? "Male" : "Female",
                    Id = o.Id,
                    Level = o.Level,
                    Logic = o.Logic,
                    Name = o.Name,
                    PlayerName = o.UserPlayer != null ? o.UserPlayer.Username : null,
                    Resolution = o.Resolution,
                    Species = o.Species,
                    Strength = o.Strength,
                    Vitality = o.Vitality,
                    Willpower = o.Willpower,
                    Wit = o.Wit                   
                })
                .ToListAsync();

            return new TabletopCharacterList() 
            {
                Characters = items,
                TotalCharacters = totalRecords,
            };

        }

        public async Task<TabletopCharacterSave> SaveTabletopCharacterDetailAsync(TabletopCharacterDetail detail)
        {
            var result = new TabletopCharacterSave();

            Data.Models.TabletopCharacter? entity = null;
            var now = DateTime.UtcNow;
            var save = false;

            try
            {
                if (detail.Id != null)
                {
                    entity = await _dataContext.TabletopCharacters
                        .Where(o => o.IsActive && o.Id == detail.Id)
                        .FirstOrDefaultAsync();

                    if (entity == null)
                    {
                        throw new ArgumentException("Character not found");
                    }
                }
                else
                {
                    entity = new Data.Models.TabletopCharacter()
                    {
                        DateCreated = now,
                        CreatedBy = detail.CurrentUserId,
                        UpdatedBy = detail.CurrentUserId
                    };

                    _dataContext.TabletopCharacters.Add(entity);
                }

                if (detail.Name != entity.Name)
                {
                    entity.Name = detail.Name ?? string.Empty;
                    if (save == false) { save = true; }
                }
                if (detail.Age != entity.Age)
                {
                    entity.Age = detail.Age ?? string.Empty;
                    if (save == false) { save = true; }
                }
                var archetypesSer = JsonConvert.SerializeObject( detail.Archetypes);
                if (archetypesSer != entity.Archetypes)
                {
                    entity.Archetypes = archetypesSer;
                    if (save == false) { save = true; }
                }
                if (detail.Charisma != entity.Charisma)
                {
                    entity.Charisma = detail.Charisma;
                    if (save == false) { save = true; }
                }
                if (detail.Dexterity != entity.Dexterity)
                {
                    entity.Dexterity = detail.Dexterity;
                    if (save == false) { save = true; }
                }
                if (detail.Empathy != entity.Empathy)
                {
                    entity.Empathy = detail.Empathy;
                    if (save == false) { save = true; }
                }
                if (detail.Inspiration != entity.Inspiration)
                {
                    entity.Inspiration = detail.Inspiration;
                    if (save == false) { save = true; }
                }
                if (detail.IsMale != entity.IsMale)
                {
                    entity.IsMale = detail.IsMale;
                    if (save == false) { save = true; }
                }
                var itemsSer = JsonConvert.SerializeObject(new General.TabletopCharacterItemWrapper() { Items = detail.Items });

                if (itemsSer != entity.Items)
                {
                    entity.Items = itemsSer;
                    if (save == false) { save = true; }
                }
                if (detail.Level != entity.Level)
                {
                    entity.Level = detail.Level;
                    if (save == false) { save = true; }
                }
                if (detail.Logic != entity.Logic)
                {
                    entity.Logic = detail.Logic;
                    if (save == false) { save = true; }
                }
                if (detail.Name != entity.Name)
                {
                    entity.Name = detail.Name ?? string.Empty;
                    if (save == false) { save = true; }
                }
                var mentalEffectsSer = JsonConvert.SerializeObject(new General.TabletopCharacterEffectWrapper() { Effects = detail.MentalEffects });
                if (mentalEffectsSer != entity.ActiveMentalEffects)
                {
                    entity.ActiveMentalEffects = mentalEffectsSer;
                    if (save == false) { save = true; }
                }
                if (detail.MentalPointsPerLevel != entity.MentalPointsPerLevel)
                {
                    entity.MentalPointsPerLevel = detail.MentalPointsPerLevel;
                    if (save == false) { save = true; }
                }
                if (detail.MentalPool != entity.MentalPool)
                {
                    entity.MentalPool = detail.MentalPool;
                    if (save == false) { save = true; }
                }
                if (detail.MentalStressLethal != entity.MentalStressLethal)
                {
                    entity.MentalStressLethal = detail.MentalStressLethal;
                    if (save == false) { save = true; }
                }
                if (detail.MentalStressNonlethal != entity.MentalStressNonlethal)
                {
                    entity.MentalStressNonlethal = detail.MentalStressNonlethal;
                    if (save == false) { save = true; }
                }
                var negativeMentalTraitsSer = JsonConvert.SerializeObject(detail.NegativeMentalTraits);
                if (negativeMentalTraitsSer != entity.NegativeMentalTraits)
                {
                    entity.NegativeMentalTraits = negativeMentalTraitsSer;
                    if (save == false) { save = true; }
                }
                var physicalEffectsSer = JsonConvert.SerializeObject(new General.TabletopCharacterEffectWrapper() { Effects = detail.PhysicalEffects });
                if (physicalEffectsSer != entity.ActivePhysicalEffects)
                {
                    entity.ActivePhysicalEffects = physicalEffectsSer;
                    if (save == false) { save = true; }
                }
                if (detail.PhysicalPointsPerLevel != entity.PhysicalPointsPerLevel)
                {
                    entity.PhysicalPointsPerLevel = detail.PhysicalPointsPerLevel;
                    if (save == false) { save = true; }
                }
                if (detail.PhysicalPool != entity.PhysicalPool)
                {
                    entity.PhysicalPool = detail.PhysicalPool;
                    if (save == false) { save = true; }
                }
                if (detail.PhysicalStressLethal != entity.PhysicalStressLethal)
                {
                    entity.PhysicalStressLethal = detail.PhysicalStressLethal;
                    if (save == false) { save = true; }
                }
                if (detail.PhysicalStressNonlethal != entity.PhysicalStressNonlethal)
                {
                    entity.PhysicalStressNonlethal = detail.PhysicalStressNonlethal;
                    if (save == false) { save = true; }
                }
                var negativePhysicalTraitsSer = JsonConvert.SerializeObject(detail.NegativePhysicalTraits);
                if (negativePhysicalTraitsSer != entity.NegativePhysicalTraits)
                {
                    entity.NegativePhysicalTraits = negativePhysicalTraitsSer;
                    if (save == false) { save = true; }
                }
                var socialEffectsSer = JsonConvert.SerializeObject(new General.TabletopCharacterEffectWrapper() { Effects = detail.SocialEffects });
                if (socialEffectsSer != entity.ActiveSocialEffects)
                {
                    entity.ActiveSocialEffects = socialEffectsSer;
                    if (save == false) { save = true; }
                }
                if (detail.SocialPointsPerLevel != entity.SocialPointsPerLevel)
                {
                    entity.SocialPointsPerLevel = detail.SocialPointsPerLevel;
                    if (save == false) { save = true; }
                }
                if (detail.SocialPool != entity.SocialPool)
                {
                    entity.SocialPool = detail.SocialPool;
                    if (save == false) { save = true; }
                }
                if (detail.SocialStressLethal != entity.SocialStressLethal)
                {
                    entity.SocialStressLethal = detail.SocialStressLethal;
                    if (save == false) { save = true; }
                }
                if (detail.SocialStressNonlethal != entity.SocialStressNonlethal)
                {
                    entity.SocialStressNonlethal = detail.SocialStressNonlethal;
                    if (save == false) { save = true; }
                }
                var negativeSocialTraitsSer = JsonConvert.SerializeObject(detail.NegativeSocialTraits);
                if (negativeSocialTraitsSer != entity.NegativeSocialTraits)
                {
                    entity.NegativeSocialTraits = negativeSocialTraitsSer;
                    if (save == false) { save = true; }
                }
                if (detail.Notes != entity.Notes)
                {
                    entity.Notes = detail.Notes;
                    if (save == false) { save = true; }
                }
                if (detail.PlayerId != entity.PlayerId)
                {
                    entity.PlayerId = detail.PlayerId;
                    if (save == false) { save = true; }
                }

                var positiveMentalTraitsSer = JsonConvert.SerializeObject(detail.PositiveMentalTraits);
                if (positiveMentalTraitsSer != entity.PositiveMentalTraits)
                {
                    entity.PositiveMentalTraits = positiveMentalTraitsSer;
                    if (save == false) { save = true; }
                }
                var positivePhysicalTraitsSer = JsonConvert.SerializeObject(detail.PositivePhysicalTraits);
                if (positivePhysicalTraitsSer != entity.PositivePhysicalTraits)
                {
                    entity.PositivePhysicalTraits = positivePhysicalTraitsSer;
                    if (save == false) { save = true; }
                }
                var positiveSocialTraitsSer = JsonConvert.SerializeObject(detail.PositiveSocialTraits);
                if (positiveSocialTraitsSer != entity.PositiveSocialTraits)
                {
                    entity.PositiveSocialTraits = positiveSocialTraitsSer;
                    if (save == false) { save = true; }
                }
                if (detail.Resolution != entity.Resolution)
                {
                    entity.Resolution = detail.Resolution;
                    if (save == false) { save = true; }
                }
                var specialPoolsSer = JsonConvert.SerializeObject(new General.TabletopCharacterSpecialPoolWrapper() { Pools = detail.SpecialPools });
                if (specialPoolsSer != entity.SpecialPools)
                {
                    entity.SpecialPools = specialPoolsSer;
                    if (save == false) { save = true; }
                }
                if (detail.PhysicalPoolMax != entity.PhysicalPoolMax)
                {
                    entity.PhysicalPoolMax = detail.PhysicalPoolMax;
                    if (save == false) { save = true; }
                }
                if (detail.MentalPoolMax != entity.MentalPoolMax)
                {
                    entity.MentalPoolMax = detail.MentalPoolMax;
                    if (save == false) { save = true; }
                }
                if (detail.SocialPoolMax != entity.SocialPoolMax)
                {
                    entity.SocialPoolMax = detail.SocialPoolMax;
                    if (save == false) { save = true; }
                }

                if (detail.Species != entity.Species)
                {
                    entity.Species = detail.Species ?? string.Empty;
                    if (save == false) { save = true; }
                }
                if (detail.Strength != entity.Strength)
                {
                    entity.Strength = detail.Strength;
                    if (save == false) { save = true; }
                }
                var templatesSer = JsonConvert.SerializeObject(detail.Templates);
                if (templatesSer != entity.Templates)
                {
                    entity.Templates = templatesSer;
                    if (save == false) { save = true; }
                }
                if (detail.Vitality != entity.Vitality)
                {
                    entity.Vitality = detail.Vitality;
                    if (save == false) { save = true; }
                }
                if (detail.Wit != entity.Wit)
                {
                    entity.Wit = detail.Wit;
                    if (save == false) { save = true; }
                }
                if (detail.Willpower != entity.Willpower)
                {
                    entity.Willpower = detail.Willpower;
                    if (save == false) { save = true; }
                }

                if (save == true)
                {
                    entity.UpdatedBy = detail.CurrentUserId;
                    entity.DateUpdated = now;

                    await _dataContext.SaveChangesAsync();
                    result.CharacterId = entity.Id;                  
                }

                var saveExtras = false;

                var existingPowers = await _dataContext.TabletopCharacterPowers
                    .Where(o => o.IsActive && o.TabletopCharacterId == entity.Id)
                    .ToListAsync();

                existingPowers.ForEach(o =>
                {
                    if (detail.PowerIds.Contains(o.Id) == false)
                    {
                        o.IsActive = false;

                        if (saveExtras == false)
                        {
                            saveExtras = true;
                        }
                    }
                });


                var existingPowerIds = existingPowers.Select(o => o.Id).ToList();
                var newPowerEntities = new List<Data.Models.TabletopCharacterPower>();
                foreach (var powerId in detail.PowerIds.Where(o => existingPowerIds.Contains(o) == false))
                {
                    var powerEntity = new Data.Models.TabletopCharacterPower()
                    {
                        DateCreated = now,
                        IsActive = true,
                        TabletopCharacter = entity,
                        TabletopPowerId = powerId
                    };
                    newPowerEntities.Add(powerEntity);

                    if (saveExtras == false)
                    {
                        saveExtras = true;
                    }
                }

                var existingFactions = await _dataContext.TabletopCharacterFactions
                    .Where(o => o.IsActive && o.TabletopCharacterId == entity.Id)
                    .ToListAsync();

                existingFactions.ForEach(o =>
                {
                    if (detail.FactionIds.Contains(o.Id) == false)
                    {
                        o.IsActive = false;

                        if (saveExtras == false)
                        {
                            saveExtras = true;
                        }
                    }
                });

                var existingFactionIds = existingFactions.Select(o => o.Id).ToList();
                var newFactionEntities = new List<Data.Models.TabletopCharacterFaction>();
                foreach (var factionId in detail.FactionIds.Where(o => existingFactionIds.Contains(o) == false))
                {
                    var factionEntity = new Data.Models.TabletopCharacterFaction()
                    {
                        DateCreated = now,
                        IsActive = true,
                        TabletopCharacter = entity,
                        TabletopFactionId = factionId
                    };
                    newFactionEntities.Add(factionEntity);

                    if (saveExtras == false)
                    {
                        saveExtras = true;
                    }
                }

                ///

                var existingSkills = await _dataContext.TabletopCharacterSkills
                    .Where(o => o.IsActive && o.TabletopCharacterId == entity.Id)
                    .ToListAsync();

                existingSkills.ForEach(o =>
                {
                    if (detail.SkillIds.Contains(o.Id) == false)
                    {
                        o.IsActive = false;

                        if (saveExtras == false)
                        {
                            saveExtras = true;
                        }
                    }
                });

                var existingSkillIds = existingSkills.Select(o => o.Id).ToList();
                var newSkillEntities = new List<Data.Models.TabletopCharacterSkill>();
                foreach (var skillId in detail.SkillIds.Where(o => existingSkillIds.Contains(o) == false))
                {
                    var skillEntity = new Data.Models.TabletopCharacterSkill()
                    {
                        DateCreated = now,
                        IsActive = true,
                        TabletopCharacter = entity,
                        TabletopSkillId = skillId
                    };
                    newSkillEntities.Add(skillEntity);

                    if (saveExtras == false)
                    {
                        saveExtras = true;
                    }
                }

                ///

                if (newPowerEntities.Count > 0)
                {
                    _dataContext.TabletopCharacterPowers.AddRange(newPowerEntities);
                }
                if (newFactionEntities.Count > 0)
                {
                    _dataContext.TabletopCharacterFactions.AddRange(newFactionEntities);
                }
                if (newSkillEntities.Count > 0)
                {
                    _dataContext.TabletopCharacterSkills.AddRange(newSkillEntities);
                }

                if (saveExtras == true)
                {

                    await _dataContext.SaveChangesAsync();
                }
            }
            catch (Exception ex)
            {
                result.ErrorMessage = $"An error occurred while attempting to save the character: {ex.Message}";
            }

            return result;
        }

        public async Task<General.TabletopCharacterView> GetTabletopCharacterViewAsync(int? characterId)
        {
            var result = new General.TabletopCharacterView();
            General.TabletopCharacterDetail? detail;

            if (characterId == null)
            {
                detail = new General.TabletopCharacterDetail()
                {
                    Level = 0,
                    Strength = 10,
                    Dexterity = 10,
                    Vitality = 10,
                    Logic = 10,
                    Wit = 10,
                    Willpower = 10,
                    Charisma = 10,
                    Empathy = 10,
                    Resolution = 10,
                    IsMale = true
                };
            }
            else
            {
                var characterQuery = await _dataContext.TabletopCharacters
                    .Where(o => o.IsActive && characterId == o.Id)
                    .Select(o => new
                    {
                        Character = o,
                        Powers = o.TabletopCharacterPowers
                            .Where(p => p.IsActive)
                            .Select(p => p.TabletopPowerId)
                            .ToList(),
                        Factions = o.TabletopCharacterFactions
                           .Where(f => f.IsActive)
                           .Select(f => f.TabletopFactionId)
                           .ToList()
                    }).FirstOrDefaultAsync();

                if (characterQuery == null)
                {
                    throw new ArgumentException("Character not found");
                }

                detail = new General.TabletopCharacterDetail()
                {
                    Id = characterQuery.Character.Id,
                    Age = characterQuery.Character.Age,
                    Dexterity = characterQuery.Character.Dexterity,
                    Charisma = characterQuery.Character.Charisma,
                    Empathy = characterQuery.Character.Empathy,
                    Inspiration = characterQuery.Character.Inspiration,
                    IsMale = characterQuery.Character.IsMale,
                    Level = characterQuery.Character.Level,
                    Logic = characterQuery.Character.Logic,
                    MentalPointsPerLevel = characterQuery.Character.MentalPointsPerLevel,
                    MentalPool = characterQuery.Character.MentalPool,
                    Name = characterQuery.Character.Name,
                    MentalStressLethal = characterQuery.Character.MentalStressLethal,
                    MentalStressNonlethal = characterQuery.Character.MentalStressNonlethal,
                    Notes = characterQuery.Character.Notes,
                    PhysicalPointsPerLevel = characterQuery.Character.PhysicalPointsPerLevel,
                    PhysicalPool = characterQuery.Character.PhysicalPool,
                    PhysicalStressLethal = characterQuery.Character.PhysicalStressLethal,
                    PlayerId = characterQuery.Character.PlayerId,
                    PhysicalStressNonlethal = characterQuery.Character.PhysicalStressNonlethal,
                    Resolution = characterQuery.Character.Resolution,
                    SocialPointsPerLevel = characterQuery.Character.SocialPointsPerLevel,
                    SocialPool = characterQuery.Character.SocialPool,
                    SocialStressLethal = characterQuery.Character.SocialStressLethal,
                    PhysicalPoolMax = characterQuery.Character.PhysicalPoolMax,
                    MentalPoolMax = characterQuery.Character.MentalPoolMax,
                    SocialPoolMax = characterQuery.Character.SocialPoolMax,
                    Species = characterQuery.Character.Species,
                    Wit = characterQuery.Character.Wit,
                    Willpower = characterQuery.Character.Willpower,
                    Vitality = characterQuery.Character.Vitality,
                    Strength = characterQuery.Character.Strength,
                    SocialStressNonlethal = characterQuery.Character.SocialStressNonlethal,
                    PowerIds = characterQuery.Powers,
                    FactionIds = characterQuery.Factions
                };

                if (string.IsNullOrWhiteSpace(characterQuery.Character.Items) == false)
                {
                    var deser = JsonConvert.DeserializeObject<TabletopCharacterItemWrapper>(characterQuery.Character.Items);
                    if (deser != null)
                    {
                        detail.Items = deser.Items;
                    }
                }

                if (string.IsNullOrWhiteSpace(characterQuery.Character.Archetypes) == false)
                {
                    var deser = JsonConvert.DeserializeObject<List<string>>(characterQuery.Character.Archetypes);
                    if (deser != null)
                    {
                        detail.Archetypes = deser;
                    }
                }

                if (string.IsNullOrWhiteSpace(characterQuery.Character.Templates) == false)
                {
                    var deser = JsonConvert.DeserializeObject<List<string>>(characterQuery.Character.Templates);
                    if (deser != null)
                    {
                        detail.Templates = deser;
                    }
                }


                if (string.IsNullOrWhiteSpace(characterQuery.Character.ActiveMentalEffects) == false)
                {
                    var deser = JsonConvert.DeserializeObject<TabletopCharacterEffectWrapper>(characterQuery.Character.ActiveMentalEffects);
                    if (deser != null)
                    {
                        detail.MentalEffects = deser.Effects;
                    }
                }

                if (string.IsNullOrWhiteSpace(characterQuery.Character.ActivePhysicalEffects) == false)
                {
                    var deser = JsonConvert.DeserializeObject<TabletopCharacterEffectWrapper>(characterQuery.Character.ActivePhysicalEffects);
                    if (deser != null)
                    {
                        detail.PhysicalEffects = deser.Effects;
                    }
                }

                if (string.IsNullOrWhiteSpace(characterQuery.Character.ActiveSocialEffects) == false)
                {
                    var deser = JsonConvert.DeserializeObject<TabletopCharacterEffectWrapper>(characterQuery.Character.ActiveSocialEffects);
                    if (deser != null)
                    {
                        detail.SocialEffects = deser.Effects;
                    }
                }

                if (string.IsNullOrWhiteSpace(characterQuery.Character.SpecialPools) == false)
                {
                    var deser = JsonConvert.DeserializeObject<TabletopCharacterSpecialPoolWrapper>(characterQuery.Character.SpecialPools);
                    if (deser != null)
                    {
                        detail.SpecialPools = deser.Pools;
                    }
                }

                if (string.IsNullOrWhiteSpace(characterQuery.Character.PositivePhysicalTraits) == false)
                {
                    var deser = JsonConvert.DeserializeObject<List<string>>(characterQuery.Character.PositivePhysicalTraits);
                    if (deser != null)
                    {
                        detail.PositivePhysicalTraits = deser;
                    }
                }

                if (string.IsNullOrWhiteSpace(characterQuery.Character.PositiveMentalTraits) == false)
                {
                    var deser = JsonConvert.DeserializeObject<List<string>>(characterQuery.Character.PositiveMentalTraits);
                    if (deser != null)
                    {
                        detail.PositiveMentalTraits = deser;
                    }
                }

                if (string.IsNullOrWhiteSpace(characterQuery.Character.PositiveSocialTraits) == false)
                {
                    var deser = JsonConvert.DeserializeObject<List<string>>(characterQuery.Character.PositiveSocialTraits);
                    if (deser != null)
                    {
                        detail.PositiveSocialTraits = deser;
                    }
                }

                if (string.IsNullOrWhiteSpace(characterQuery.Character.NegativePhysicalTraits) == false)
                {
                    var deser = JsonConvert.DeserializeObject<List<string>>(characterQuery.Character.NegativePhysicalTraits);
                    if (deser != null)
                    {
                        detail.NegativePhysicalTraits = deser;
                    }
                }

                if (string.IsNullOrWhiteSpace(characterQuery.Character.NegativeMentalTraits) == false)
                {
                    var deser = JsonConvert.DeserializeObject<List<string>>(characterQuery.Character.NegativeMentalTraits);
                    if (deser != null)
                    {
                        detail.NegativeMentalTraits = deser;
                    }
                }

                if (string.IsNullOrWhiteSpace(characterQuery.Character.NegativeSocialTraits) == false)
                {
                    var deser = JsonConvert.DeserializeObject<List<string>>(characterQuery.Character.NegativeSocialTraits);
                    if (deser != null)
                    {
                        detail.NegativeSocialTraits = deser;
                    }
                }
            }

            result.Detail = detail;

            var users = await _dataContext.Users
                .Where(o => o.IsActive)
                .Select(o => new General.KeyValue()
                {
                    Id = o.Id,
                    Name = o.Username
                })
                .OrderBy(o => o.Name)                
                .ToListAsync();

            result.Users = users;

            var factions = await _dataContext.TabletopFactions
                .Where(o => o.IsActive)
                .Select(o => new General.TabletopFaction()
                {
                    Id = o.Id,
                    Description = o.Notes,
                    Name = o.Name
                }).OrderBy(o => o.Name)
                .ToListAsync();

            result.Factions = factions;
            result.Species = GetTabletopSpecies();

            var powers = await _dataContext.TabletopPowers
                .Where(o => o.IsActive)
                .Select(o => new General.TabletopPower()
                {
                    Description = o.Description,
                    ActiveEffect = o.ActiveEffect,
                    Id = o.Id,
                    PassiveEffect = o.PassiveEffect,
                    Name = o.Name,
                    TabletopCharacterCategoryId = o.TabletopCharacterCategoryId,
                    TabletopCharacterPowerSourceId = o.TabletopCharacterPowerSourceId,
                    Tier = o.Tier,
                    FreeEffect = o.FreeEffect
                }).OrderBy(o => o.TabletopCharacterPowerSourceId).ThenBy(o => o.Tier).ThenBy(o => o.Name)
                .ToListAsync();

            result.Skills = await GetSkillsAsync();
            result.Powers = powers;
            return result;
        }

        private async Task<List<TabletopCharacterSkill>> GetSkillsAsync()
        {
            var skills = await _dataContext.TabletopSkills
              .Where(o => o.IsActive && o.ParentId == null)
              .Select(o => new General.TabletopCharacterSkill() // Select General Skills
              {
                  Id = o.Id,
                  LevelId = o.LevelId,
                  Name = o.Name,
                  Description = o.Description,
                  CategoryId = o.TabletopCharacterCategoryId,
                  CharacterCount = o.TabletopCharacterSkills.Count(f => f.IsActive &&
                        f.TabletopSkill.IsActive && f.TabletopCharacter.IsActive),
                  ChildSkills = o.ChildSkills.Where(s => s.IsActive).Select(s => new General.TabletopCharacterSkill() // Select Specialization Skills 
                  {
                      Description = s.Description,
                      Id = s.Id,
                      LevelId = s.LevelId,
                      Name = s.Name,
                      ParentId = s.ParentId,
                      CategoryId = s.TabletopCharacterCategoryId,
                      CharacterCount = s.TabletopCharacterSkills.Count(f => f.IsActive &&
                          f.TabletopSkill.IsActive && f.TabletopCharacter.IsActive),
                      ChildSkills = s.ChildSkills.Where(e => e.IsActive).Select(e => new General.TabletopCharacterSkill() // Select Expertise Skills
                      {
                          Id = e.Id,
                          Description = e.Description,
                          Name = e.Name,
                          LevelId = e.LevelId,
                          ParentId = e.ParentId,
                          CategoryId = e.TabletopCharacterCategoryId,
                          CharacterCount = e.TabletopCharacterSkills.Count(f => f.IsActive &&
                              f.TabletopSkill.IsActive && f.TabletopCharacter.IsActive),
                          ChildSkills = e.ChildSkills.Where(m => m.IsActive).Select(m => new General.TabletopCharacterSkill() // Select Method Skills
                          {
                              Description = m.Description,
                              Id = m.Id,
                              LevelId = m.LevelId,
                              ParentId = m.ParentId,
                              Name = m.Name,
                              CategoryId = m.TabletopCharacterCategoryId,
                              CharacterCount = m.TabletopCharacterSkills.Count(f => f.IsActive &&
                                    f.TabletopSkill.IsActive && f.TabletopCharacter.IsActive),
                          }).OrderBy(m => m.Name).ToList()
                      }).OrderBy(e => e.Name).ToList()
                  }).OrderBy(s => s.Name).ToList()
              }).OrderBy(o => o.LevelId).ThenBy(o => o.Name)
              .ToListAsync();
            return skills;
        }

        public async Task<General.TabletopSettingsView> GetTabletopSetingsAsync() 
        {
            var factions = await _dataContext.TabletopFactions
                .Where(o => o.IsActive)
                .Select(o => new TabletopFaction() 
                {
                    Description = o.Notes,
                    Name = o.Name,
                    Id = o.Id,
                    CharacterCount = o.TabletopCharacterFactions.Count(f => f.IsActive &&
                        f.TabletopFaction.IsActive && f.TabletopCharacter.IsActive)
                }).OrderBy(o => o.Name)
                .ToListAsync();

            var powers = await _dataContext.TabletopPowers
                .Where(o => o.IsActive)
                .Select(o => new TabletopPower()
                {
                    Description = o.Description,
                    ActiveEffect = o.ActiveEffect,
                    PassiveEffect = o.PassiveEffect,
                    FreeEffect = o.FreeEffect,
                    Name = o.Name,
                    Id = o.Id,
                    TabletopCharacterCategoryId = o.TabletopCharacterCategoryId,
                    TabletopCharacterPowerSourceId = o.TabletopCharacterPowerSourceId,
                    CharacterCount = o.TabletopCharacterPowers.Count(f => f.IsActive &&
                        f.TabletopPower.IsActive && f.TabletopCharacter.IsActive),
                    Tier = o.Tier
                }).OrderBy(o => o.TabletopCharacterCategoryId).ThenBy(o => o.Tier).ThenBy(o => o.Name)
                .ToListAsync();

            var skills = await GetSkillsAsync();

            var detail = new TabletopSettingsDetail() 
            {
                Factions =  factions,
                Powers = powers,
                Skills = skills
            };
           
            return new TabletopSettingsView()
            {
                Detail = detail
            };
        }

        public async Task<General.TabletopSettingsSave> SaveTabletopSettingsAsync(TabletopSettingsDetail detail)
        {
            var result = new TabletopSettingsSave()
            {
                Detail = detail
            };

            var now = DateTime.UtcNow;

            try
            {
                var activePowers = await _dataContext.TabletopPowers
                    .Where(o => o.IsActive)
                    .ToListAsync();


                var savingPowerIds = detail.Powers.Select(o => o.Id).ToList();
                var activePowerIds = activePowers.Select(o => o.Id).ToList();

                activePowers.ForEach(o =>
                {
                    if (savingPowerIds.Contains(o.Id) == false)
                    {
                        o.IsActive = false;
                    }
                    else
                    {
                        var match = detail.Powers.Find(f => f.Id == o.Id);

                        if (match!.ActiveEffect != o.ActiveEffect)
                        {
                            o.ActiveEffect = match.ActiveEffect;
                        }
                        if (match!.Description != o.Description)
                        {
                            o.Description = match.Description;
                        }
                        if (match!.Tier != o.Tier)
                        {
                            o.Tier = match.Tier;
                        }
                        if (match!.Name != o.Name)
                        {
                            o.Name = match.Name ?? string.Empty;
                        }
                        if (match!.PassiveEffect != o.PassiveEffect)
                        {
                            o.PassiveEffect = match.PassiveEffect;
                        }
                        if (match!.FreeEffect != o.FreeEffect)
                        {
                            o.FreeEffect = match.FreeEffect;
                        }
                        if (match!.TabletopCharacterCategoryId != o.TabletopCharacterCategoryId)
                        {
                            o.TabletopCharacterCategoryId = match.TabletopCharacterCategoryId;
                        }
                        if (match!.TabletopCharacterPowerSourceId != o.TabletopCharacterPowerSourceId)
                        {
                            o.TabletopCharacterPowerSourceId = match.TabletopCharacterPowerSourceId;
                        }
                    }
                });

                foreach (var power in detail.Powers.Where(o => activePowerIds.Contains(o.Id ?? 0) == false))
                {
                    var newEntity = new Data.Models.TabletopPower()
                    {
                        DateCreated = now,
                        Description = power.Description,
                        ActiveEffect = power.ActiveEffect,
                        IsActive = true,
                        Name = power.Name ?? string.Empty,
                        PassiveEffect = power.PassiveEffect,
                        FreeEffect = power.FreeEffect,
                        TabletopCharacterCategoryId = power.TabletopCharacterCategoryId,
                        TabletopCharacterPowerSourceId = power.TabletopCharacterPowerSourceId,
                        CreatedBy = detail.UserId ?? 0,
                        Tier = power.Tier
                    };

                    _dataContext.TabletopPowers.Add(newEntity);
                }

                var activeFactions = await _dataContext.TabletopFactions
                    .Where(o => o.IsActive)
                    .ToListAsync();

                var savingFactionIds = detail.Factions.Select(o => o.Id).ToList();
                var activeFactionIds = activeFactions.Select(o => o.Id).ToList();

                activeFactions.ForEach(o =>
                {
                    if (savingFactionIds.Contains(o.Id) == false)
                    {
                        o.IsActive = false;
                    }
                    else
                    {
                        var match = detail.Factions.Find(f => f.Id == o.Id);

                        if (match!.Description != o.Notes)
                        {
                            o.Notes = match.Description;
                        }
                        if (match!.Name != o.Name)
                        {
                            o.Name = match.Name ?? string.Empty;
                        }
                    }
                });

                foreach (var faction in detail.Factions.Where(o => activeFactionIds.Contains(o.Id ?? 0) == false))
                {
                    var newEntity = new Data.Models.TabletopFaction()
                    {
                        DateCreated = now,
                        Notes = faction.Description,
                        IsActive = true,
                        Name = faction.Name ?? string.Empty,
                        CreatedBy = detail.UserId ?? 0
                    };

                    _dataContext.TabletopFactions.Add(newEntity);
                }

                ////

                var activeSkills = await _dataContext.TabletopSkills
                    .Where(o => o.IsActive)
                    .ToListAsync();

                var flattenedSavingSkills = new List<TabletopCharacterSkill>();

                var savingGeneralSkills = detail.Skills.Select(o => new TabletopCharacterSkill()
                {
                    Description = o.Description,
                    Id = o.Id,
                    LevelId = o.LevelId,
                    Name = o.Name,
                    CategoryId = o.CategoryId,
                }).ToList();
                var savingSpecializationSkills = detail.Skills.SelectMany(o => o.ChildSkills.Select(s => new TabletopCharacterSkill()
                {
                    Description = s.Description,
                    Id = s.Id,
                    LevelId = s.LevelId,
                    Name = s.Name,
                    ParentId = s.ParentId,
                    CategoryId = o.CategoryId,
                })).ToList();
                var savingExpertiseSkills = detail.Skills.SelectMany(o => o.ChildSkills.SelectMany(s => s.ChildSkills.Select(e => new TabletopCharacterSkill()
                {
                    Description = e.Description,
                    Id = e.Id,
                    LevelId = e.LevelId,
                    Name = e.Name,
                    ParentId = e.ParentId,
                    CategoryId = o.CategoryId,
                }))).ToList();
                var savingMethodSkills = detail.Skills.SelectMany(o => o.ChildSkills
                    .SelectMany(s => s.ChildSkills.SelectMany(e => e.ChildSkills.Select(m => new TabletopCharacterSkill()
                    {
                        Description = m.Description,
                        Id = m.Id,
                        LevelId = m.LevelId,
                        Name = m.Name,
                        ParentId = m.ParentId,
                        CategoryId = o.CategoryId,
                    })))).ToList();

                flattenedSavingSkills.AddRange(savingGeneralSkills);
                flattenedSavingSkills.AddRange(savingSpecializationSkills);
                flattenedSavingSkills.AddRange(savingExpertiseSkills);
                flattenedSavingSkills.AddRange(savingMethodSkills);

                var savingSkillIds = flattenedSavingSkills.Select(o => o.Id).ToList();

                var activeSkillIds = activeSkills.Select(o => o.Id).ToList();

                activeSkills.ForEach(o =>
                {
                    if (savingSkillIds.Contains(o.Id) == false)
                    {
                        o.IsActive = false;
                    }
                    else
                    {
                        var match = flattenedSavingSkills.Find(f => f.Id == o.Id);

                        if (match!.Description != o.Description)
                        {
                            o.Description = match.Description;
                        }
                        if (match!.Name != o.Name)
                        {
                            o.Name = match.Name ?? string.Empty;
                        }
                        if (match!.LevelId != o.LevelId)
                        {
                            o.LevelId = match.LevelId;
                        }
                        if (match!.ParentId != o.ParentId)
                        {
                            o.ParentId = match.ParentId;
                        }
                        if (match!.CategoryId != o.TabletopCharacterCategoryId)
                        {
                            o.TabletopCharacterCategoryId = match.CategoryId;
                        }
                    }
                });

                void processDescendingSkills(TabletopCharacterSkill skill, bool createNewEntity,
                    Data.Models.TabletopSkill? parentEntity)
                {

                    // Skill starts as general; no parent;

                    if (createNewEntity == true) // If skill is new, create it and then create entities for all descendants
                    {
                        var newEntity = new Data.Models.TabletopSkill()
                        {
                            DateCreated = now,
                            Description = skill.Description,
                            IsActive = true,
                            Name = skill.Name ?? string.Empty,
                            CreatedBy = detail.UserId ?? 0,
                            LevelId = skill.LevelId,
                            Parent = parentEntity,
                            TabletopCharacterCategoryId = skill.CategoryId
                        };
                        _dataContext.TabletopSkills.Add(newEntity);

                        foreach (var childSkill in skill.ChildSkills)
                        {
                            processDescendingSkills(childSkill, true, newEntity);
                        }
                    }
                    else // If checking an existing skill for new descendants
                    {
                        // General skill must already exist

                        var existingEntity = activeSkills.Find(o => o.Id == skill.Id); 

                        // Run through specializations
                        foreach (var childSkill in skill.ChildSkills) // Run through children; 
                        {
                            if (activeSkillIds.Contains(childSkill.Id ?? 0) == false) // If a child is new, all subsequent levels must be created 
                            {
                                // If specialization is new, pass in the general Entity
                                processDescendingSkills(childSkill, true, existingEntity);
                            }
                            else
                            {
                                processDescendingSkills(childSkill, false, existingEntity);
                            }
                        }
                    }
                }

                foreach (var generalSkill in detail.Skills)
                {
                    if (activeSkillIds.Contains(generalSkill.Id ?? 0) == false)
                    {
                        // Save new general skills and their children
                        /*
                        var newGeneralEntity = new Data.Models.TabletopSkill()
                        {
                            DateCreated = now,
                            Description = generalSkill.Description,
                            IsActive = true,
                            Name = generalSkill.Name ?? string.Empty,
                            CreatedBy = detail.UserId ?? 0,
                            LevelId = generalSkill.LevelId,
                            ParentId = null,
                            TabletopCharacterCategoryId = generalSkill.CategoryId
                        };
                        */
//                        _dataContext.TabletopSkills.Add(newGeneralEntity);

                        processDescendingSkills(generalSkill, true, null);
                    }
                    else
                    {
                        // General skill already exists, but children need to be checked

//                        var existingGeneralEntity = activeSkills.FirstOrDefault(o => o.Id == generalSkill.Id);

                        processDescendingSkills(generalSkill, false, null);
                    }
                }
                /*
                foreach (var generalSkill in detail.Skills) 
                {
                    if (activeSkillIds.Contains(generalSkill.Id ?? 0) == false)
                    {
                        // Save new general skills and their children

                        var newGeneralEntity = new Data.Models.TabletopSkill()
                        {
                            DateCreated = now,
                            Description = generalSkill.Description,
                            IsActive = true,
                            Name = generalSkill.Name ?? string.Empty,
                            CreatedBy = detail.UserId ?? 0,
                            LevelId = generalSkill.LevelId,
                            ParentId = null,
                            TabletopCharacterCategoryId = generalSkill.CategoryId
                        };

                        _dataContext.TabletopSkills.Add(newGeneralEntity);

                        foreach (var specializedSkill in generalSkill.ChildSkills)
                        {
                            var newSpecializedEntity = new Data.Models.TabletopSkill()
                            {
                                DateCreated = now,
                                Description = specializedSkill.Description,
                                IsActive = true,
                                Name = specializedSkill.Name ?? string.Empty,
                                CreatedBy = detail.UserId ?? 0,
                                LevelId = specializedSkill.LevelId,
                                Parent = newGeneralEntity,
                                TabletopCharacterCategoryId = specializedSkill.CategoryId
                            };
                            _dataContext.TabletopSkills.Add(newSpecializedEntity);

                            foreach (var expertiseSkill in specializedSkill.ChildSkills)
                            {
                                var newExpertiseEntity = new Data.Models.TabletopSkill()
                                {
                                    DateCreated = now,
                                    Description = expertiseSkill.Description,
                                    IsActive = true,
                                    Name = expertiseSkill.Name ?? string.Empty,
                                    CreatedBy = detail.UserId ?? 0,
                                    LevelId = expertiseSkill.LevelId,
                                    Parent = newSpecializedEntity,
                                    TabletopCharacterCategoryId = expertiseSkill.CategoryId
                                };
                                _dataContext.TabletopSkills.Add(newExpertiseEntity);

                                foreach (var methodSkill in expertiseSkill.ChildSkills)
                                {
                                    var newMethodEntity = new Data.Models.TabletopSkill()
                                    {
                                        DateCreated = now,
                                        Description = methodSkill.Description,
                                        IsActive = true,
                                        Name = methodSkill.Name ?? string.Empty,
                                        CreatedBy = detail.UserId ?? 0,
                                        LevelId = methodSkill.LevelId,
                                        Parent = newExpertiseEntity,
                                        TabletopCharacterCategoryId = methodSkill.CategoryId
                                    };
                                    _dataContext.TabletopSkills.Add(newMethodEntity);
                                }
                            }
                        }
                    }
                    else
                    {
                        foreach(var specializedSkill in generalSkill.ChildSkills)
                        {
                            if (activeSkillIds.Contains(specializedSkill.Id ?? 0) == false)
                            {
                                // Save new specialized skills and their children for existing general skills
                            }
                            else
                            {

                            }


                        }
                    }
                }






                foreach (var skill in flattenedSavingSkills.Where(o => activeSkillIds.Contains(o.Id ?? 0) == false))
                {
                    var newEntity = new Data.Models.TabletopSkill()
                    {
                        DateCreated = now,
                        Description = skill.Description,
                        IsActive = true,
                        Name = skill.Name ?? string.Empty,
                        CreatedBy = detail.UserId ?? 0,
                        LevelId = skill.LevelId,
                        ParentId = skill.ParentId,
                        TabletopCharacterCategoryId = skill.CategoryId
                    };

                    _dataContext.TabletopSkills.Add(newEntity);
                }
                */
                ////

                await _dataContext.SaveChangesAsync();
            }
            catch (Exception ex)
            {
                result.ErrorMessage = $"An error occurred while trying to save the tabletop settings: {ex.Message}";
            }

            return result;
        }
    }
}

