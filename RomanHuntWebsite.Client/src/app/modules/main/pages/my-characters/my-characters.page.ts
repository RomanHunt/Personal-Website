import { Component, OnInit, inject, ChangeDetectorRef, HostListener } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { UntypedFormBuilder, UntypedFormGroup, Validators, UntypedFormControl, AbstractControl } from '@angular/forms';
import * as Models from '../../../../shared/models/models';
import { GeneralService } from '../../../../core/services/general.service';
import { AuthService, UserSession } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-my-characters',
  templateUrl: './my-characters.page.html',
  styles: [],
  standalone: false
})
export class MyCharactersPage implements OnInit {
  loaded = false;
  model!: UntypedFormGroup;
  token: string | null = null;
  confirming = false;
  private cdr = inject(ChangeDetectorRef); 
  activeUserId: number;
  userSession$: UserSession;
  errorMsg: string | null = null;
  private router = inject(Router)
  characters: Models.KeyValue[] = [];
  sheet: Models.TabletopCharacterSheet;
  sheetLoaded = false;
  activeImage: string;

  tabs = {
    effects: 0,
    traits: 1,
    skills: 2,
    powers: 3,
    items: 4
  };

  activeTab: number = 0;

  physicalSkills: Models.TabletopCharacterSkill[];
  mentalSkills: Models.TabletopCharacterSkill[];
  socialSkills: Models.TabletopCharacterSkill[];

  physicalPowers: Models.TabletopPower[];
  mentalPowers: Models.TabletopPower[];
  socialPowers: Models.TabletopPower[];

  diceAttributes = {
    Strength: 0,
    Dexterity: 1,
    Vitality: 2,
    Logic: 3,
    Wit: 4,
    Willpower: 5,
    Charisma: 6,
    Empathy: 7,
    Resolution: 8
    };

  diceAttributesArr: Models.KeyValue[] = [
    { name: "Strength", id: 0 },
    { name: "Dexterity", id: 1 },
    { name: "Vitality", id: 2 },
    { name: "Logic", id: 3 },
    { name: "Wit", id: 4 },
    { name: "Willpower", id: 5 },
    { name: "Charisma", id: 6 },
    { name: "Empathy", id: 7 },
    { name: "Resolution", id: 8 }
  ];

  diceCriticals = {
    Single: 1,
    Double: 2,
    Triple: 3,
    Quadruple: 4,
    Quintuple: 5
  };

  diceCriticalsArr: Models.KeyValue[] = [
    { name: "Normal Critical", id: 1 },
    { name: "Double Critical", id: 2 },
    { name: "Triple Critical", id: 3 },
    { name: "Quadruple Critical", id: 4 },
    { name: "Quintuple Critical", id: 5 },


  ];

  diceRollText: string = "";
  diceRollLogs: string[] = [];

  isMobile: boolean;
  mobileBreakpoint = 768; //1400; //768; 

  constructor(private route: ActivatedRoute, private fb: UntypedFormBuilder, private generalSvc: GeneralService,
    private authSvc: AuthService) {
    this.userSession$ = authSvc.currentUserValue;
  }

  ngOnInit(): void {
    this.activeUserId = Number(this.userSession$.userId);
    this.checkScreenSize();
    if (!this.activeUserId) {
      this.router.navigate(['/home']);
    }
    else {
      this.generalSvc.getUserTabletopCharacters(this.activeUserId).subscribe({
        next: result => {
          this.characters = result.characters;
          if (this.characters.length > 0) {

            this.model = this.fb.group({
              positiveDiceAttributeId: [0],
              negativeDiceAttributeId: [{ value: 0, disabled: true }],
              usingNegativeDice: [false],
              positiveDiceCount: [0],
              negativeDiceCount: [0],
              critRangeId: [1],
              isStressRoll: [false]
            });

            this.loadCharacterSheet(this.characters[0].id);
          }

          this.loaded = true;
          this.cdr.detectChanges();
        },
        error: error => {
          this.confirming = false;
          this.errorMsg = "An error occurred while attempting to load the list of characters";
          this.cdr.detectChanges();
          console.error(error);
        }
      });
    }
  }

  get f() { return this.model.controls; }

