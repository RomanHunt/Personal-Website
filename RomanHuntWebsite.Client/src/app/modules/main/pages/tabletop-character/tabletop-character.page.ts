import { Component, OnInit, inject, ChangeDetectorRef, ViewChild } from '@angular/core';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { GeneralService } from '../../../../core/services/general.service';
import * as Models from '../../../../shared/models/models';
import { AuthService, UserSession } from '../../../../core/services/auth.service';
import {
  UntypedFormBuilder, UntypedFormGroup, UntypedFormArray, Validators, FormGroupDirective,
  UntypedFormControl, AbstractControl, FormArray, FormControl, FormGroup
} from '@angular/forms';
import { switchMap } from 'rxjs/operators';
import { Observable, of } from 'rxjs';
import { TabletopCharacterLevelUpModalComponent } from '../../components/tabletop-character-level-up-modal/tabletop-character-level-up-modal.component'

@Component({
  selector: 'app-tabletop-character',
  templateUrl: './tabletop-character.page.html',
  styles: [],
  standalone: false
})
export class TabletopCharacterPage implements OnInit {
  @ViewChild('formRef') formRef: FormGroupDirective;
  @ViewChild(TabletopCharacterLevelUpModalComponent) levelUpModal: TabletopCharacterLevelUpModalComponent;
  loaded = false;
  confirming = false;
  responseMsg?: string;
  private cdr = inject(ChangeDetectorRef);
  detail: Models.TabletopCharacterDetail;
  model!: UntypedFormGroup;
  errorMessage: string | null;
  activeUserId: number;
  userSession$: UserSession;
  private router = inject(Router)

  users: Models.KeyValue[];

  factions: Models.TabletopFaction[] = [];
  skills: Models.TabletopCharacterSkill[] = [];
  powers: Models.TabletopPower[] = [];
  templates: Models.KeyValue[] = [];

  tabs = {
    overview: 1,
    pools: 2,
    traits: 3,
    skills: 4,
    powers: 5,
    images: 6
  };

  bonusAttributes = {
    physical: Models.TabletopCharacterCategory.Physical,
    mental: Models.TabletopCharacterCategory.Mental,
    social: Models.TabletopCharacterCategory.Social
  }; 

  bonusAttribute: number = 0;

  physicalPointsPerLevel: number;
  mentalPointsPerLevel: number;
  socialPointsPerLevel: number;

  activeTab: number;
  speciesCategories: Models.TabletopCharacterSpeciesCategory[];

  selectedCategory: Models.TabletopCharacterSpeciesCategory | null = null;
  selectedSpecies: string | null = null;
  imageError: string | null = null;

  categoryOptions =
    {
      Physical: Models.TabletopCharacterCategory.Physical,
      Mental: Models.TabletopCharacterCategory.Mental,
      Social: Models.TabletopCharacterCategory.Social
    };


  effectDurationUnits = Object.entries(Models.TabletopCharacterEffectDurationUnit)
    .filter(([key]) => isNaN(Number(key)))
    .map(([key, value]): Models.KeyValue => ({
      name: key,
      id: value as Models.TabletopCharacterEffectDurationUnit
    }));

  /*
  categoryOptions: Models.KeyValue[] = [
    { id: Models.TabletopCharacterCategory.Mental, name: "Mental" },
    { id: Models.TabletopCharacterCategory.Physical, name: "Physical" },
    { id: Models.TabletopCharacterCategory.Social, name: "Social" },
  ];
  */

  powerSourceOptions = Object.entries(Models.TabletopCharacterPowerSource)
    .filter(([key]) => isNaN(Number(key)))
    .map(([key, value]): Models.KeyValue => ({
      name: key,
      id: value as Models.TabletopCharacterPowerSource
  }));

  isNew: boolean;

  view: Models.TabletopCharacterView;
  attributePoolMax: number = 95;
  attributePoolTotal: number;
  standardPoolTotal: number;

  existingFactionIds: number[];
  existingTemplateIds: number[]; 

  pureChaosTemplateIds: number[] = [
    Models.TabletopCharacterTemplate.AmberPure,
    Models.TabletopCharacterTemplate.AmethystPure,
    Models.TabletopCharacterTemplate.AndarraPure,
    Models.TabletopCharacterTemplate.DiamondPure,
    Models.TabletopCharacterTemplate.EmeraldPure,
    Models.TabletopCharacterTemplate.RubyPure,
  ];

