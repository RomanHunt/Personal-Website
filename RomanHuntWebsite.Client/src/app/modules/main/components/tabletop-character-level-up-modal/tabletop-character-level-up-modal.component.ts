import { Component, ViewChild, Output, EventEmitter, ElementRef, ChangeDetectorRef, inject, signal, Input } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, Validators, UntypedFormControl, AbstractControl } from '@angular/forms';
import { GeneralService } from '../../../../core/services/general.service';
import * as Models from '../../../../shared/models/models';

@Component({
  selector: 'app-tabletop-character-level-up-modal',
  templateUrl: './tabletop-character-level-up-modal.component.html',
  styles: [],
  standalone: false
})
export class TabletopCharacterLevelUpModalComponent {
  private cdr = inject(ChangeDetectorRef); 
  detail: Models.TabletopCharacterDetail;

  tabs = {
    pools: 0,
    skills: 1,
    powers: 2
  };

  activeTab: number;

  availableMundanePoints: number;
  availableSpecialPoints: number;
  availableSkillPoints: number;
  availablePowerPoints: number;

  availablePhysicalSkills: number;
  availableMentalSkills: number;
  availableSocialSkills: number;

  availablePhysicalPowers: number;
  availableMentalPowers: number;
  availableSocialPowers: number;


  physicalPointsSpent: number;
  mentalPointsSpent: number;
  socialPointsSpent: number;
  specialPointsSpent: number[] = [];

  physicalSkillsSpent: number;
  mentalSkillsSpent: number;
  socialSkillsSpent: number;

  physicalPowersSpent: number;
  mentalPowersSpent: number;
  socialPowersSpent: number;


  mundaneCategories = {
    physical: Models.TabletopCharacterCategory.Physical,
    mental: Models.TabletopCharacterCategory.Mental,
    social: Models.TabletopCharacterCategory.Social
  }

  newSkillIds: number[];
  newPowerIds: number[];

  existingPhysicalSkills: number = 0;
  existingMentalSkills: number = 0;
  existingSocialSkills: number = 0;

  existingPhysicalPowers: number;
  existingMentalPowers: number;
  existingSocialPowers: number;

  loaded: boolean;

  @ViewChild('dialogElement') dialog!: ElementRef<HTMLDialogElement>;
  @Output() submitted = new EventEmitter<Models.TabletopCharacterDetail>();
  @Input() powers: Models.TabletopPower[];
  physicalPowers: Models.TabletopPower[];
  mentalPowers: Models.TabletopPower[];
  socialPowers: Models.TabletopPower[];


  @Input() skills: Models.TabletopCharacterSkill[];
  physicalSkills: Models.TabletopCharacterSkill[];
  mentalSkills: Models.TabletopCharacterSkill[];
  socialSkills: Models.TabletopCharacterSkill[];

  specialSourceIds: number[];

  powerSourceOptions = Object.entries(Models.TabletopCharacterPowerSource)
    .filter(([key]) => isNaN(Number(key)))
    .map(([key, value]): Models.KeyValue => ({
      name: key,
      id: value as Models.TabletopCharacterPowerSource
    }));

  constructor(private fb: UntypedFormBuilder, private generalSvc: GeneralService){}

