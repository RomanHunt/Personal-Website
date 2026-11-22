import { Component, OnInit, inject, ChangeDetectorRef, ViewChild } from '@angular/core';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { GeneralService } from '../../../../core/services/general.service';
import * as Models from '../../../../shared/models/models';
import { AuthService, UserSession } from '../../../../core/services/auth.service';
import {
  UntypedFormBuilder, UntypedFormGroup, UntypedFormArray, Validators, FormGroupDirective,
  UntypedFormControl, AbstractControl, FormArray, FormControl
} from '@angular/forms';
import { switchMap } from 'rxjs/operators';
import { Observable, of } from 'rxjs';

@Component({
  selector: 'app-tabletop-character',
  templateUrl: './tabletop-character.page.html',
  styles: [],
  standalone: false
})
export class TabletopCharacterPage implements OnInit {
  @ViewChild('formRef') formRef: FormGroupDirective;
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
  powers: Models.TabletopPower[] = [];

  tabs = {
    overview: 1,
    pools: 2,
    traits: 3,
    skills: 4,
    powers: 5
  };

  bonusAttributes = { physical: 1, mental: 2, social: 3 }; 

  bonusAttribute: number = 1;

  physicalPointsPerLevel: number;
  mentalPointsPerLevel: number;
  socialPointsPerLevel: number;

  activeTab: number;
  speciesCategories: Models.TabletopCharacterSpeciesCategory[];

  selectedCategory: Models.TabletopCharacterSpeciesCategory | null = null;
  selectedSpecies: string | null = null;

  categoryOptions: Models.KeyValue[] = [
    { id: Models.TabletopCharacterCategory.Mental, name: "Mental" },
    { id: Models.TabletopCharacterCategory.Physical, name: "Physical" },
    { id: Models.TabletopCharacterCategory.Social, name: "Social" },
  ];

  powerSourceOptions: Models.KeyValue[] =[
      { id: Models.TabletopCharacterPowerSource.Amber, name: "Amber" },
      { id: Models.TabletopCharacterPowerSource.Amethyst, name: "Amethyst" },
      { id: Models.TabletopCharacterPowerSource.Andarra, name: "Andarra" },
      { id: Models.TabletopCharacterPowerSource.Arcane, name: "Arcane" },
      { id: Models.TabletopCharacterPowerSource.Diamond, name: "Diamond" },
      { id: Models.TabletopCharacterPowerSource.Emerald, name: "Emerald" },
      { id: Models.TabletopCharacterPowerSource.Mundane, name: "Mundane" },
      { id: Models.TabletopCharacterPowerSource.Other, name: "Other" },
      { id: Models.TabletopCharacterPowerSource.Ruby, name: "Ruby" },
      { id: Models.TabletopCharacterPowerSource.Sapphire, name: "Sapphire" },
      { id: Models.TabletopCharacterPowerSource.Spirit, name: "Spirit" },
      { id: Models.TabletopCharacterPowerSource.Thelemics, name: "Thelemics" },
    ];

  isNew: boolean;

  view: Models.TabletopCharacterView;
  attributePoolMax: number = 95;
  attributePoolTotal: number;
  standardPoolTotal: number;

  existingFactionIds: number[];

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
              templates: this.fb.array([
                this.fb.control('', Validators.required)
              ]),
              archetypes: this.fb.array([
                this.fb.control('', Validators.required)
              ]),
              positivePhysicalTraits: [this.detail.positivePhysicalTraits],
              negativePhysicalTraits: [this.detail.negativePhysicalTraits],
              positiveMentalTraits: [this.detail.positiveMentalTraits],
              negativeMentalTraits: [this.detail.negativeMentalTraits],
              positiveSocialTraits: [this.detail.positiveSocialTraits],
              negativeSocialTraits: [this.detail.negativeSocialTraits],
              powerIds: [this.detail.powerIds],
              factionIds: new FormControl<number[]>(this.detail.factionIds, { nonNullable: true }),
              inspiration: [this.detail.inspiration],
              items: this.fb.array(this.detail.items),
              specialPools: this.fb.array(this.detail.specialPools),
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

            this.model.patchValue({
              templates: this.detail.templates,
              archetypes: this.detail.archetypes
            });

            this.users = result.users;
            this.speciesCategories = result.species;            
            this.activeTab = 1;
            this.confirming = false;
            this.calculateAttributesPerLevel();
            this.factions = result.factions;
            this.isNew = this.detail.id === null;
            this.loaded = true;
            this.cdr.detectChanges();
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

  get ftemplates(): FormArray<FormControl<string | null>> {
    return this.model.get('templates') as FormArray<FormControl<string | null>>;
  }

  get farchetypes(): FormArray<FormControl<string | null>> {
    return this.model.get('archetypes') as FormArray<FormControl<string | null>>;
  }

  addTemplate(initialValue = ''): void {
    this.ftemplates.push(this.fb.control(initialValue, Validators.required));
  }

  removeTemplate(index: number): void {
    this.ftemplates.removeAt(index);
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
  
  onSubmit() {
    this.model.markAllAsTouched();

    const detail: Models.TabletopCharacterDetail = this.model.value;
    this.confirming = true;
    this.generalSvc.saveTabletopCharacter(detail).subscribe({
      next: result => {

        this.errorMessage = result.errorMessage;
        this.confirming = false;

        if (this.detail.id === null) {
          this.router.navigateByUrl('/crew-lounge/tabletop-characters/' + result.characterId);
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

  }
}