  liminalChaosTemplateIds: number[] = [
    Models.TabletopCharacterTemplate.Amber,
    Models.TabletopCharacterTemplate.Amethyst,
    Models.TabletopCharacterTemplate.Andarra,
    Models.TabletopCharacterTemplate.Diamond,
    Models.TabletopCharacterTemplate.Emerald,
    Models.TabletopCharacterTemplate.Ruby,
    Models.TabletopCharacterTemplate.Sapphire
  ];

  traitCategoryIds = {
    positivePhysical: 1,
    negativePhysical: 2,
    positiveMental: 3,
    negativeMental: 4,
    positiveSocial: 5,
    negativeSocial: 6
  };

  physicalSkills: Models.TabletopCharacterSkill[];
  mentalSkills: Models.TabletopCharacterSkill[];
  socialSkills: Models.TabletopCharacterSkill[];

  physicalPowers: Models.TabletopPower[];
  mentalPowers: Models.TabletopPower[];
  socialPowers: Models.TabletopPower[];

  specialSourceIds: number[];

  images: Models.KeyValue[];

  activeImage: Models.KeyValue;
  primaryImageId: number;

  imageProcessing: boolean = false;

  constructor(private route: ActivatedRoute, private generalSvc: GeneralService, private fb: UntypedFormBuilder,
    private authService: AuthService) {
    this.userSession$ = authService.currentUserValue;
  }