  open(detail: Models.TabletopCharacterDetail) {
    this.loaded = false;
    this.detail = detail;

    this.detail.level++;    
    this.detail.templateIds.forEach(o => {

      if ((o === Models.TabletopCharacterTemplate.Amber || o === Models.TabletopCharacterTemplate.AmberPure) &&
        this.detail.specialPools.some(o => o.typeId === Models.TabletopCharacterPowerSource.Amber) === false) {
        const newPool: Models.TabletopCharacterSpecialPool =
        {
          maxValue: 0,
          currentValue: 0,
          name: "Amber",
          typeId: Models.TabletopCharacterPowerSource.Amber
        };
        this.detail.specialPools.push(newPool);
      }

      if ((o === Models.TabletopCharacterTemplate.Amethyst || o === Models.TabletopCharacterTemplate.AmethystPure) &&
        this.detail.specialPools.some(o => o.typeId === Models.TabletopCharacterPowerSource.Amethyst) === false) {
        const newPool: Models.TabletopCharacterSpecialPool =
        {
          maxValue: 0,
          currentValue: 0,
          name: "Amethyst",
          typeId: Models.TabletopCharacterPowerSource.Amethyst
        };
        this.detail.specialPools.push(newPool);
      }

      if ((o === Models.TabletopCharacterTemplate.Andarra || o === Models.TabletopCharacterTemplate.AndarraPure) &&
        this.detail.specialPools.some(o => o.typeId === Models.TabletopCharacterPowerSource.Andarra) === false) {
        const newPool: Models.TabletopCharacterSpecialPool =
        {
          maxValue: 0,
          currentValue: 0,
          name: "Andarra",
          typeId: Models.TabletopCharacterPowerSource.Andarra
        };
        this.detail.specialPools.push(newPool);
      }
      if ((o === Models.TabletopCharacterTemplate.Diamond || o === Models.TabletopCharacterTemplate.DiamondPure) &&
        this.detail.specialPools.some(o => o.typeId === Models.TabletopCharacterPowerSource.Diamond) === false) {
        const newPool: Models.TabletopCharacterSpecialPool =
        {
          maxValue: 0,
          currentValue: 0,
          name: "Diamond",
          typeId: Models.TabletopCharacterPowerSource.Diamond
        };
        this.detail.specialPools.push(newPool);
      }
      if ((o === Models.TabletopCharacterTemplate.Emerald || o === Models.TabletopCharacterTemplate.EmeraldPure) &&
        this.detail.specialPools.some(o => o.typeId === Models.TabletopCharacterPowerSource.Emerald) === false) {
        const newPool: Models.TabletopCharacterSpecialPool =
        {
          maxValue: 0,
          currentValue: 0,
          name: "Emerald",
          typeId: Models.TabletopCharacterPowerSource.Emerald
        };
        this.detail.specialPools.push(newPool);
      }
      if ((o === Models.TabletopCharacterTemplate.Ruby || o === Models.TabletopCharacterTemplate.RubyPure) &&
        this.detail.specialPools.some(o => o.typeId === Models.TabletopCharacterPowerSource.Ruby) === false) {
        const newPool: Models.TabletopCharacterSpecialPool =
        {
          maxValue: 0,
          currentValue: 0,
          name: "Ruby",
          typeId: Models.TabletopCharacterPowerSource.Ruby
        };
        this.detail.specialPools.push(newPool);
      }
      if (o === Models.TabletopCharacterTemplate.Sapphire &&
        this.detail.specialPools.some(o => o.typeId === Models.TabletopCharacterPowerSource.Sapphire) === false) {
        const newPool: Models.TabletopCharacterSpecialPool =
        {
          maxValue: 0,
          currentValue: 0,
          name: "Sapphire",
          typeId: Models.TabletopCharacterPowerSource.Sapphire
        };
        this.detail.specialPools.push(newPool);
      }
      if (o === Models.TabletopCharacterTemplate.Arcanist &&
        this.detail.specialPools.some(o => o.typeId === Models.TabletopCharacterPowerSource.Arcane) === false) {
        const newPool: Models.TabletopCharacterSpecialPool =
        {
          maxValue: 0,
          currentValue: 0,
          name: "Arcane",
          typeId: Models.TabletopCharacterPowerSource.Arcane
        };
        this.detail.specialPools.push(newPool);
      }
      if (o === Models.TabletopCharacterTemplate.Psychic &&
        this.detail.specialPools.some(o => o.typeId === Models.TabletopCharacterPowerSource.Spirit) === false) {
        const newPool: Models.TabletopCharacterSpecialPool =
        {
          maxValue: 0,
          currentValue: 0,
          name: "Spirit",
          typeId: Models.TabletopCharacterPowerSource.Spirit
        };
        this.detail.specialPools.push(newPool);
      }
      if (o === Models.TabletopCharacterTemplate.Vampire &&
        this.detail.specialPools.some(o => o.typeId === Models.TabletopCharacterPowerSource.Vampirism) === false) {
        const newPool: Models.TabletopCharacterSpecialPool =
        {
          maxValue: 0,
          currentValue: 0,
          name: "Vampirism",
          typeId: Models.TabletopCharacterPowerSource.Vampirism
        };
        this.detail.specialPools.push(newPool);
      }
      if (o === Models.TabletopCharacterTemplate.Thelemar &&
        this.detail.specialPools.some(o => o.typeId === Models.TabletopCharacterPowerSource.Thelemics) === false) {
        const newPool: Models.TabletopCharacterSpecialPool =
        {
          maxValue: 0,
          currentValue: 0,
          name: "Thelemics",
          typeId: Models.TabletopCharacterPowerSource.Thelemics
        };
        this.detail.specialPools.push(newPool);
      }
      if (o === Models.TabletopCharacterTemplate.Therianthrope &&
        this.detail.specialPools.some(o => o.typeId === Models.TabletopCharacterPowerSource.Therianthropy) === false) {
        const newPool: Models.TabletopCharacterSpecialPool =
        {
          maxValue: 0,
          currentValue: 0,
          name: "Therianthropy",
          typeId: Models.TabletopCharacterPowerSource.Therianthropy
        };
        this.detail.specialPools.push(newPool);
      }
    });

    this.detail.specialPools.sort((a, b) => a.name!.localeCompare(b.name!));

    if (this.detail.level === 1) {
      this.detail.physicalPoolMax = this.detail.physicalPointsPerLevel;
      this.detail.mentalPoolMax = this.detail.mentalPointsPerLevel;
      this.detail.socialPoolMax = this.detail.socialPointsPerLevel;
    } 

    this.availableMundanePoints = 3; /*(this.detail.level * 3) - (this.detail.physicalPoolMax - this.detail.physicalPointsPerLevel - (this.detail.level - 2)) -
      (this.detail.mentalPoolMax - this.detail.mentalPointsPerLevel) -
      (this.detail.socialPoolMax - this.detail.socialPointsPerLevel);*/

    if (this.detail.level > 1) {
      if (detail.bonusCategoryId === Models.TabletopCharacterCategory.Physical) {
        this.detail.physicalPoolMax++;
      } else if (detail.bonusCategoryId === Models.TabletopCharacterCategory.Mental) {
        this.detail.mentalPoolMax++;
      } else {
        this.detail.socialPoolMax++;
      }
    }

    let specialPoolSum:number = 0;

    this.detail.specialPools.forEach(o => { specialPoolSum += o.maxValue });

    this.availableSpecialPoints = (this.detail.level * 6) - specialPoolSum;

    this.physicalPointsSpent = 0;
    this.mentalPointsSpent = 0;
    this.socialPointsSpent = 0;
    this.specialPointsSpent = [];

    this.detail.specialPools.forEach(o => { this.specialPointsSpent.push(0) });

    this.existingPhysicalSkills = 0;
    this.existingMentalSkills = 0;
    this.existingSocialSkills = 0;

    this.detail.skillIds.forEach(o => {
      const match = this.skills.find(g => g.id === o)
      if (match) {
        if (match.categoryId === Models.TabletopCharacterCategory.Physical) { this.existingPhysicalSkills++; }
        else if (match.categoryId === Models.TabletopCharacterCategory.Mental) { this.existingMentalSkills++; }
        else if (match.categoryId === Models.TabletopCharacterCategory.Social) { this.existingSocialSkills++; }
        this.checkExistingChildSkills(match.childSkills);
      }
    });

    this.availablePhysicalSkills = (this.detail.physicalPointsPerLevel * this.detail.level) - this.existingPhysicalSkills;
    this.availableMentalSkills = (this.detail.mentalPointsPerLevel * this.detail.level) - this.existingMentalSkills;
    this.availableSocialSkills = (this.detail.socialPointsPerLevel * this.detail.level) - this.existingSocialSkills;

    this.existingPhysicalPowers = 0;
    this.existingMentalPowers = 0;
    this.existingSocialPowers = 0;

    this.detail.powerIds.forEach(o => {
      const match = this.powers.find(p => p.id === o);

      if (match) {
        if (match.tabletopCharacterCategoryId === Models.TabletopCharacterCategory.Physical) {
          this.existingPhysicalPowers++;
        } else if (match.tabletopCharacterCategoryId === Models.TabletopCharacterCategory.Mental) {
          this.existingMentalPowers++;
        } else if (match.tabletopCharacterCategoryId === Models.TabletopCharacterCategory.Social) {
          this.existingSocialPowers++;
        }
      }
    });

    this.availablePhysicalPowers = (this.detail.physicalPointsPerLevel * this.detail.level) - this.existingPhysicalPowers;
    this.availableMentalPowers = (this.detail.mentalPointsPerLevel * this.detail.level) - this.existingMentalPowers;
    this.availableSocialPowers = (this.detail.socialPointsPerLevel * this.detail.level) - this.existingSocialPowers;

    this.newPowerIds = [];
    this.newSkillIds = [];

    this.physicalSkills = this.skills.filter(o => o.categoryId === Models.TabletopCharacterCategory.Physical);
    this.mentalSkills = this.skills.filter(o => o.categoryId === Models.TabletopCharacterCategory.Mental);
    this.socialSkills = this.skills.filter(o => o.categoryId === Models.TabletopCharacterCategory.Social);

    this.physicalPowers = this.powers.filter(o => o.tabletopCharacterCategoryId === Models.TabletopCharacterCategory.Physical);
    this.mentalPowers = this.powers.filter(o => o.tabletopCharacterCategoryId === Models.TabletopCharacterCategory.Mental);
    this.socialPowers = this.powers.filter(o => o.tabletopCharacterCategoryId === Models.TabletopCharacterCategory.Social);

  
    this.activeTab = this.tabs.pools;
    this.specialSourceIds = this.detail.specialPools.map(o => o.typeId);
    this.loaded = true;
    this.cdr.detectChanges(); 
    this.dialog.nativeElement.showModal();
  }