  loadCharacterSheet(characterId: any) {
    this.sheetLoaded = false;
    this.generalSvc.getUserTabletopCharacterSheet(Number(characterId)).subscribe({
      next: result => {
        this.sheet = result;

        if (result.images.length > 0) {
          this.activeImage = result.images[0];
        }

        this.physicalSkills = result.skills.filter(o => o.categoryId === Models.TabletopCharacterCategory.Physical);
        this.mentalSkills = result.skills.filter(o => o.categoryId === Models.TabletopCharacterCategory.Mental);
        this.socialSkills = result.skills.filter(o => o.categoryId === Models.TabletopCharacterCategory.Social);

        this.physicalPowers = result.powers.filter(o => o.tabletopCharacterCategoryId === Models.TabletopCharacterCategory.Physical);
        this.mentalPowers = result.powers.filter(o => o.tabletopCharacterCategoryId === Models.TabletopCharacterCategory.Mental);
        this.socialPowers = result.powers.filter(o => o.tabletopCharacterCategoryId === Models.TabletopCharacterCategory.Social);

        this.diceRollText = "";
        this.diceRollLogs = [];

        this.sheetLoaded = true;
        this.cdr.detectChanges();
      },
      error: error => {
        this.confirming = false;
        this.errorMsg = "An error occurred while attempting to load the list of characters";
        this.cdr.detectChanges();
        console.error(error);
      }
    });

  }

  nextImage() {
    if (this.sheet.images.length > 1 && this.activeImage !== null) {
      const currentIndex = this.sheet.images.findIndex(o => o === this.activeImage);

      if (this.sheet.images.length - 1 > currentIndex) {
        this.activeImage = this.sheet.images[currentIndex + 1];
      }
      else {
        this.activeImage = this.sheet.images[0];
      }
    }
  }

  previousImage() {
    if (this.sheet.images.length > 1 && this.activeImage !== null) {
      const currentIndex = this.sheet.images.findIndex(o => o === this.activeImage);

      if (currentIndex > 0) {
        this.activeImage = this.sheet.images[currentIndex - 1];
      }
      else {
        this.activeImage = this.sheet.images[this.sheet.images.length - 1];
      }
    }
  }

  setActiveTab(index: number) {
    this.activeTab = index;
  }

  getEffectDurationCategory(categoryId: number, duration: number): string {

    if (categoryId === Models.TabletopCharacterEffectDurationUnit.Day) {
      return duration === 1 ? "Day" : "Days";
    }
    if (categoryId === Models.TabletopCharacterEffectDurationUnit.Hour) {
      return duration === 1 ? "Hour" : "Hours";
    }
    if (categoryId === Models.TabletopCharacterEffectDurationUnit.Round) {
      return duration === 1 ? "Round" : "Rounds";
    }
    if (categoryId === Models.TabletopCharacterEffectDurationUnit.Session) {
      return duration === 1 ? "Session" : "Sessions";
    }
    return "";
  }