  ngOnInit(): void {
    this.route.paramMap.pipe(
      switchMap((params: ParamMap) => of({
        characterId: isNaN(parseInt(params.get('characterId') ?? '')) ? null : parseInt(params.get('characterId') ?? '')
      }))
    ).subscribe({
      next: info => {
        this.generalSvc.getTabletopCharacter(info.characterId).subscribe({
          next: result => {
            this.activeUserId = Number(this.userSession$.userId);
            this.detail = result.detail!;
            this.model = this.fb.group({
              id: [this.detail.id],
              name: [this.detail.name, [Validators.required, Validators.maxLength(255)]],
              playerId: [this.detail.playerId ?? this.activeUserId ?? null],
              species: [this.detail.species, [Validators.required, Validators.maxLength(255)]],
              isMale: [this.detail.isMale],
              age: [this.detail.age],
              level: [this.detail.level],
              strength: [this.detail.strength, [Validators.required]],
              dexterity: [this.detail.dexterity, [Validators.required]],
              vitality: [this.detail.vitality, [Validators.required]],
              logic: [this.detail.logic, [Validators.required]],
              wit: [this.detail.wit, [Validators.required]],
              willpower: [this.detail.willpower, [Validators.required]],
              charisma: [this.detail.charisma, [Validators.required]],
              empathy: [this.detail.empathy, [Validators.required]],
              resolution: [this.detail.resolution, [Validators.required]],
              physicalPool: [this.detail.physicalPool, [Validators.required]],
              mentalPool: [this.detail.mentalPool, [Validators.required]],
              socialPool: [this.detail.socialPool, [Validators.required]],
              physicalPoolMax: [this.detail.physicalPoolMax, [Validators.required]],
              mentalPoolMax: [this.detail.mentalPoolMax, [Validators.required]],
              socialPoolMax: [this.detail.socialPoolMax, [Validators.required]],
              templateIds: new FormControl<number[]>(this.detail.templateIds, { nonNullable: true }),
              archetypes: this.fb.array([
              //  this.fb.control('', Validators.required)
              ]),
              positivePhysicalTraits: this.fb.array([
              //  this.fb.control('', Validators.required)
              ]),
              negativePhysicalTraits: this.fb.array([
              //  this.fb.control('', Validators.required)
              ]),
              positiveMentalTraits: this.fb.array([
              //  this.fb.control('', Validators.required)
              ]),
              negativeMentalTraits: this.fb.array([
              //  this.fb.control('', Validators.required)
              ]),
              positiveSocialTraits: this.fb.array([
              //  this.fb.control('', Validators.required)
              ]),
              negativeSocialTraits: this.fb.array([
               // this.fb.control('', Validators.required)
              ]),
              powerIds: [this.detail.powerIds],
              skillIds: [this.detail.skillIds],
              factionIds: new FormControl<number[]>(this.detail.factionIds, { nonNullable: true }),
              inspiration: [this.detail.inspiration],
              items: this.fb.array(this.detail.items),
              specialPools: this.fb.array(
                (this.detail.specialPools || []).map(pool => this.createSpecialPoolGroup(pool))
              ),
              physicalSkills: this.fb.array(this.detail.physicalSkills),
              mentalSkills: this.fb.array(this.detail.mentalSkills),
              socialSkills: this.fb.array(this.detail.socialSkills),
              physicalStressLethal: [this.detail.physicalStressLethal],
              physicalStressNonlethal: [this.detail.physicalStressNonlethal],
              mentalStressLethal: [this.detail.mentalStressLethal],
              mentalStressNonlethal: [this.detail.mentalStressNonlethal],
              socialStressLethal: [this.detail.socialStressLethal],
              socialStressNonlethal: [this.detail.socialStressNonlethal],
              physicalEffects: this.fb.array(this.detail.physicalEffects),
              mentalEffects: this.fb.array(this.detail.mentalEffects),
              socialEffects: this.fb.array(this.detail.socialEffects),
              physicalPointsPerLevel: [this.detail.physicalPointsPerLevel],
              mentalPointsPerLevel: [this.detail.mentalPointsPerLevel],
              socialPointsPerLevel: [this.detail.socialPointsPerLevel],
              notes: [this.detail.notes],
              currentUserId: [this.activeUserId, [Validators.required]]
            });

            this.existingFactionIds = this.model.controls['factionIds'].value as number[];
            this.existingTemplateIds = this.model.controls['templateIds'].value as number[];

            if (this.detail.archetypes.length > 0) {
              this.farchetypes.clear();

              this.detail.archetypes.forEach(o => {
                this.farchetypes.push(
                  new FormControl<string | null>(o, Validators.required)
                );
              });
            }
            if (this.detail.positivePhysicalTraits.length > 0) {
              this.fpositivePhysicalTraits.clear();
              this.detail.positivePhysicalTraits.forEach(o => {
                this.fpositivePhysicalTraits.push(
                  new FormControl<string | null>(o, Validators.required)
                );
              });

            }
            if (this.detail.positiveMentalTraits.length > 0) {
              this.fpositiveMentalTraits.clear();
              this.detail.positiveMentalTraits.forEach(o => {
                this.fpositiveMentalTraits.push(
                  new FormControl<string | null>(o, Validators.required)
                );
              });
            }
            if (this.detail.positiveSocialTraits.length > 0) {
              this.fpositiveSocialTraits.clear();
              this.detail.positiveSocialTraits.forEach(o => {
                this.fpositiveSocialTraits.push(
                  new FormControl<string | null>(o, Validators.required)
                );
              });
            }
            if (this.detail.negativePhysicalTraits.length > 0) {
              this.fnegativePhysicalTraits.clear();
              this.detail.negativePhysicalTraits.forEach(o => {
                this.fnegativePhysicalTraits.push(
                  new FormControl<string | null>(o, Validators.required)
                );
              });
            }
            if (this.detail.negativeMentalTraits.length > 0) {
              this.fnegativeMentalTraits.clear();
              this.detail.negativeMentalTraits.forEach(o => {
                this.fnegativeMentalTraits.push(
                  new FormControl<string | null>(o, Validators.required)
                );
              });
            }
            if (this.detail.negativeSocialTraits.length > 0) {
              this.fnegativeSocialTraits.clear();
              this.detail.negativeSocialTraits.forEach(o => {
                this.fnegativeSocialTraits.push(
                  new FormControl<string | null>(o, Validators.required)
                );
              });

            }
       
            this.users = result.users;
            this.speciesCategories = result.species;            
            this.activeTab = 1;
            this.confirming = false;
            this.calculateAttributesPerLevel();
            this.factions = result.factions;
            this.templates = result.templates;
            this.skills = result.skills;
            this.powers = result.powers;
            this.isNew = this.detail.id === null;
            this.bonusAttribute = this.detail.bonusCategoryId;


            const physicalEffectsArray = this.f.physicalEffects as UntypedFormArray;
            physicalEffectsArray.clear();
            this.detail.physicalEffects.forEach(v => this.addEffect(physicalEffectsArray, v, false));

            const mentalEffectsArray = this.f.mentalEffects as UntypedFormArray;
            mentalEffectsArray.clear();
            this.detail.mentalEffects.forEach(v => this.addEffect(mentalEffectsArray, v, false));

            const socialEffectsArray = this.f.socialEffects as UntypedFormArray;
            socialEffectsArray.clear();
            this.detail.socialEffects.forEach(v => this.addEffect(socialEffectsArray, v, false));

            const itemsArray = this.f.items as UntypedFormArray;
            itemsArray.clear();
            this.detail.items.forEach(v => this.addItem(itemsArray, v, false));


            this.physicalSkills = this.skills.filter(o => o.categoryId === Models.TabletopCharacterCategory.Physical);
            this.mentalSkills = this.skills.filter(o => o.categoryId === Models.TabletopCharacterCategory.Mental);
            this.socialSkills = this.skills.filter(o => o.categoryId === Models.TabletopCharacterCategory.Social);

            this.physicalPowers = this.powers.filter(o => o.tabletopCharacterCategoryId === Models.TabletopCharacterCategory.Physical);
            this.mentalPowers = this.powers.filter(o => o.tabletopCharacterCategoryId === Models.TabletopCharacterCategory.Mental);
            this.socialPowers = this.powers.filter(o => o.tabletopCharacterCategoryId === Models.TabletopCharacterCategory.Social);

            this.specialSourceIds = this.detail.specialPools.map(o => o.typeId);

            this.images = result.images;

            if (result.images.length > 0) {
              this.activeImage = result.images[0];
              this.primaryImageId = this.activeImage.id;
            }

            this.loaded = true;
            this.cdr.detectChanges();

            if (this.requiresExtraNegativeTraits == true) {
              this.activeTab = this.tabs.traits;
            }
          },
          error: error => {
            this.confirming = false;
            this.responseMsg = "An error occurred while attempting to load the tabletop character";
            this.cdr.detectChanges();
            console.error(error);
          }
        });
      },
      error: error => {
        console.error(error);
      }
    });
  }

