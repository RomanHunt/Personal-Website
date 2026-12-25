import { Component, OnInit, inject, ChangeDetectorRef, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { GeneralService } from '../../../../core/services/general.service';
import * as Models from '../../../../shared/models/models';
import { AuthService, UserSession } from '../../../../core/services/auth.service';
import {
  UntypedFormBuilder, UntypedFormGroup, UntypedFormArray, Validators, FormGroupDirective,
  UntypedFormControl, AbstractControl
} from '@angular/forms';


@Component({
  selector: 'app-tabletop-character-list',
  templateUrl: './tabletop-character-list.page.html',
  styles: [],
  standalone: false
})
export class TabletopCharacterListPage implements OnInit {
  @ViewChild('formRef') formRef: FormGroupDirective;
  loaded = false;
  confirming = false;
  responseMsg?: string;
  private cdr = inject(ChangeDetectorRef);
  detail: Models.TabletopSettingsDetail;
  model!: UntypedFormGroup;
  errorMessage: string | null;
  activeUserId: number;
  userSession$: UserSession;
  private router = inject(Router)

  factions: Models.TabletopFaction[] = [];
  powers: Models.TabletopPower[] = [];

  activeTab: number;

  categoryOptions: Models.KeyValue[] = [
    { id: Models.TabletopCharacterCategory.Mental, name: "Mental" },
    { id: Models.TabletopCharacterCategory.Physical, name: "Physical" },
    { id: Models.TabletopCharacterCategory.Social, name: "Social" },
  ];

  powerSourceOptions = Object.entries(Models.TabletopCharacterPowerSource)
    .filter(([key]) => isNaN(Number(key)))
    .map(([key, value]): Models.KeyValue => ({
      name: key,
      id: value as Models.TabletopCharacterPowerSource
    }));

  currentPage = 0;
  characters: Models.TabletopCharacterSummary[] = [];
  totalCharacters: number;

  nameFilter: string | null;
  sortDescending: boolean = false;
  sortBy: string;
  pageNumber: number;
  pageSize = 20;


  constructor(private route: ActivatedRoute, private generalSvc: GeneralService, private fb: UntypedFormBuilder,
    private authService: AuthService) {
    this.userSession$ = authService.currentUserValue;
  }

  ngOnInit(): void {

    this.sortBy = "name";
    this.pageNumber = 0;

    const query: Models.TabletopCharacterListQuery = {
      sortDescending: this.sortDescending,
      sortBy: this.sortBy,
      nameFilter: this.nameFilter,
      pageNumber: this.pageNumber
    };

    this.generalSvc.getTabletopCharacters(query).subscribe({
      next: result => {
        this.activeUserId = Number(this.userSession$.userId);

        this.currentPage = 0;
        this.characters = result.characters;

        this.totalCharacters = result.totalCharacters;

        this.loaded = true;
        this.cdr.detectChanges();
      },
      error: error => {
        this.confirming = false;
        this.responseMsg = "An error occurred while attempting to load tabletop characters";
        this.cdr.detectChanges();
        console.error(error);
      }
    });
  }

  changePage(pageNumber: number) {
    this.confirming = true;
    const query: Models.TabletopCharacterListQuery = {
      sortDescending: this.sortDescending,
      sortBy: this.sortBy,
      nameFilter: this.nameFilter,
      pageNumber: this.pageNumber
    };

    this.generalSvc.getTabletopCharacters(query).subscribe({
      next: result => {
        this.confirming = false;
        this.characters = result.characters;
        this.currentPage = pageNumber;
        this.cdr.detectChanges();
      },
      error: error => {
        this.confirming = false;
        this.errorMessage = "An error occurred while attempting to change the characters page";
        this.cdr.detectChanges();
        console.error(error);
      }
    });
  }


  createCharacter() {
    this.router.navigateByUrl('/crew-lounge/tabletop-characters/new');
  }

  get maxPage(): number {

    if (this.totalCharacters === 0) {
      return 0;
    }

    return Math.ceil(this.totalCharacters / this.pageSize) - 1;
  }
}
