import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { AboutPage } from '../main/pages/about/about.page';
import { ContactPage } from '../main/pages/contact/contact.page';
import { HomePage } from '../main/pages/home/home.page';
import { ResumePage } from '../main/pages/resume/resume.page';
import { ResetPasswordPage } from '../main/pages/reset-password/reset-password.page';
import { UserSettingsPage } from '../main/pages/user-settings/user-settings.page';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { ActivateAccountPage } from '../main/pages/activate-account/activate-account.page';
import { CrewLoungePage } from '../main/pages/crew-lounge/crew-lounge.page';
import { TabletopSettingsPage } from '../main/pages/tabletop-settings/tabletop-settings.page';
import { TabletopCharacterListPage } from '../main/pages/tabletop-character-list/tabletop-character-list.page';
import { TabletopCharacterPage } from '../main/pages/tabletop-character/tabletop-character.page';
import { TabletopCharacterLevelUpModalComponent } from '../main/components/tabletop-character-level-up-modal/tabletop-character-level-up-modal.component';
import { MyCharactersPage } from '../main/pages/my-characters/my-characters.page';

const MODULE_ROUTES: Routes = [
  {
    path: 'about', component: AboutPage
  },
  {
    path: 'contact', component: ContactPage
  },
  {
    path: 'home', component: HomePage
  },
  {
    path: 'resume', component: ResumePage
  },
  {
    path: '', component: HomePage
  },
  {
    path: 'reset-password', component: ResetPasswordPage
  },
  {
    path: 'user-settings', component: UserSettingsPage
  },
  {
    path: 'activate-account', component: ActivateAccountPage
  },
  {
    path: 'crew-lounge', component: CrewLoungePage,
  },
  {
    path: 'crew-lounge/tabletop-settings', component: TabletopSettingsPage,
  },
  {
    path: 'crew-lounge/tabletop-characters', component: TabletopCharacterListPage,
  },
  {
    path: 'crew-lounge/tabletop-characters/:characterId', component: TabletopCharacterPage,
  },
  {
    path: 'crew-lounge/my-characters', component: MyCharactersPage
  }
];

@NgModule({
  declarations: [
    AboutPage,
    ContactPage,
    HomePage,
    ResumePage,
    ResetPasswordPage,
    UserSettingsPage,
    ActivateAccountPage,
    CrewLoungePage,
    TabletopSettingsPage,
    TabletopCharacterListPage,
    TabletopCharacterPage,
    MyCharactersPage,
    TabletopCharacterLevelUpModalComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(MODULE_ROUTES),
    ReactiveFormsModule,
    FormsModule
  ],
  exports: [
    AboutPage,
    HomePage,
    ContactPage,   
    ResumePage,
    ResetPasswordPage,
    UserSettingsPage,
    ActivateAccountPage,
    CrewLoungePage,
    TabletopSettingsPage,
    TabletopCharacterListPage,
    TabletopCharacterPage,
    MyCharactersPage
  ]
})
export class MainModule { }
