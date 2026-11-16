import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { AboutPage } from '../main/pages/about/about.page';
import { ContactPage } from '../main/pages/contact/contact.page';
import { HomePage } from '../main/pages/home/home.page';
import { ResumePage } from '../main/pages/resume/resume.page';
import { ResetPasswordPage } from '../main/pages/reset-password/reset-password.page';
import { UserSettingsPage } from '../main/pages/user-settings/user-settings.page';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivateAccountPage } from '../main/pages/activate-account/activate-account.page';
import { CrewLoungePage } from '../main/pages/crew-lounge/crew-lounge.page';
import { TabletopSettingsPage } from '../main/pages/tabletop-settings/tabletop-settings.page';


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
    TabletopSettingsPage
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(MODULE_ROUTES),
    ReactiveFormsModule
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
    TabletopSettingsPage
  ]
})
export class MainModule { }