  get f() { return this.model.controls; }
  get fspecialPools() { return (this.f.specialPools as FormArray).controls as FormGroup[]; }
  get ftemplates(): FormArray<FormControl<string | null>> {
    return this.model.get('templates') as FormArray<FormControl<string | null>>;
  }
  get farchetypes(): FormArray<FormControl<string | null>> {
    return this.model.get('archetypes') as FormArray<FormControl<string | null>>;
  }
  get fphysicalEffects() { return (this.f.physicalEffects as UntypedFormArray).controls; }
  get fmentalEffects() { return (this.f.mentalEffects as UntypedFormArray).controls; }
  get fsocialEffects() { return (this.f.socialEffects as UntypedFormArray).controls; }
  get fitems() { return (this.f.items as UntypedFormArray).controls; }

  createEffect(categoryId: number) {

    const newItem: Models.TabletopCharacterEffect = {
      name: null,
      description: null,
      duration: 0,
      durationUnitId: Models.TabletopCharacterEffectDurationUnit.Round
    };

    if (categoryId === this.categoryOptions.Physical) {
      const ctrlArray = this.f.physicalEffects as UntypedFormArray;
      this.addEffect(ctrlArray, newItem, true);
    } else if (categoryId === this.categoryOptions.Mental) {
      const ctrlArray = this.f.mentalEffects as UntypedFormArray;
      this.addEffect(ctrlArray, newItem, true);
    } else if (categoryId === this.categoryOptions.Social) {
      const ctrlArray = this.f.socialEffects as UntypedFormArray;
      this.addEffect(ctrlArray, newItem, true);
    }
  }

  createItem() {
    const newItem: Models.TabletopCharacterItem = {
      name: null,
      notes: null,
      quantity: 1
    };
    const ctrlArray = this.f.items as UntypedFormArray;
    this.addItem(ctrlArray, newItem, true);
  }

  get requiresExtraNegativeTraits(): boolean
  {
    if (this.detail.id === null) {
      return false;
    }

    const negativeSum = this.model.get('negativePhysicalTraits')!.value.length + this.model.get('negativeMentalTraits')!.value.length +
      this.model.get('negativeSocialTraits')!.value.length;

    return negativeSum + 87 < this.attributePoolTotal;
  }

