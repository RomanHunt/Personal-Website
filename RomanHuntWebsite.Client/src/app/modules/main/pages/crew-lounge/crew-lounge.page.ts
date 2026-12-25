import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService, UserSession } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-crew-lounge',
  templateUrl: './crew-lounge.page.html',
  styles: [],
  standalone: false
})
export class CrewLoungePage implements OnInit {
  loaded = false;
  userSession$: UserSession;
  activeUserId: number;

  constructor(private authSvc: AuthService) {
    this.userSession$ = authSvc.currentUserValue;
  }

  ngOnInit(): void {
    this.activeUserId = Number(this.userSession$.userId);

  }
}
