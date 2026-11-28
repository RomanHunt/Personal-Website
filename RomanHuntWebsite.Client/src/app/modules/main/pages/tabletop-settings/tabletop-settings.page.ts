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
    powers: 2,
    skills: 3
  };

  activeTab: number;

  filteredSourceId: number;
  filteredTier: number;
  filteredSkillCategory: number;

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

  powerSourceFilterOptions = Object.entries(Models.TabletopCharacterPowerSource)
    .filter(([key]) => isNaN(Number(key)))
    .map(([key, value]): Models.KeyValue => ({
      name: key,
      id: value as Models.TabletopCharacterPowerSource
    }));

  tierFilterOptions: Models.KeyValue[] = [
    { id: 0, name: "All Tiers" },
    { id: 1, name: "Tier 1" },
    { id: 2, name: "Tier 2" },
    { id: 3, name: "Tier 3" },
    { id: 4, name: "Tier 4" },
    { id: 5, name: "Tier 5" },
    { id: 6, name: "Tier 6" },
    { id: 7, name: "Tier 7" },
    { id: 8, name: "Tier 8" },
    { id: 9, name: "Tier 9" },
  ];

  categoryFilterOptions: Models.KeyValue[] = [
    { id: -1, name: "All Categories"},
    { id: Models.TabletopCharacterCategory.Physical, name: "Physical" },
    { id: Models.TabletopCharacterCategory.Mental, name: "Mental" },
    { id: Models.TabletopCharacterCategory.Social, name: "Social" },
  ];

  skillLevels = {
    General: Models.TabletopCharacterSkillLevel.General,
    Specialization: Models.TabletopCharacterSkillLevel.Specialization,
    Expertise: Models.TabletopCharacterSkillLevel.Expertise,
    Methods: Models.TabletopCharacterSkillLevel.Method
  };

  skillExpandedIndex: number = -1;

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
          skills: this.fb.array([])
        });
        this.loadDetail(result.detail!);
        this.activeTab = 1;
        this.confirming = false;
        this.filteredSourceId = -1;
        this.filteredTier = 0;
        this.filteredSkillCategory = -1;
        const allOptions: Models.KeyValue = { id: -1, name: "All Sources" };
        this.powerSourceFilterOptions.unshift(allOptions);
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
  get fs() { return (this.f.skills as UntypedFormArray).controls; }

  onPowerSourceFilter(event: Event) {
    const selectElement = event.target as HTMLSelectElement;
    const selectedValue = selectElement.value;
    this.filteredSourceId = Number(selectedValue);
  }

  onPowerTierFilter(event: Event) {
    const selectElement = event.target as HTMLSelectElement;
    const selectedValue = selectElement.value;
    this.filteredTier = Number(selectedValue);
  }

  onSkillCategoryFilter(event: Event) {
    const selectElement = event.target as HTMLSelectElement;
    const selectedValue = selectElement.value;
    this.filteredSkillCategory = Number(selectedValue);
  }

  loadDetail(detail: Models.TabletopSettingsDetail) {
    this.model.patchValue(detail);
    this.model.markAsPristine();

    const factionArray = this.f.factions as UntypedFormArray;
    factionArray.clear();
    detail.factions.forEach(v => this.addFaction(factionArray, v, false));

    const powerArray = this.f.powers as UntypedFormArray;
    powerArray.clear();
    detail.powers.forEach(v => this.addPower(powerArray, v, false));

    const skillArray = this.f.skills as UntypedFormArray;
    skillArray.clear();

    detail.skills.forEach(skill => {
      skillArray.push(this.createSkillForm(skill));
    });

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
      freeEffect: [item?.freeEffect],
      tier: [item?.tier],
      activeEffect: [item?.activeEffect],
      tabletopCharacterCategoryId: [item?.tabletopCharacterCategoryId],
      tabletopCharacterPowerSourceId: [item?.tabletopCharacterPowerSourceId],
      characterCount: [item?.characterCount]
    }));

    if (markAsDirty)
      ctrlArray.markAsDirty();
    this.powers.push(item);
  }

  private createSkillForm(item: Models.TabletopCharacterSkill): UntypedFormGroup {

    return this.fb.group({
      id: [item?.id],
      name: [item?.name, [
        Validators.required,
        Validators.maxLength(255)
      ]],
      description: [item?.description],
      characterCount: [item?.characterCount ?? 0],
      parentId: [item?.parentId],
      levelId: [item?.levelId],
      categoryId: [item?.categoryId],
      childSkills: this.fb.array(
        (item?.childSkills ?? []).map(child => this.createSkillForm(child))
      )
    });
  }


  createPower() {
    const ctrlArray = this.f.powers as UntypedFormArray;

    const newItem: Models.TabletopPower = {
      description: null,
      activeEffect: null,
      id: null,
      passiveEffect: null,
      freeEffect: null,
      tier: 1,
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

  private getChildSkills(
    skill: AbstractControl
  ): UntypedFormArray {
    return skill.get('childSkills') as UntypedFormArray;
  }

  createSpecialization(index: number, parentSkill: AbstractControl | null) {

    if (this.skillExpandedIndex !== index) {
      this.skillExpandedIndex = index;
    }
    this.createSkill(this.skillLevels.Specialization, parentSkill);
  }

  createSkill(levelId: number, parentSkill: AbstractControl | null) {

    const newSkill: Models.TabletopCharacterSkill = {
      description: null,
      categoryId: parentSkill?.get('categoryId')?.value ?? Models.TabletopCharacterCategory.Physical,
      name: null,
      id: null,
      levelId: levelId,
      characterCount: 0,
      childSkills: [],
      parentId: parentSkill?.get('id')?.value ?? null
    };

    const newSkillForm = this.createSkillForm(newSkill);

    if (parentSkill === null) {
      (this.f.skills as UntypedFormArray).push(newSkillForm);
    } else {
      this.getChildSkills(parentSkill).push(newSkillForm);
    }

    this.model.markAsDirty();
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

  removeSkill(skill: AbstractControl) {
    if (skill.get('characterCount')?.value !== 0) {
      return;
    }

    const parent = skill.parent as UntypedFormArray;

    if (!parent) {
      return;
    }

    const index = parent.controls.indexOf(skill);

    if (index !== -1) {
      parent.removeAt(index);
      this.model.markAsDirty();
    }
  }

  setActiveTab(index: number) {
    this.activeTab = index;
  }

  toggleSkillExpanded(index: number) {
    this.skillExpandedIndex =
      this.skillExpandedIndex === index ? -1 : index;
  }

}