  get fpositivePhysicalTraits(): FormArray<FormControl<string | null>> {
    return this.model.get('positivePhysicalTraits') as FormArray<FormControl<string | null>>;
  }
  get fnegativePhysicalTraits(): FormArray<FormControl<string | null>> {
    return this.model.get('negativePhysicalTraits') as FormArray<FormControl<string | null>>;
  }
  get fpositiveMentalTraits(): FormArray<FormControl<string | null>> {
    return this.model.get('positiveMentalTraits') as FormArray<FormControl<string | null>>;
  }
  get fnegativeMentalTraits(): FormArray<FormControl<string | null>> {
    return this.model.get('negativeMentalTraits') as FormArray<FormControl<string | null>>;
  }
  get fpositiveSocialTraits(): FormArray<FormControl<string | null>> {
    return this.model.get('positiveSocialTraits') as FormArray<FormControl<string | null>>;
  }
  get fnegativeSocialTraits(): FormArray<FormControl<string | null>> {
    return this.model.get('negativeSocialTraits') as FormArray<FormControl<string | null>>;
  }

  private addEffect(ctrlArray: UntypedFormArray, item: Models.TabletopCharacterEffect, markAsDirty: boolean) {
    ctrlArray.push(this.fb.group({
      name: [item?.name, [Validators.required]],
      description: item?.description,
      duration: item?.duration,
      durationUnitId: item?.durationUnitId
    }));

    if (markAsDirty)
      ctrlArray.markAsDirty();
  }

  private addItem(ctrlArray: UntypedFormArray, item: Models.TabletopCharacterItem, markAsDirty: boolean) {
    ctrlArray.push(this.fb.group({
      name: [item?.name, [Validators.required]],
      notes: item?.notes,
      quantity: item?.quantity
    }));

    if (markAsDirty)
      ctrlArray.markAsDirty();
  }

  createSpecialPoolGroup(pool: any): FormGroup {
    return this.fb.group({
      name: [pool.name],
      typeId: [pool.typeId],
      currentValue: [pool.currentValue],
      maxValue: [pool.maxValue]
    });
  }

  addTrait(categoryId: number, initialValue = ''): void {

    if (categoryId === this.traitCategoryIds.positivePhysical) {
      this.fpositivePhysicalTraits.push(this.fb.control(initialValue, Validators.required));
    }
    else if (categoryId === this.traitCategoryIds.negativePhysical) {
      this.fnegativePhysicalTraits.push(this.fb.control(initialValue, Validators.required));
    }
    else if (categoryId === this.traitCategoryIds.positiveMental) {
      this.fpositiveMentalTraits.push(this.fb.control(initialValue, Validators.required));
    }
    else if (categoryId === this.traitCategoryIds.negativeMental) {
      this.fnegativeMentalTraits.push(this.fb.control(initialValue, Validators.required));
    }
    else if (categoryId === this.traitCategoryIds.positiveSocial) {
      this.fpositiveSocialTraits.push(this.fb.control(initialValue, Validators.required));
    }
    else if (categoryId === this.traitCategoryIds.negativeSocial) {
      this.fnegativeSocialTraits.push(this.fb.control(initialValue, Validators.required));
    }
  }

  removeTrait(categoryId: number, index: number): void {

    if (categoryId === this.traitCategoryIds.positivePhysical) {
      this.fpositivePhysicalTraits.removeAt(index);
    }
    else if (categoryId === this.traitCategoryIds.negativePhysical) {
      this.fnegativePhysicalTraits.removeAt(index);
    }
    else if (categoryId === this.traitCategoryIds.positiveMental) {
      this.fpositiveMentalTraits.removeAt(index);
    }
    else if (categoryId === this.traitCategoryIds.negativeMental) {
      this.fnegativeMentalTraits.removeAt(index);
    }
    else if (categoryId === this.traitCategoryIds.positiveSocial) {
      this.fpositiveSocialTraits.removeAt(index);
    }
    else if (categoryId === this.traitCategoryIds.negativeSocial) {
      this.fnegativeSocialTraits.removeAt(index);
    }
  }

  addArchetype(initialValue = ''): void {
    this.farchetypes.push(this.fb.control(initialValue, Validators.required));
  }