  checkExistingChildSkills(skills: Models.TabletopCharacterSkill[]) {
    skills.forEach(o => {
      if (o.categoryId === Models.TabletopCharacterCategory.Physical && this.detail.skillIds.includes(o.id ?? 0)) { this.existingPhysicalSkills++; }
      else if (o.categoryId === Models.TabletopCharacterCategory.Mental && this.detail.skillIds.includes(o.id ?? 0)) { this.existingMentalSkills++; }
      else if (o.categoryId === Models.TabletopCharacterCategory.Social && this.detail.skillIds.includes(o.id ?? 0)) { this.existingSocialSkills++; }
      this.checkExistingChildSkills(o.childSkills);
    });
  }

  close() {
    this.dialog.nativeElement.close();
  }

  nextTab() {
    this.activeTab++;
  }

  previousTab() {
    this.activeTab--;

    if (this.activeTab === this.tabs.pools) {
      this.newPowerIds = [];
      this.availablePhysicalPowers = (this.detail.physicalPointsPerLevel * this.detail.level) - this.existingPhysicalPowers;
      this.availableMentalPowers = (this.detail.mentalPointsPerLevel * this.detail.level) - this.existingMentalPowers;
      this.availableSocialPowers = (this.detail.socialPointsPerLevel * this.detail.level) - this.existingSocialPowers;
    }
  }

