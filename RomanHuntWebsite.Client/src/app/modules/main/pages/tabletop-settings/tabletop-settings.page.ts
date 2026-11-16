import { Component, OnInit, inject, ChangeDetectorRef, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { GeneralService } from '../../../../core/services/general.service';
import * as Models from '../../../../shared/models/models';
import { AuthService, UserSession } from '../../../../core/services/auth.service';
import {
  UntypedFormBuilder, UntypedFormGroup, UntypedFormArray, Validators, FormGroupDirective,
  UntypedFormControl, AbstractControl
} from '@angular/forms';

@Component({
  selector: 'app-tabletop-settings',
  templateUrl: './tabletop-settings.page.html',
  styles: [],
  standalone: false
})
export class TabletopSettingsPage implements OnInit {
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


  factions: Models.TabletopFaction[] = [];
  powers: Models.TabletopPower[] = [];

  tabs = {
    factions: 1,
    powers: 2
  };

  activeTab: number;

  constructor(private route: ActivatedRoute, private generalSvc: GeneralService, private fb: UntypedFormBuilder,
    private authService: AuthService) {
    this.userSession$ = authService.currentUserValue;
  }

  ngOnInit(): void {
    this.generalSvc.getTabletopSettings().subscribe({
      next: result => {
        this.activeUserId = Number(this.userSession$.userId);
        this.model = this.fb.group({
          factions: this.fb.array([]),
          powers: this.fb.array([]),
        });
        this.loadDetail(result.detail!);
        this.activeTab = 1;
        this.confirming = false;
        this.loaded = true;
        this.cdr.detectChanges();
      },
      error: error => {
        this.confirming = false;
        this.responseMsg = "An error occurred while attempting to load tabletop settings";
        this.cdr.detectChanges();
        console.error(error);
      }
    });
  }

  get f() { return this.model.controls; }
  get ff() { return (this.f.factions as UntypedFormArray).controls; }
  get fp() { return (this.f.powers as UntypedFormArray).controls; }



  loadDetail(detail: Models.TabletopSettingsDetail) {
    this.model.patchValue(detail);
    this.model.markAsPristine();

    const factionArray = this.f.factions as UntypedFormArray;
    factionArray.clear();
    detail.factions.forEach(v => this.addFaction(factionArray, v, false));

    const powerArray = this.f.powers as UntypedFormArray;
    powerArray.clear();
    detail.powers.forEach(v => this.addPower(powerArray, v, false));

    this.detail = detail;
    this.powers = detail.powers;
    this.factions = detail.factions;
  }

  private addFaction(ctrlArray: UntypedFormArray, item: Models.TabletopFaction, markAsDirty: boolean) {
    ctrlArray.push(this.fb.group({
      id: [item?.id],
      name: [item?.name, [
        Validators.required,
        Validators.maxLength(255)
      ]],
      description: [item?.description],
      characterCount: [item?.characterCount]
    }));

    if (markAsDirty)
      ctrlArray.markAsDirty();
    this.factions.push(item);
  }

  private addPower(ctrlArray: UntypedFormArray, item: Models.TabletopPower, markAsDirty: boolean) {
    ctrlArray.push(this.fb.group({
      id: [item?.id],
      name: [item?.name, [
        Validators.required,
        Validators.maxLength(255)
      ]],
      description: [item?.description],
      passiveEffect: [item?.passiveEffect],
      activeEffect: [item?.activeEffect],
      tabletopCharacterCategoryId: [item?.tabletopCharacterCategoryId],
      tabletopCharacterPowerSourceId: [item?.tabletopCharacterPowerSourceId],
      characterCount: [item?.characterCount]
    }));

    if (markAsDirty)
      ctrlArray.markAsDirty();
    this.powers.push(item);
  }

  createPower() {
    const ctrlArray = this.f.powers as UntypedFormArray;

    const newItem: Models.TabletopPower = {
      description: null,
      activeEffect: null,
      id: null,
      passiveEffect: null,
      name: null,
      tabletopCharacterCategoryId: 0,
      tabletopCharacterPowerSourceId: 0,
      characterCount: 0
    };

    this.addPower(ctrlArray, newItem, true);
  }

  createFaction() {
    const ctrlArray = this.f.factions as UntypedFormArray;

    const newItem: Models.TabletopFaction = {
      description: null,
      id: null,
      name: null,
      characterCount: 0
    };

    this.addFaction(ctrlArray, newItem, true);
  }

  submitForm() {
    this.formRef.ngSubmit.emit();
  }

  onSubmit() {
    this.model.markAllAsTouched();

    const detail: Models.TabletopSettingsDetail = this.model.value;
    detail.userId = this.activeUserId;
    this.confirming = true;
    this.generalSvc.saveTabletopSettings(detail).subscribe({
      next: result => {

        if (!result.errorMessage) {
          this.loadDetail(result.detail!);
        }
        this.errorMessage = result.errorMessage;
        this.confirming = false;
      },
      error: error => {
        this.errorMessage = error;
        this.confirming = false;
      }
    });
  }

  removePower(power: Models.TabletopPower, removedIndex: number) {
    if (power !== null && power.characterCount === 0) {

      const detail: Models.TabletopSettingsDetail = this.model.value;
      this.powers = [];

      const ctrlArray = this.f.powers as UntypedFormArray;
      ctrlArray.clear();
      let index = 0;
      detail.powers.forEach(v => {
        if (index !== removedIndex) {
          this.addPower(ctrlArray, v, false)
        }
        index++;
      });

      this.model.markAsDirty();
    }
  }

  removeFaction(faction: Models.TabletopFaction, removedIndex: number) {
    if (faction !== null && faction.characterCount === 0) {

      const detail: Models.TabletopSettingsDetail = this.model.value;
      this.factions = [];

      const ctrlArray = this.f.factions as UntypedFormArray;
      ctrlArray.clear();
      let index = 0;
      detail.factions.forEach(v => {
        if (index !== removedIndex) {
          this.addFaction(ctrlArray, v, false)
        }
        index++;
      });

      this.model.markAsDirty();
    }
  }

  setActiveTab(index: number) {
    this.activeTab = index;
  }

}