  removeArchetype(index: number): void {
    this.farchetypes.removeAt(index);
  }

  selectSpeciesCategory(event: any) {
    this.selectedSpecies = null;  }

  onSpeciesChange(): void {
    if (!this.selectedSpecies) return;

    // Populate the form-bound input
    this.model.patchValue({
      species: this.selectedSpecies
    });
  }

  submitForm() {
    this.formRef.ngSubmit.emit();
  }

  ///

  onTemplateChange(event: Event, id?: number | null): void {
    const isChecked = (event.target as HTMLInputElement).checked;
    const currentIds = this.model.controls['templateIds'].value as number[];

    if (isChecked) {
      // Add the numeric ID if it isn't already present
      if (!currentIds.includes(id ?? 0)) {
        this.model.controls['templateIds'].setValue([...currentIds, id]);
      }
    } else {
      // Remove the numeric ID when unchecked
      this.model.controls['templateIds'].setValue(
        currentIds.filter(existingId => existingId !== id)
      );
    }

    // Mark control as touched/dirty for validation tracking
    this.model.controls['templateIds'].markAsDirty();
    this.model.controls['templateIds'].markAsTouched();
  }

  // Helper to pre-check boxes if editing an existing record
  isTemplateSelected(id?: number | null): boolean {
    return this.existingTemplateIds.includes(id ?? -1);
  }

  isTemplateDisabled(id?: number | null): boolean {

    const selectedTemplateIds = this.model.get('templateIds')!.value as number[];

    if (selectedTemplateIds.includes(id ?? -1)) {
      return false; // If already checked, allow for removal
    }

    const isPure = this.pureChaosTemplateIds.includes(id ?? 0);
    const isLiminal = this.liminalChaosTemplateIds.includes(id ?? 0);

    if (!isPure && !isLiminal) {
      return false; // Allow all non-Chaos templates
    }

    const hasPureChaos = this.pureChaosTemplateIds.some(o => selectedTemplateIds.includes(o));
    const liminalChaosCount = selectedTemplateIds.filter(o => this.liminalChaosTemplateIds.includes(o)).length;

    if (hasPureChaos && (isPure || isLiminal)) {
      return true; // If a pure template is already checked, do not allow any other Chaos templates
    }

    if (liminalChaosCount > 0 && isPure) {
      return true; // If a liminal template is already checked, do not allow any Pure templates
    }

    if (liminalChaosCount >= 2 && isLiminal) {
      return true; // If multiple liminal templates are already checked, do not allow any other CHaos templates
    }

    return false;
  }

  onFactionChange(event: Event, id?: number | null): void {
    const isChecked = (event.target as HTMLInputElement).checked;
    const currentIds = this.model.controls['factionIds'].value as number[];

    if (isChecked) {
      // Add the numeric ID if it isn't already present
      if (!currentIds.includes(id ?? 0)) {
        this.model.controls['factionIds'].setValue([...currentIds, id]);
      }
    } else {
      // Remove the numeric ID when unchecked
      this.model.controls['factionIds'].setValue(
        currentIds.filter(existingId => existingId !== id)
      );
    }

    // Mark control as touched/dirty for validation tracking
    this.model.controls['factionIds'].markAsDirty();
    this.model.controls['factionIds'].markAsTouched();
  }
  
  // Helper to pre-check boxes if editing an existing record
  isFactionSelected(id?: number | null): boolean {
  //  const currentIds = this.model.controls['factionIds'].value as number[];

    //    return currentIds.includes(id ?? -1);
    return this.existingFactionIds.includes(id ?? -1);
  }
  