  submit() {
    this.detail.physicalPoolMax += this.physicalPointsSpent;
    this.detail.mentalPoolMax += this.mentalPointsSpent;
    this.detail.mentalPoolMax += this.socialPointsSpent;

    for (let i = 0; i < this.detail.specialPools.length; i++) {
      this.detail.specialPools[i].maxValue += this.specialPointsSpent[i];
    }

    this.detail.skillIds.push(...this.newSkillIds);
    this.detail.powerIds.push(...this.newPowerIds);
    this.submitted.emit(this.detail);
    this.close();
    this.loaded = false;
  }

  changeSpecial(index: number, adding: boolean) {
    if (adding) {
      this.specialPointsSpent[index]++;
      this.availableSpecialPoints--;
    } else {
      this.specialPointsSpent[index]--;
      this.availableSpecialPoints++;
    } 
  }

  changeMundane(categoryId: number, adding: boolean)
  {
    if (categoryId === this.mundaneCategories.physical) {
      if (adding) {
        this.physicalPointsSpent++;
        this.availableMundanePoints--;
      } else {
        this.physicalPointsSpent--;
        this.availableMundanePoints++;
      }
    } else if (categoryId === this.mundaneCategories.mental) {
      if (adding) {
        this.mentalPointsSpent++;
        this.availableMundanePoints--;
      } else {
        this.mentalPointsSpent--;
        this.availableMundanePoints++;
      }
    } else if (categoryId === this.mundaneCategories.social) {
      if (adding) {
        this.socialPointsSpent++;
        this.availableMundanePoints--;
      } else {
        this.socialPointsSpent--;
        this.availableMundanePoints++;
      }
    }
  }