  onSubmit() {
    this.diceRollLogs = [];
    let resultNumber = 0;
    let stressCount = 0;

    const positiveAttribute = this.f.positiveDiceAttributeId.value;
    const positiveDiceCount = this.f.positiveDiceCount.value;
    const crit = this.f.critRangeId.value;
    const usingNegative = this.f.usingNegativeDice.value;
    const isStress = this.f.isStressRoll.value;

    let positiveAttributeScore = 0;

    if (positiveAttribute === this.diceAttributes.Strength) {
      positiveAttributeScore = this.sheet.strength;
    } else if (positiveAttribute === this.diceAttributes.Dexterity) {
      positiveAttributeScore = this.sheet.dexterity;
    } else if (positiveAttribute === this.diceAttributes.Vitality) {
      positiveAttributeScore = this.sheet.vitality;
    } else if (positiveAttribute === this.diceAttributes.Logic) {
      positiveAttributeScore = this.sheet.logic;
    } else if (positiveAttribute === this.diceAttributes.Wit) {
      positiveAttributeScore = this.sheet.wit;
    } else if (positiveAttribute === this.diceAttributes.Willpower) {
      positiveAttributeScore = this.sheet.willpower;
    } else if (positiveAttribute === this.diceAttributes.Charisma) {
      positiveAttributeScore = this.sheet.charisma;
    } else if (positiveAttribute === this.diceAttributes.Empathy) {
      positiveAttributeScore = this.sheet.empathy;
    } else if (positiveAttribute === this.diceAttributes.Resolution) {
      positiveAttributeScore = this.sheet.resolution;
    } 

    this.diceRollLogs.push("Rolling Positive:");

    for (let i = 0; i < positiveDiceCount; i++) {
      const roll = this.rollDice(1, 20);

      if (roll <= crit) {
        const txt = "Rolled " + roll + "! Critical success! +2";
        this.diceRollLogs.push(txt);
        resultNumber += 2;
      } else if (roll === 20) {
        const txt = "Rolled " + roll + "! Critical failure! -1";
        this.diceRollLogs.push(txt);
        resultNumber--;
      } else if (roll <= positiveAttributeScore) {
        const txt = "Rolled " + roll + ". Success. +1";
        this.diceRollLogs.push(txt);
        resultNumber++;
      } else {
        const txt = "Rolled " + roll + ". Failure. +0";
        this.diceRollLogs.push(txt);
      }
    }

    if (usingNegative === true) {
      const negativeAttribute = this.f.negativeDiceAttributeId.value;
      const negativeDiceCount = this.f.negativeDiceCount.value;


      let negativeAttributeScore = 0;

      if (negativeAttribute === this.diceAttributes.Strength) {
        negativeAttributeScore = this.sheet.strength;
      } else if (negativeAttribute === this.diceAttributes.Dexterity) {
        negativeAttributeScore = this.sheet.dexterity;
      } else if (negativeAttribute === this.diceAttributes.Vitality) {
        negativeAttributeScore = this.sheet.vitality;
      } else if (negativeAttribute === this.diceAttributes.Logic) {
        negativeAttributeScore = this.sheet.logic;
      } else if (negativeAttribute === this.diceAttributes.Wit) {
        negativeAttributeScore = this.sheet.wit;
      } else if (negativeAttribute === this.diceAttributes.Willpower) {
        negativeAttributeScore = this.sheet.willpower;
      } else if (negativeAttribute === this.diceAttributes.Charisma) {
        negativeAttributeScore = this.sheet.charisma;
      } else if (negativeAttribute === this.diceAttributes.Empathy) {
        negativeAttributeScore = this.sheet.empathy;
      } else if (negativeAttribute === this.diceAttributes.Resolution) {
        negativeAttributeScore = this.sheet.resolution;
      } 

      if (!isStress) {
        this.diceRollLogs.push("Rolling Negative:");

        for (let i = 0; i < negativeDiceCount; i++) {
          const roll = this.rollDice(1, 20);

          if (roll === 1) {
            const txt = "Rolled " + roll + "! Critical success! +1";
            this.diceRollLogs.push(txt);
            resultNumber++;
          } else if (roll === 20) {
            const txt = "Rolled " + roll + "! Critical failure! -2";
            this.diceRollLogs.push(txt);
            resultNumber -= 2;
          } else if (roll > negativeAttributeScore) {
            const txt = "Rolled " + roll + ". Failure. -1";
            this.diceRollLogs.push(txt);
            resultNumber--;
          } else {
            const txt = "Rolled " + roll + ". Success. +0";
            this.diceRollLogs.push(txt);
          }
        }
      } else {
        this.diceRollLogs.push("Rolling Stress:");
        for (let i = 0; i < negativeDiceCount; i++) {
          const roll = this.rollDice(1, 20);

          if (roll === 1) {
            const txt = "Rolled " + roll + "! Critical success! -1 Stress";
            this.diceRollLogs.push(txt);
            stressCount--;
          } else if (roll === 20) {
            const txt = "Rolled " + roll + "! Critical failure! 2 Stress";
            this.diceRollLogs.push(txt);
            stressCount += 2;
          } else if (roll > negativeAttributeScore) {
            const txt = "Rolled " + roll + ". Failure. 1 Stress";
            this.diceRollLogs.push(txt);
            stressCount++;
          } else {
            const txt = "Rolled " + roll + ". Success. No Stress.";
            this.diceRollLogs.push(txt);
          }
        }

        if (stressCount < 0) {
          resultNumber += Math.abs(stressCount);
          stressCount = 0;
        }
        if (resultNumber < 0) {
          stressCount += Math.abs(resultNumber);
          resultNumber = 0;
        }
      }
    }

    let resultText = "Net Result: ";

    if (resultNumber >= 0) {
      resultText += "+";
    }

    resultText += resultNumber;

    if (isStress) {
      if (stressCount > 0) {
        resultText += "; " + stressCount + " Stress";
      }
      else {
        resultText += "; No Stress";
      }
    }

    this.diceRollText = resultText;
  }

  rollDice(low: number, high: number): number {
    const start = Math.ceil(low);
    const end = Math.floor(high);
    return Math.floor(Math.random() * (end - start + 1)) + start;
  }

  @HostListener('window:resize')
  onResize(): void {
    this.checkScreenSize();
  }

  private checkScreenSize(): void {
    this.isMobile = window.innerWidth <= this.mobileBreakpoint;
  }
}