  onSubmit(fromLevelUp: boolean = false) {
    this.model.markAllAsTouched();

    const detail: Models.TabletopCharacterDetail = fromLevelUp ? this.detail : this.model.value;

    detail.physicalPointsPerLevel = this.physicalPointsPerLevel;
    detail.mentalPointsPerLevel = this.mentalPointsPerLevel;
    detail.socialPointsPerLevel = this.socialPointsPerLevel;
    detail.bonusCategoryId = this.bonusAttribute;

    this.confirming = true;
    this.generalSvc.saveTabletopCharacter(detail).subscribe({
      next: result => {

        this.errorMessage = result.errorMessage;
        this.confirming = false;

        if (!result.errorMessage) {
          if (this.detail.id === null) {
            this.router.navigateByUrl('/crew-lounge/tabletop-characters/' + result?.detail?.id);
          } else if (result.detail) {
            this.detail = result.detail;

            if (fromLevelUp) {
              this.f.level.setValue(this.detail.level);
              this.f.specialPools = this.fb.array(this.detail.specialPools);                          
              this.f.physicalSkills = this.fb.array(this.detail.physicalSkills);
              this.f.mentalSkills = this.fb.array(this.detail.mentalSkills);
              this.f.socialSkills = this.fb.array(this.detail.socialSkills);
              this.f.physicalPool.setValue(this.detail.physicalPoolMax);
              this.f.mentalPool.setValue(this.detail.mentalPoolMax);
              this.f.socialPool.setValue(this.detail.socialPoolMax);

              this.specialSourceIds = this.detail.specialPools.map(o => o.typeId);
              const specialPoolArr = this.f.specialPools as UntypedFormArray;

              for (let i = 0; i < this.detail.specialPools.length; i++) {
                specialPoolArr.controls[i].setValue(this.detail.specialPools[i].maxValue);
              }
            }

            this.model.markAsPristine();
          }
        }
      },
      error: error => {
        this.errorMessage = error;
        this.confirming = false;
      }
    });
  }

  setActiveTab(index: number) {
    this.activeTab = index;
  }

  setBonusAttribute(id: number) {
    this.bonusAttribute = id;
    this.calculateAttributesPerLevel();
  }

  calculateAttributesPerLevel() {
    this.onPhysicalAttributeChanged(false);
    this.onMentalAttributeChanged(false);
    this.onSocialAttributeChanged(false);
  }

  onPhysicalAttributeChanged(calculateTotal: boolean = true) {
    let pts = Math.floor((this.model.value.strength + this.model.value.dexterity + this.model.value.vitality) / 9);

    if (this.bonusAttribute === this.bonusAttributes.physical) {
      pts++; 
    }
    this.physicalPointsPerLevel = pts;
    this.attributePoolTotal = this.model.value.strength + this.model.value.dexterity + this.model.value.vitality +
      this.model.value.logic + this.model.value.wit + this.model.value.willpower +
      this.model.value.charisma + this.model.value.empathy + this.model.value.resolution;
  }

  onMentalAttributeChanged(calculateTotal: boolean = true) {
    let pts = Math.floor((this.model.value.logic + this.model.value.wit + this.model.value.willpower) / 9);

    if (this.bonusAttribute === this.bonusAttributes.mental) {
      pts++;
    }
    this.mentalPointsPerLevel = pts;
    this.attributePoolTotal = this.model.value.strength + this.model.value.dexterity + this.model.value.vitality +
      this.model.value.logic + this.model.value.wit + this.model.value.willpower +
      this.model.value.charisma + this.model.value.empathy + this.model.value.resolution;
  }

  onSocialAttributeChanged(calculateTotal: boolean = true) {
    let pts = Math.floor((this.model.value.charisma + this.model.value.empathy + this.model.value.resolution) / 9);

    if (this.bonusAttribute === this.bonusAttributes.social) {
      pts++;
    }
    this.socialPointsPerLevel = pts;
    this.attributePoolTotal = this.model.value.strength + this.model.value.dexterity + this.model.value.vitality +
      this.model.value.logic + this.model.value.wit + this.model.value.willpower +
      this.model.value.charisma + this.model.value.empathy + this.model.value.resolution;
  }

  get isAttributePoolMaxed(): boolean {
    return this.attributePoolTotal >= this.attributePoolMax;
  }

  get availableTradeoffPoints(): number {

    if ((this.attributePoolMax - this.attributePoolTotal) < 5) {
      return this.attributePoolMax - this.attributePoolTotal;
    }

    return 5;
  }

  get standardPoolMax(): number {
    return this.f.level.value * 3;
  }

  get isStandardPoolMaxed(): boolean {
    return this.standardPoolTotal >= this.standardPoolMax;
  }

  openLevelUpModal() {

    const detailClone = structuredClone(this.detail);

    this.levelUpModal.open(detailClone);
  }

  onLevelUp(detail: Models.TabletopCharacterDetail) {
    detail.currentUserId = this.activeUserId;
    this.detail = detail;
    this.onSubmit(true);
  }