  calculateTier(pips: number): number {
    if (pips < 9) {
      return 1;
    } else if (pips < 18) {
      return 2;
    } else if (pips < 30) {
      return 3;
    } else if (pips < 45) {
      return 4;
    } else if (pips < 60) {
      return 5;
    } else {
      return 6;
    }
  }

  isSkillSelected(id: number): boolean {
    return (this.detail.skillIds.includes(id) || this.newSkillIds.includes(id));
  }

  isPowerSelected(id: number): boolean {
    return (this.detail.powerIds.includes(id) || this.newPowerIds.includes(id));
  }

  isSkillDisabled(skill: Models.TabletopCharacterSkill, generalSkill: Models.TabletopCharacterSkill, specilizationId: number | null,
    expertiseId: number | null, methodId: number | null): boolean {

    if (this.detail.skillIds.includes(skill.id ?? 0)) {
      return true; // Disable existing skills 
    }

    const childIds = new Set(skill.childSkills.map(o => o.id ?? 0));   
    if (this.newSkillIds.some((o) => childIds.has(o))) {
      return true; // Disable if any children are newly selected
    }

    if (this.newSkillIds.includes(skill.id ?? 0) === false) {
      if (generalSkill.categoryId === Models.TabletopCharacterCategory.Physical && this.availablePhysicalSkills === 0) {
        return true; // Disable physical skills if no more points are available
      }
      if (generalSkill.categoryId === Models.TabletopCharacterCategory.Mental && this.availableMentalSkills === 0) {
        return true; // Disable mental skills if no more points are available
      }
      if (generalSkill.categoryId === Models.TabletopCharacterCategory.Social && this.availableSocialSkills === 0) {
        return true; // Disable social skills if no more points are available
      }
    }

    if (methodId !== null) { // Method
      if ((this.detail.skillIds.includes(expertiseId ?? 0) || this.newSkillIds.includes(expertiseId ?? 0)) === false) {
        return true; // Disable if method and the expertise is not selected
      }
    }
    else if (expertiseId !== null) { // Expertise
      if ((this.detail.skillIds.includes(specilizationId ?? 0) || this.newSkillIds.includes(specilizationId ?? 0)) === false) {
        return true; // Disable if expertise and the specialization is not selected
      }

    }
    else if (specilizationId !== null) { // Specialization
      if ((this.detail.skillIds.includes(generalSkill.id ?? 0) || this.newSkillIds.includes(generalSkill.id ?? 0)) === false) {
        return true; // Disable if specialization and the general skill is not selected
      }
    }

    return false;
  }

  isPowerDisabled(power: Models.TabletopPower): boolean {

    if (this.detail.powerIds.includes(power.id ?? 0)) { 
      return true; // Disable previously selected powers
    }

    this.specialSourceIds = this.detail.specialPools.map(o => o.typeId);

    if (this.specialSourceIds.includes(power.tabletopCharacterPowerSourceId) === false
      && power.tabletopCharacterPowerSourceId !== Models.TabletopCharacterPowerSource.Mundane) { 
      return true; // Disable powers from special sources the character does not have access to
    }

    if (power.tabletopCharacterPowerSourceId === Models.TabletopCharacterPowerSource.Mundane) {
      if (power.tabletopCharacterCategoryId === Models.TabletopCharacterCategory.Physical &&
        this.calculateTier(this.detail.physicalPoolMax + this.physicalPointsSpent) < power.tier) {
        return true; // Disable physical powers that are of too high a tier
      } else if (power.tabletopCharacterCategoryId === Models.TabletopCharacterCategory.Mental &&
        this.calculateTier(this.detail.mentalPoolMax + this.mentalPointsSpent) < power.tier) {
          return true; // Disable mental powers that are of too high a tier
      } else if (power.tabletopCharacterCategoryId === Models.TabletopCharacterCategory.Social &&
        this.calculateTier(this.detail.socialPoolMax + this.socialPointsSpent) < power.tier) {
        return true; // Disable social powers that are of too high a tier
      }
    } else {
      const match = this.detail.specialPools.find(o => o.typeId === power.tabletopCharacterPowerSourceId);
      const matchIndex = this.detail.specialPools.findIndex(o => o.typeId === power.tabletopCharacterPowerSourceId)

      if (match && this.calculateTier(match.maxValue + this.specialPointsSpent[matchIndex]) < power.tier) {
        return true; // Disable special powers that are of too high a tier
      }
    }

    if (this.newPowerIds.includes(power.id ?? 0) === false) {
      if (power.tabletopCharacterCategoryId === Models.TabletopCharacterCategory.Physical && this.availablePhysicalPowers === 0) {
        return true; // Disable physical powers if no more points are available
      }
      else if (power.tabletopCharacterCategoryId === Models.TabletopCharacterCategory.Mental && this.availableMentalPowers === 0) {
        return true; // Disable mental powers if no more points are available
      } else if (power.tabletopCharacterCategoryId === Models.TabletopCharacterCategory.Social && this.availableSocialPowers === 0) {
        return true; // Disable social powers if no more points are available
      }
    }

    return false;
  }

  onSkillChange(event: Event, match: Models.TabletopCharacterSkill): void {
    const isChecked = (event.target as HTMLInputElement).checked;
    const currentIds = this.newSkillIds;

    if (match) {
      if (isChecked) {
        // Add the numeric ID if it isn't already present
        if (!currentIds.includes(match.id ?? 0)) {
          this.newSkillIds.push(match.id ?? 0);

          if (match.categoryId === Models.TabletopCharacterCategory.Physical) { this.availablePhysicalSkills--; } else
            if (match.categoryId === Models.TabletopCharacterCategory.Mental) { this.availableMentalSkills--; } else
              if (match.categoryId === Models.TabletopCharacterCategory.Social) { this.availableSocialSkills--; }
        }
      } else {
        // Remove the numeric ID when unchecked
        this.newSkillIds = this.newSkillIds.filter(o => o !== match.id);

        if (match.categoryId === Models.TabletopCharacterCategory.Physical) { this.availablePhysicalSkills++; } else
          if (match.categoryId === Models.TabletopCharacterCategory.Mental) { this.availableMentalSkills++; } else
            if (match.categoryId === Models.TabletopCharacterCategory.Social) { this.availableSocialSkills++; }

      }
    }
  }

  onPowerChange(event: Event, match: Models.TabletopPower): void {
    const isChecked = (event.target as HTMLInputElement).checked;
    const currentIds = this.newPowerIds;

    if (match) {
      if (isChecked) {
        // Add the numeric ID if it isn't already present
        if (!currentIds.includes(match.id ?? 0)) {
          this.newPowerIds.push(match.id ?? 0);

          if (match.tabletopCharacterCategoryId === Models.TabletopCharacterCategory.Physical) { this.availablePhysicalPowers--; } else
            if (match.tabletopCharacterCategoryId === Models.TabletopCharacterCategory.Mental) { this.availableMentalPowers--; } else
              if (match.tabletopCharacterCategoryId === Models.TabletopCharacterCategory.Social) { this.availableSocialPowers--; }
        }
      } else {
        // Remove the numeric ID when unchecked
        this.newPowerIds = this.newPowerIds.filter(o => o !== match.id);

        if (match.tabletopCharacterCategoryId === Models.TabletopCharacterCategory.Physical) { this.availablePhysicalPowers++; } else
          if (match.tabletopCharacterCategoryId === Models.TabletopCharacterCategory.Mental) { this.availableMentalPowers++; } else
            if (match.tabletopCharacterCategoryId === Models.TabletopCharacterCategory.Social) { this.availableSocialPowers++; }
      }
    }
  }

}