  removeItem(removedIndex: number) {
    const detail: Models.TabletopCharacterDetail = this.model.value;

    const ctrlArray = this.f.items as UntypedFormArray;
    ctrlArray.clear();
    let index = 0;
    detail.items.forEach(v => {
      if (index !== removedIndex) {
        this.addItem(ctrlArray, v, false)
      }
      index++;
    });
    this.model.markAsDirty();
  }

  removeEffect(categoryId: number, removedIndex: number) {
    const detail: Models.TabletopCharacterDetail = this.model.value;

    if (categoryId === Models.TabletopCharacterCategory.Physical) {
      const ctrlArray = this.f.physicalEffects as UntypedFormArray;
      ctrlArray.clear();
      let index = 0;
      detail.physicalEffects.forEach(v => {
        if (index !== removedIndex) {
          this.addEffect(ctrlArray, v, false)
        }
        index++;
      });
    } else if (categoryId === Models.TabletopCharacterCategory.Mental) {
      const ctrlArray = this.f.mentalEffects as UntypedFormArray;
      ctrlArray.clear();
      let index = 0;
      detail.mentalEffects.forEach(v => {
        if (index !== removedIndex) {
          this.addEffect(ctrlArray, v, false)
        }
        index++;
      });
    } else if (categoryId === Models.TabletopCharacterCategory.Social) {
      const ctrlArray = this.f.socialEffects as UntypedFormArray;
      ctrlArray.clear();
      let index = 0;
      detail.socialEffects.forEach(v => {
        if (index !== removedIndex) {
          this.addEffect(ctrlArray, v, false)
        }
        index++;
      });
    }
    this.model.markAsDirty();
  }

  onFileSelected(event: any, isPrimary: boolean) {
    const file: File = event.target.files[0];
    this.imageError = null;
    if (file && this.detail.id) {
      this.imageProcessing = true;
      this.generalSvc.uploadTabletopCharacterImage(this.detail.id, isPrimary, file).subscribe({
        next: (response) => {
          if (response.successful && response.image !== null) {
            this.images.push(response.image);
            this.activeImage = response.image;
            if (isPrimary) {
              this.primaryImageId = response.image.id;
            }
          }
          this.imageError = response.responseMessage;
          this.imageProcessing = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.imageError = "Upload failed. Please ensure you selected a valid image."
          console.error(err);
          this.imageProcessing = false;
          this.cdr.detectChanges();
        }
      });
    }
  }

  nextImage() {
    if (this.images.length > 1 && this.activeImage !== null && this.imageProcessing == false) {
      const currentIndex = this.images.findIndex(o => o.id === this.activeImage.id);

      if (this.images.length - 1 > currentIndex) {
        this.activeImage = this.images[currentIndex + 1];
      }
      else {
        this.activeImage = this.images[0];
      }
    }
  }

  previousImage() {
    if (this.images.length > 1 && this.activeImage !== null && this.imageProcessing == false) {
      const currentIndex = this.images.findIndex(o => o.id === this.activeImage.id);

      if (currentIndex > 0) {
        this.activeImage = this.images[currentIndex - 1];
      }
      else {
        this.activeImage = this.images[this.images.length - 1];
      }
    }
  }

  deleteImage() {
    this.imageError = null;
    const deletingId = this.activeImage.id;
    this.nextImage();
    this.imageProcessing = true;
    this.generalSvc.deleteTabletopCharacterImage(deletingId).subscribe({
      next: (response) => {
        this.imageError = response.errorMessage;
        this.images = this.images.filter(o => o.id !== deletingId);
        this.imageProcessing = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.imageError = "An error occurred while deleting the image"
        this.imageProcessing = false;
        console.error(err);
        this.cdr.detectChanges();
      }
    });

  }

  setImagePrimary() {
    this.imageError = null;
    this.imageProcessing = true;
    this.generalSvc.setTabletopCharacterImagePrimary(this.activeImage.id).subscribe({
      next: (response) => {
        this.imageError = response.errorMessage;
        this.primaryImageId = this.activeImage.id;
        this.imageProcessing = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.imageError = "An error occurred while updating the image"
        this.imageProcessing = false;
        this.cdr.detectChanges();
        console.error(err);
      }
    });
  }

}
