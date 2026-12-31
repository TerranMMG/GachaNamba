import './styles/app.css';
import { preloadArtAssets } from './content/artAssets.ts';
import { WEATHER_LIST, WEATHERS } from './content/eras.ts';
import { MACHINES, getMachineById } from './content/machines/index.ts';
import { getItemById, getMachineDrumTotal, pickLocaleText } from './content/machines/schema.ts';
import type { CapsuleItemDefinition } from './content/machines/schema.ts';
import { getItemDataUrl, onExternalSpriteLoaded, preloadItemSprites } from './content/sprites.ts';
import { AudioEngine } from './engine/audioEngine.ts';
import {
  createDrumSimulation,
  dispenseBottomCapsule,
  startWaterfallRefill,
  stepDrumSimulation,
} from './engine/capsulePhysics.ts';
import type { DrumSimulation } from './engine/capsulePhysics.ts';
import { CrankController } from './engine/crankInput.ts';
import { LabelLayer } from './engine/labelLayer.ts';
import { CollectionOverlayRenderer } from './game/collectionOverlay.ts';
import type { ModalKind } from './game/collectionOverlay.ts';
import { MachineViewRenderer } from './game/machineView.ts';
import type { PullPhase } from './game/machineView.ts';
import {
  createInitialState,
  deserializeState,
  dispenseCapsuleFromDrum,
  exchangeBillForCoins,
  insertOneCoin,
  loadState,
  openPendingCapsule,
  refillMachineDrum,
  refundCoins,
  saveState,
  sellDuplicateItem,
  serializeState,
  setShelfSlot,
  topUpBills,
} from './game/state.ts';
import type { GameState } from './game/state.ts';
import { StreetViewRenderer } from './game/streetView.ts';
import { detectDefaultLocale, getStrings } from './i18n/locales.ts';

type ActiveScene = 'street' | 'machine';

class GachaNambaApp {
  private root: HTMLElement;
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private labels: LabelLayer;
  private canvasFrame: HTMLElement;
  private hudBar: HTMLElement;
  private dockBar: HTMLElement;
  private modalEl: HTMLElement;
  private revealEl: HTMLElement;
  private attractEl: HTMLElement;
  private toastEl: HTMLElement;

  private state: GameState;
  private audio = new AudioEngine();
  private streetRenderer = new StreetViewRenderer();
  private machineRenderer = new MachineViewRenderer();
  private overlay = new CollectionOverlayRenderer();
  private crank = new CrankController();

  private sims: Record<string, DrumSimulation> = {};
  private scene: ActiveScene = 'street';
  private activeMachineId: string = MACHINES[0]?.id ?? '';
  private modal: ModalKind = 'none';
  private attractVisible = true;
  private pullPhase: PullPhase = 'ready';
  private coinsInsertedYen = 0;
  private activeItem: CapsuleItemDefinition | null = null;
  private lastPullMeta: { isNew: boolean; ownedAfter: number; ownedBefore: number; completedSeries: boolean } | null = null;
  private mobileStationIndex = 1; // focus first machine (A4) initially on mobile!
  private holdTurning = false;
  private keyTurning = false;
  private swipeStartX: number | null = null;
  private swipeStartCam = 0;
  private swipeMoved = false;
  private crankDragging = false;
  private shakeImpulse = 0;
  private toastTimer: number | null = null;
  private logicalW = 640;
  private logicalH = 360;
  private backingScale = 1;
  private isMobile = false;
  private lastFrameMs = 0;
  private timeSec = 0;

  constructor(root: HTMLElement) {
    this.root = root;
    preloadArtAssets();
    preloadItemSprites(MACHINES);
    onExternalSpriteLoaded(() => {
      if (this.modal !== 'none') this.renderModal();
      if (this.attractVisible) this.renderAttract();
    });
    this.state = loadState(detectDefaultLocale());
    this.audio.setPreferences(
      this.state.sfxEnabled,
      this.state.bgmEnabled,
      this.state.era,
      this.state.weather,
    );

    this.initSimulations();
    this.streetRenderer.cameraX = this.streetRenderer.getMobileSnapOffset(this.mobileStationIndex);
    this.streetRenderer.targetCameraX = this.streetRenderer.cameraX;

    // Build root arcade shell
    this.root.innerHTML = '';
    const shell = document.createElement('div');
    shell.className = 'app-shell';

    this.hudBar = document.createElement('header');
    this.hudBar.className = 'hud-bar';

    const stageWrap = document.createElement('main');
    stageWrap.className = 'stage-wrap';

    this.canvasFrame = document.createElement('div');
    this.canvasFrame.className = `canvas-frame crt-${this.state.crtMode}`;

    this.canvas = document.createElement('canvas');
    this.canvas.id = 'game-canvas';
    const ctx = this.canvas.getContext('2d');
    if (!ctx) throw new Error('Could not initialize Canvas 2D context.');
    this.ctx = ctx;

    const labelCanvas = document.createElement('canvas');
    labelCanvas.id = 'label-canvas';
    this.labels = new LabelLayer(labelCanvas);

    const crtOverlay = document.createElement('div');
    crtOverlay.className = 'crt-overlay';
    this.canvasFrame.append(this.canvas, labelCanvas, crtOverlay);
    stageWrap.appendChild(this.canvasFrame);

    this.dockBar = document.createElement('footer');
    this.dockBar.className = 'action-dock';

    this.toastEl = document.createElement('div');
    this.toastEl.className = 'toast';
    this.toastEl.hidden = true;

    this.revealEl = document.createElement('div');
    this.revealEl.className = 'reveal-overlay';
    this.revealEl.hidden = true;

    this.modalEl = document.createElement('div');
    this.modalEl.className = 'modal-overlay';
    this.modalEl.hidden = true;

    this.attractEl = document.createElement('div');
    this.attractEl.className = 'attract-overlay';

    shell.append(this.hudBar, stageWrap, this.dockBar);
    this.root.append(shell, this.toastEl, this.revealEl, this.modalEl, this.attractEl);

    this.bindEvents();
    this.renderAttract();
    this.renderUI();
    this.resizeViewport();

    this.lastFrameMs = performance.now();
    requestAnimationFrame(this.loop);
  }

  private initSimulations(): void {
    for (const m of MACHINES) {
      const stock = this.state.drums[m.id] ?? [];
      this.sims[m.id] = createDrumSimulation(m, stock);
    }
  }

  private getActiveMachine() {
    return getMachineById(this.activeMachineId) ?? MACHINES[0];
  }

  private persist(): void {
    saveState(this.state);
    this.canvasFrame.className = `canvas-frame crt-${this.state.crtMode}`;
    this.audio.setPreferences(
      this.state.sfxEnabled,
      this.state.bgmEnabled,
      this.state.era,
      this.state.weather,
    );
  }

  private showToast(message: string): void {
    this.toastEl.textContent = message;
    this.toastEl.hidden = false;
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
    this.toastTimer = window.setTimeout(() => {
      this.toastEl.hidden = true;
      this.toastTimer = null;
    }, 2200);
  }

  private resizeViewport = (): void => {
    const stage = this.canvasFrame.parentElement;
    if (!stage) return;
    // Account for stage padding (12px) + .canvas-frame border (6px) so frame NEVER clips!
    const availW = Math.max(240, stage.clientWidth - 20);
    const availH = Math.max(240, stage.clientHeight - 20);

    const wasMobile = this.isMobile;
    this.isMobile = window.innerWidth <= 720 || availH > availW * 1.1;
    this.logicalW = this.isMobile ? 360 : 640;
    this.logicalH = this.isMobile ? 640 : 360;
    this.backingScale = this.isMobile ? 1 : 2;

    const bufW = this.logicalW * this.backingScale;
    const bufH = this.logicalH * this.backingScale;
    if (this.canvas.width !== bufW || this.canvas.height !== bufH) {
      this.canvas.width = bufW;
      this.canvas.height = bufH;
    }
    this.canvas.classList.toggle('is-hires', this.backingScale > 1);

    const scale = Math.min(availW / this.logicalW, availH / this.logicalH);
    const dispW = Math.floor(this.logicalW * scale);
    const dispH = Math.floor(this.logicalH * scale);
    this.canvas.style.width = `${dispW}px`;
    this.canvas.style.height = `${dispH}px`;
    this.canvasFrame.style.width = `${dispW + 6}px`;
    this.canvasFrame.style.height = `${dispH + 6}px`;
    this.ctx.imageSmoothingEnabled = false;
    this.labels.resize(
      dispW,
      dispH,
      this.logicalW,
      this.logicalH,
      Math.min(window.devicePixelRatio || 1, 2.5),
    );

    if (wasMobile !== this.isMobile) {
      this.streetRenderer.targetCameraX = this.isMobile
        ? this.streetRenderer.getMobileSnapOffset(this.mobileStationIndex)
        : 0;
      this.streetRenderer.cameraX = this.streetRenderer.targetCameraX;
      this.renderDock();
    }
  };

  private bindEvents(): void {
    window.addEventListener('resize', this.resizeViewport);
    if (typeof ResizeObserver !== 'undefined' && this.canvasFrame.parentElement) {
      const ro = new ResizeObserver(() => this.resizeViewport());
      ro.observe(this.canvasFrame.parentElement);
    }

    this.canvas.addEventListener('pointerdown', (e) => {
      this.audio.unlock();
      const pt = this.pointerToLogical(e);
      if (this.scene === 'street') {
        this.onStreetPointerDown(e, pt.x, pt.y);
      } else {
        this.onMachinePointerDown(e, pt.x, pt.y);
      }
    });

    this.canvas.addEventListener('pointermove', (e) => {
      const pt = this.pointerToLogical(e);
      if (this.scene === 'street') {
        if (this.isMobile && this.swipeStartX !== null) {
          const dx = e.clientX - this.swipeStartX;
          if (Math.abs(dx) > 8) this.swipeMoved = true;
          this.streetRenderer.targetCameraX = Math.max(
            0,
            Math.min(
              this.streetRenderer.getMobileSnapOffset(MACHINES.length + 1),
              this.swipeStartCam - dx * 1.15,
            ),
          );
        } else {
          const hit = this.streetRenderer.hitTest(pt.x, pt.y);
          const nextHover = hit ? hit.id : null;
          const prevHover = this.streetRenderer.getHoveredStation()?.id ?? null;
          this.streetRenderer.setPointer(pt.x, pt.y);
          this.streetRenderer.setHover(nextHover);
          if (nextHover !== prevHover) {
            this.renderDock();
          }
        }
      } else if (this.crankDragging) {
        const cc = this.machineRenderer.hitAreas.crankCenter;
        this.crank.movePointerDrag(pt.x - cc.x, pt.y - cc.y, this.crankCallbacks());
      }
    });

    this.canvas.addEventListener('pointerleave', () => {
      if (this.scene === 'street' && !this.isMobile) {
        const hadHover = this.streetRenderer.getHoveredStation() !== null;
        this.streetRenderer.clearHover();
        if (hadHover) this.renderDock();
      }
    });

    window.addEventListener('pointerup', (e) => {
      if (this.scene === 'street' && this.isMobile && this.swipeStartX !== null) {
        const dx = e.clientX - this.swipeStartX;
        const maxIdx = MACHINES.length + 1;
        if (this.swipeMoved) {
          if (dx < -45) this.mobileStationIndex = Math.min(maxIdx, this.mobileStationIndex + 1);
          else if (dx > 45) this.mobileStationIndex = Math.max(0, this.mobileStationIndex - 1);
          this.streetRenderer.targetCameraX = this.streetRenderer.getMobileSnapOffset(this.mobileStationIndex);
          this.renderDock();
        } else {
          const pt = this.pointerToLogical(e);
          const hit = this.streetRenderer.hitTest(pt.x, pt.y);
          if (hit) this.activateStation(hit.id);
        }
        this.swipeStartX = null;
        this.swipeMoved = false;
      }

      if (this.crankDragging) {
        this.crankDragging = false;
        this.crank.endPointerDrag();
      }
      this.holdTurning = false;
    });

    this.canvas.addEventListener(
      'wheel',
      (e) => {
        if (this.scene === 'machine' && this.pullPhase === 'cranking') {
          e.preventDefault();
          this.crank.nudgeDegrees(Math.abs(e.deltaY) * 0.22 + 12, this.crankCallbacks());
        }
      },
      { passive: false },
    );

    window.addEventListener('keydown', (e) => {
      if (this.attractVisible) {
        if (e.code === 'Space' || e.code === 'Enter') {
          e.preventDefault();
          this.dismissAttract();
        }
        return;
      }
      if (this.modal !== 'none') {
        if (e.code === 'Escape') {
          this.modal = 'none';
          this.renderUI();
        }
        return;
      }
      if (this.scene !== 'machine') return;
      if (e.code === 'Escape') {
        this.goToStreet();
        return;
      }
      if (e.code === 'KeyC') {
        this.handleInsertCoin();
        return;
      }
      if (e.code === 'Space' || e.code === 'ArrowRight') {
        e.preventDefault();
        if (this.pullPhase === 'ready') this.handleInsertCoin();
        else if (this.pullPhase === 'coin_rejected') this.handleReturnLever();
        else if (this.pullPhase === 'cranking') {
          if (this.crank.jammed) this.handleTapMachine();
          else this.keyTurning = true;
        } else if (this.pullPhase === 'dispensed') this.handleOpenFlap();
        else if (this.pullPhase === 'opening') this.handlePopCapsule();
        else if (this.pullPhase === 'revealed') this.handlePullAgain();
      }
    });

    window.addEventListener('keyup', (e) => {
      if (e.code === 'Space' || e.code === 'ArrowRight') {
        this.keyTurning = false;
      }
    });
  }

  private pointerToLogical(e: PointerEvent): { x: number; y: number } {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * this.logicalW,
      y: ((e.clientY - rect.top) / rect.height) * this.logicalH,
    };
  }

  private onStreetPointerDown(e: PointerEvent, lx: number, ly: number): void {
    if (this.isMobile) {
      this.swipeStartX = e.clientX;
      this.swipeStartCam = this.streetRenderer.targetCameraX;
      this.swipeMoved = false;
      return;
    }
    const hit = this.streetRenderer.hitTest(lx, ly);
    if (hit) {
      this.activateStation(hit.id);
    }
  }

  private onMachinePointerDown(e: PointerEvent, lx: number, ly: number): void {
    const ha = this.machineRenderer.hitAreas;
    if (ha.quickExchangeBtn.w > 0 && this.inRect(lx, ly, ha.quickExchangeBtn)) {
      if (this.state.bills1000 > 0) this.handleExchangeBill();
      else this.handleTopUpAllowance();
      return;
    }
    if (this.pullPhase === 'opening') {
      this.handlePopCapsule();
      return;
    }
    if (this.pullPhase === 'dispensed') {
      if (this.inRect(lx, ly, ha.flap)) {
        this.handleOpenFlap();
        return;
      }
    }
    if (this.pullPhase === 'coin_rejected') {
      if (this.inRect(lx, ly, ha.returnBtn) || this.inRect(lx, ly, ha.coinSlot)) {
        this.handleReturnLever();
        return;
      }
    }
    if (this.pullPhase === 'ready' || this.pullPhase === 'cranking') {
      if (this.inRect(lx, ly, ha.returnBtn)) {
        this.handleReturnLever();
        return;
      }
    }
    if (this.pullPhase === 'ready') {
      if (this.inRect(lx, ly, ha.coinSlot)) {
        this.handleInsertCoin();
        return;
      }
    }
    if (this.pullPhase === 'cranking') {
      if (this.crank.jammed) {
        if (this.inRect(lx, ly, ha.cabinet)) {
          this.handleTapMachine();
        }
        return;
      }
      const dist = Math.hypot(lx - ha.crankCenter.x, ly - ha.crankCenter.y);
      if (dist <= ha.crankCenter.r + 16) {
        this.crankDragging = true;
        this.canvas.setPointerCapture?.(e.pointerId);
        this.crank.beginPointerDrag(lx - ha.crankCenter.x, ly - ha.crankCenter.y);
        return;
      }
    }
  }

  private inRect(x: number, y: number, r: { x: number; y: number; w: number; h: number }): boolean {
    return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
  }

  private activateStation(id: string): void {
    const s = getStrings(this.state.locale);
    if (id === 'changer') {
      this.handleExchangeBill();
      return;
    }
    if (id === 'soon') {
      this.audio.playUiTick();
      const soonStation = this.streetRenderer.getStationById('soon');
      const prefix = soonStation?.slotCode ? `${soonStation.slotCode} · ` : '';
      this.showToast(`${prefix}${s.comingSoonTitle}`);
      return;
    }
    if (id === 'bin') {
      this.audio.playBinClatter();
      this.streetRenderer.triggerBinBounce();
      this.showToast(s.emptyBinToast);
      return;
    }
    const machine = getMachineById(id);
    if (machine) {
      this.audio.playUiTick();
      this.enterMachine(machine.id);
    }
  }

  private enterMachine(machineId: string): void {
    this.streetRenderer.clearHover();
    this.activeMachineId = machineId;
    this.scene = 'machine';
    this.coinsInsertedYen = 0;
    this.lastPullMeta = null;
    this.crank.reset(false);
    this.machineRenderer.clearCapsuleDrop();

    // Resume an unopened capsule left in the tray (zero lost pulls, zero spoilers!)
    const pendingItemId = this.state.pendingCapsules[machineId];
    const machine = getMachineById(machineId);
    const pendingItem = pendingItemId && machine ? getItemById(machine, pendingItemId) : undefined;
    if (pendingItem) {
      this.activeItem = pendingItem;
      this.pullPhase = 'dispensed';
      this.showToast(getStrings(this.state.locale).pendingResumeHint);
    } else {
      this.activeItem = null;
      this.pullPhase = 'ready';
    }
    this.renderUI();
  }

  private goToStreet(): void {
    const s = getStrings(this.state.locale);
    if (this.coinsInsertedYen > 0 && !this.crank.dispensedThisTurn) {
      const refundedYen = this.coinsInsertedYen;
      const count = Math.round(refundedYen / 100);
      if (!this.state.freePlay) {
        this.state = refundCoins(this.state, count);
        this.persist();
        this.audio.playCoinReturn(count);
        this.showToast(s.autoRefundToast(refundedYen));
      } else {
        this.audio.playUiTick();
      }
    } else {
      this.audio.playUiTick();
    }
    this.scene = 'street';
    this.pullPhase = 'ready';
    this.coinsInsertedYen = 0;
    this.activeItem = null;
    this.lastPullMeta = null;
    this.holdTurning = false;
    this.keyTurning = false;
    this.crank.reset(false);
    this.machineRenderer.clearCapsuleDrop();
    this.revealEl.hidden = true;
    this.renderUI();
  }

  private handleExchangeBill(): void {
    const s = getStrings(this.state.locale);
    const exchanged = exchangeBillForCoins(this.state);
    if (exchanged) {
      this.state = exchanged;
      this.audio.playBillExchange();
      const changer = this.streetRenderer.getStationList().find((st) => st.kind === 'changer');
      if (changer) {
        this.streetRenderer.triggerBillExchangeAnim(changer.x + changer.w / 2, changer.y + changer.h - 28);
      }
      this.showToast(s.exchangeToast);
      this.persist();
      this.renderUI();
    } else {
      this.audio.playCoinReject();
      this.showToast(s.needBillsForExchangeToast);
    }
  }

  private handleTopUpAllowance(): void {
    const s = getStrings(this.state.locale);
    this.state = topUpBills(this.state, 1);
    this.audio.playAtmTopUp();
    this.showToast(s.topUpToast);
    this.persist();
    this.renderUI();
  }

  private handleInsertCoin(): void {
    const machine = this.getActiveMachine();
    const s = getStrings(this.state.locale);
    const sim = this.sims[machine.id];
    if (!sim || sim.capsules.length === 0) {
      this.audio.playUiTick();
      this.showToast(s.soldOut);
      return;
    }

    if (this.state.freePlay) {
      this.coinsInsertedYen = machine.priceYen;
      this.machineRenderer.triggerCoinDrop();
      this.audio.playUnlockClick();
      this.unlockCrank();
      this.renderUI();
      return;
    }

    // Authentic occasional (~3%) old-coin reject detail (never steals coins!)
    if (this.state.totalPulls >= 2 && this.coinsInsertedYen === 0 && Math.random() < 0.03) {
      this.audio.playCoinReject();
      this.pullPhase = 'coin_rejected';
      this.showToast(s.coinRejected);
      this.renderUI();
      return;
    }

    const after = insertOneCoin(this.state);
    if (!after) {
      this.audio.playCoinReject();
      this.showToast(s.needCoinsHint);
      return;
    }

    this.state = after;
    this.coinsInsertedYen += 100;
    this.machineRenderer.triggerCoinDrop();
    this.audio.playCoinInsert();

    if (this.coinsInsertedYen >= machine.priceYen) {
      window.setTimeout(() => {
        if (this.scene === 'machine' && this.pullPhase === 'ready' && this.coinsInsertedYen >= machine.priceYen) {
          this.audio.playUnlockClick();
        }
      }, 150);
      this.unlockCrank();
    }
    this.persist();
    this.renderUI();
  }

  private handleReturnLever(): void {
    const s = getStrings(this.state.locale);
    if (this.pullPhase === 'coin_rejected') {
      this.pullPhase = 'ready';
      this.audio.playCoinReturn(1);
      this.machineRenderer.triggerCoinReturn(1);
      this.showToast(s.coinRejectClearedToast);
      this.renderUI();
      return;
    }
    if (this.pullPhase === 'cranking' && (this.crank.angleDeg >= 15 || this.crank.dispensedThisTurn)) {
      this.audio.playUiTick();
      this.showToast(s.cantReturnTurningToast);
      return;
    }
    if (this.coinsInsertedYen > 0) {
      const yen = this.coinsInsertedYen;
      const count = Math.round(yen / 100);
      this.state = refundCoins(this.state, count);
      this.coinsInsertedYen = 0;
      this.crank.reset(false);
      this.pullPhase = 'ready';
      this.audio.playCoinReturn(count);
      this.machineRenderer.triggerCoinReturn(count);
      this.showToast(s.coinsReturnedToast(yen, count));
      this.persist();
      this.renderUI();
      return;
    }
    this.audio.playUiTick();
    this.machineRenderer.triggerCoinReturn(0);
    this.showToast(s.noCoinsToReturnToast);
  }

  private unlockCrank(): void {
    this.pullPhase = 'cranking';
    // Playful rare ~4% micro-jam only after player has enjoyed >= 3 pulls
    const allowJam = this.state.totalPulls >= 3 && Math.random() < 0.04;
    this.crank.reset(true, allowJam);
  }

  private handleTapMachine(): void {
    if (!this.crank.jammed) return;
    this.audio.playMachineTap();
    this.machineRenderer.triggerShake(0.8, 0.09);
    this.shakeImpulse = Math.max(this.shakeImpulse, 0.45);
    this.crank.clearJam();
    this.showToast(getStrings(this.state.locale).jamClearedToast);
    this.renderDock();
  }

  private crankCallbacks() {
    return {
      onRatchetTick: (heavyFactor: number) => {
        this.audio.playRatchetTick(heavyFactor);
      },
      onJam: () => {
        this.audio.playCoinReject();
        this.machineRenderer.triggerShake(0.7, 0.09);
        this.showToast(getStrings(this.state.locale).jamAlert);
        this.renderDock();
      },
      onSnapDispense: () => {
        const machine = this.getActiveMachine();
        const sim = this.sims[machine.id];
        const dropped = sim ? dispenseBottomCapsule(sim) : null;
        if (!dropped) return;
        const item = getItemById(machine, dropped.itemId);
        if (!item) return;

        // Place CLOSED capsule in chute tray — strictly do NOT spoil booklet/lineup yet!
        this.activeItem = item;
        this.machineRenderer.startCapsuleDrop(item, dropped.x, dropped.y, dropped.angle);
        this.state = dispenseCapsuleFromDrum(this.state, machine.id, item.id);
        this.audio.playSnapRelease();
        this.machineRenderer.triggerShake(0.9, 0.1);
        this.persist();
      },
      onTurnComplete: () => {
        this.holdTurning = false;
        this.keyTurning = false;
        if (this.activeItem) {
          this.pullPhase = this.machineRenderer.isCapsuleDropping() ? 'dispensing' : 'dispensed';
        } else {
          this.pullPhase = 'ready';
        }
        this.coinsInsertedYen = 0;
        this.renderUI();
      },
    };
  }

  private handleOpenFlap(): void {
    if (this.pullPhase !== 'dispensed' || !this.activeItem) return;
    this.audio.playFlapOpen();
    this.pullPhase = 'opening';
    this.renderDock();
  }

  private handlePopCapsule(): void {
    if (this.pullPhase !== 'opening' || !this.activeItem) return;
    const machine = this.getActiveMachine();
    const opened = openPendingCapsule(this.state, machine.id);
    if (!opened) return;

    this.state = opened.outcome.state;
    this.lastPullMeta = {
      isNew: opened.outcome.isNew,
      ownedAfter: opened.outcome.ownedAfter,
      ownedBefore: opened.outcome.ownedBefore,
      completedSeries: opened.outcome.completedSeries,
    };
    this.persist();

    this.audio.playCapsulePop();
    this.audio.playRevealFanfare(this.activeItem.rarity);
    this.machineRenderer.triggerRevealBurst(
      this.activeItem.rarity,
      Math.round(this.logicalW / 2),
      Math.round(this.logicalH / 2) - 10,
    );
    this.pullPhase = 'revealed';
    this.renderUI();
  }

  private handlePullAgain(): void {
    this.audio.playUiTick();
    this.revealEl.hidden = true;
    this.activeItem = null;
    this.lastPullMeta = null;
    this.pullPhase = 'ready';
    this.coinsInsertedYen = 0;
    this.crank.reset(false);
    this.machineRenderer.clearCapsuleDrop();
    this.renderUI();
  }

  private handleSellDuplicate(): void {
    if (!this.activeItem || this.activeItem.sellPriceYen <= 0) return;
    const after = sellDuplicateItem(this.state, this.activeItem.id, this.activeItem.sellPriceYen);
    if (!after) return;
    this.state = after;
    const rewardYen = Math.round(this.activeItem.sellPriceYen / 100) * 100;
    this.audio.playCashback();
    this.showToast(getStrings(this.state.locale).soldToast(rewardYen));
    this.persist();
    this.handlePullAgain();
  }

  private handleRefillMachine(): void {
    const machine = this.getActiveMachine();
    const sim = this.sims[machine.id];
    if (!sim) return;
    const freshIds = startWaterfallRefill(sim, machine);
    this.state = refillMachineDrum(this.state, machine, freshIds);
    this.audio.playUnlockClick();
    this.persist();
    this.renderUI();
  }

  private dismissAttract(): void {
    this.attractVisible = false;
    this.attractEl.hidden = true;
    this.audio.unlock();
    this.audio.playCoinInsert();
  }

  private renderAttract(): void {
    const s = getStrings(this.state.locale);
    const samples = MACHINES.slice(0, 4).map((m) => m.items[0]).filter(Boolean);
    this.attractEl.hidden = !this.attractVisible;
    this.attractEl.innerHTML = `
      <div class="attract-card">
        <div class="flyer-ribbon">
          <div class="attract-year">${s.appEraLine}</div>
          <h1 class="attract-title">${s.appTitle}</h1>
        </div>
        <div class="flyer-body">
          <div class="attract-capsules">
            ${samples.map((sample) => `<img class="pixel-img" src="${getItemDataUrl(sample.visual, false)}" alt="" />`).join('')}
          </div>
          <button type="button" class="px-btn px-btn-gold attract-start">${s.pressStart}</button>
        </div>
      </div>
    `;
    this.attractEl.onclick = () => this.dismissAttract();
  }

  private renderUI(): void {
    document.title = getStrings(this.state.locale).pageTitle;
    this.renderHud();
    this.renderDock();
    this.renderReveal();
    this.renderModal();
  }

  private renderHud(): void {
    const s = getStrings(this.state.locale);
    this.hudBar.innerHTML = '';

    const brand = document.createElement('div');
    brand.className = 'hud-brand';
    const title = document.createElement('span');
    title.className = 'hud-title';
    title.textContent = s.brandShort;
    brand.appendChild(title);

    if (this.scene === 'machine') {
      const backBtn = document.createElement('button');
      backBtn.className = 'px-btn hud-back-btn';
      backBtn.textContent = `← ${s.backToStreet}`;
      backBtn.onclick = () => this.goToStreet();
      brand.appendChild(backBtn);
    }

    const wallet = document.createElement('div');
    wallet.className = 'hud-wallet';
    if (this.state.freePlay) {
      const fp = document.createElement('span');
      fp.className = 'wallet-chip freeplay';
      fp.textContent = s.freePlayChip;
      wallet.appendChild(fp);
    } else {
      const bills = document.createElement('span');
      bills.className = 'wallet-chip bill';
      bills.innerHTML = `<span class="bill-dot">¥</span>${s.hudBillsLabel(this.state.bills1000)}`;
      const coins = document.createElement('span');
      coins.className = `wallet-chip coin${this.state.coins100 === 0 ? ' empty' : ''}`;
      coins.innerHTML = `<span class="coin-dot">100</span>${s.hudCoinsLabel(this.state.coins100)}`;
      wallet.append(coins, bills);
    }

    const actions = document.createElement('div');
    actions.className = 'hud-actions';

    const colBtn = document.createElement('button');
    colBtn.className = `px-btn hud-booklet-btn ${this.modal === 'booklet' || this.modal === 'shelf' ? 'active' : ''}`;
    colBtn.textContent = s.tabBooklet;
    colBtn.onclick = () => {
      this.streetRenderer.clearHover();
      this.audio.playUiTick();
      this.overlay.selectedMachineId = this.activeMachineId;
      this.modal = 'booklet';
      this.renderUI();
    };

    const langBtn = document.createElement('button');
    langBtn.className = 'px-btn hud-lang-btn';
    langBtn.textContent = this.state.locale === 'ja' ? '繁' : '日';
    langBtn.onclick = () => {
      this.audio.playUiTick();
      this.state = { ...this.state, locale: this.state.locale === 'ja' ? 'zh-TW' : 'ja' };
      this.persist();
      this.renderAttract();
      this.renderUI();
    };

    const setBtn = document.createElement('button');
    setBtn.className = `px-btn ${this.modal === 'settings' ? 'active' : ''}`;
    setBtn.textContent = '⚙';
    setBtn.setAttribute('aria-label', s.settings);
    setBtn.onclick = () => {
      this.streetRenderer.clearHover();
      this.audio.playUiTick();
      this.modal = 'settings';
      this.renderUI();
    };

    actions.append(colBtn, langBtn, setBtn);
    this.hudBar.append(brand, wallet, actions);
  }

  private renderDock(): void {
    const s = getStrings(this.state.locale);
    this.dockBar.innerHTML = '';

    if (this.scene === 'street') {
      if (this.isMobile) {
        const nav = document.createElement('div');
        nav.className = 'dock-row';
        const labels = [
          s.stationChanger,
          ...MACHINES.map((m) => m.code),
          s.stationSoon,
        ];
        labels.forEach((lbl, idx) => {
          const btn = document.createElement('button');
          btn.className = `px-btn ${this.mobileStationIndex === idx ? 'active' : ''}`;
          btn.textContent = lbl;
          btn.onclick = () => {
            this.audio.playUiTick();
            this.mobileStationIndex = idx;
            this.streetRenderer.targetCameraX = this.streetRenderer.getMobileSnapOffset(idx);
            this.renderDock();
          };
          nav.appendChild(btn);
        });
        this.dockBar.appendChild(nav);
      }

      if (!this.isMobile) {
        const hoverSt = this.streetRenderer.getHoveredStation();
        const shopHint = document.createElement('div');
        shopHint.className = 'dock-shop-status';
        if (hoverSt?.kind === 'machine' && hoverSt.machine) {
          const left = this.state.drums[hoverSt.machine.id]?.length ?? 0;
          const total = getMachineDrumTotal(hoverSt.machine);
          shopHint.textContent = `${hoverSt.machine.code} ${pickLocaleText(hoverSt.machine.title, this.state.locale)} · ¥${hoverSt.machine.priceYen} · ${s.stockLeft(left, total)}`;
        } else if (hoverSt?.kind === 'changer') {
          shopHint.textContent = `${s.changerTitle} · ${s.canvasChangerSub}`;
        } else if (hoverSt?.kind === 'bin') {
          shopHint.textContent = s.emptyBinLabel;
        } else if (hoverSt?.kind === 'soon') {
          shopHint.textContent = `${hoverSt.slotCode ? `${hoverSt.slotCode} · ` : ''}${s.stationSoon}`;
        } else {
          shopHint.className = 'dock-shop-status is-empty';
          shopHint.textContent = '\u00A0';
        }
        this.dockBar.appendChild(shopHint);
      }

      // Physically separated bar: [LEFT: Exchange]  [CENTER: Time Mood]  [RIGHT: +¥1000 Allowance]
      const streetBar = document.createElement('div');
      streetBar.className = 'dock-street-bar';

      const exBtn = document.createElement('button');
      exBtn.className = 'px-btn px-btn-mint dock-exchange-btn';
      exBtn.disabled = this.state.bills1000 === 0;
      exBtn.textContent = this.isMobile ? s.exchangeShortBtn : s.exchangeBtn;
      exBtn.onclick = () => this.handleExchangeBill();

      const weatherBtn = document.createElement('button');
      weatherBtn.className = 'px-btn dock-mood-btn';
      weatherBtn.textContent = `${pickLocaleText(WEATHERS[this.state.weather].label, this.state.locale)} ▸`;
      weatherBtn.onclick = () => {
        this.audio.playUiTick();
        const curIdx = WEATHER_LIST.indexOf(this.state.weather);
        const next = WEATHER_LIST[(curIdx + 1) % WEATHER_LIST.length];
        this.state = { ...this.state, weather: next };
        this.persist();
        this.renderDock();
      };

      const allowanceBtn = document.createElement('button');
      allowanceBtn.className = 'px-btn px-btn-allowance dock-allowance-btn';
      allowanceBtn.textContent = this.isMobile ? s.topUpShortBtn : s.topUpBtn;
      allowanceBtn.onclick = () => this.handleTopUpAllowance();

      streetBar.append(exBtn, weatherBtn, allowanceBtn);
      this.dockBar.appendChild(streetBar);

      if (this.isMobile) {
        const focusedMachine = MACHINES[this.mobileStationIndex - 1];
        if (focusedMachine) {
          const enterRow = document.createElement('div');
          enterRow.className = 'dock-row';
          const enterBtn = document.createElement('button');
          enterBtn.className = 'px-btn px-btn-gold dock-primary-btn';
          enterBtn.textContent = s.shopEnterBtn(focusedMachine.code, focusedMachine.priceYen);
          enterBtn.onclick = () => {
            this.audio.playUiTick();
            this.enterMachine(focusedMachine.id);
          };
          enterRow.appendChild(enterBtn);
          this.dockBar.appendChild(enterRow);
        }
      }

      return;
    }

    // Machine close-up dock with clear 4-step progress strip
    const machine = this.getActiveMachine();
    const sim = this.sims[machine.id];
    const left = sim?.capsules.length ?? 0;
    const pending = sim?.pendingRefillIds.length ?? 0;
    const total = getMachineDrumTotal(machine);

    const activeStepIdx =
      this.pullPhase === 'ready' || this.pullPhase === 'coin_rejected'
        ? 0
        : this.pullPhase === 'cranking'
          ? 1
          : this.pullPhase === 'dispensing' || this.pullPhase === 'dispensed'
            ? 2
            : 3;

    const stepper = document.createElement('div');
    stepper.className = 'step-trail';
    s.stepLabels.forEach((lbl, idx) => {
      const pill = document.createElement('span');
      pill.className = `step-pill ${idx === activeStepIdx ? 'active' : idx < activeStepIdx ? 'done' : ''}`;
      pill.textContent = lbl;
      stepper.appendChild(pill);
    });

    const info = document.createElement('div');
    info.className = 'dock-info';
    const nameSpan = document.createElement('strong');
    nameSpan.textContent = `${machine.code} ${pickLocaleText(machine.title, this.state.locale)}`;
    const stockSpan = document.createElement('span');
    stockSpan.className = `dock-status ${left === 0 && pending === 0 ? 'empty' : left <= 4 ? 'low' : ''}`;
    stockSpan.textContent =
      pending > 0
        ? s.refillingHint
        : left === 0
          ? s.soldOut
          : left <= 4
            ? `${s.stockLeft(left, total)} · ${s.lowStock}`
            : s.stockLeft(left, total);
    info.append(nameSpan, stockSpan);
    this.dockBar.append(stepper, info);

    const row = document.createElement('div');
    row.className = 'dock-row';

    if (left === 0 && pending === 0 && this.pullPhase === 'ready') {
      const refillBtn = document.createElement('button');
      refillBtn.className = 'px-btn px-btn-gold px-btn-lg dock-primary-btn';
      refillBtn.textContent = s.refillBtn(total);
      refillBtn.onclick = () => this.handleRefillMachine();
      row.appendChild(refillBtn);
    } else if (this.pullPhase === 'ready') {
      if (!this.state.freePlay && this.state.coins100 === 0) {
        const exAction = document.createElement('button');
        exAction.className = `px-btn ${this.state.bills1000 > 0 ? 'px-btn-mint' : 'px-btn-allowance'} px-btn-lg dock-primary-btn`;
        exAction.textContent = this.state.bills1000 > 0 ? s.exchangeBtn : s.topUpBtn;
        exAction.onclick = () => {
          if (this.state.bills1000 > 0) this.handleExchangeBill();
          else this.handleTopUpAllowance();
        };
        row.appendChild(exAction);
      } else {
        const needed = machine.priceYen - this.coinsInsertedYen;
        const coinBtn = document.createElement('button');
        coinBtn.className = 'px-btn px-btn-gold px-btn-lg dock-primary-btn';
        coinBtn.textContent = this.state.freePlay
          ? s.freeUnlockBtn
          : s.insertCoinBtn(needed, machine.priceYen);
        coinBtn.onclick = () => this.handleInsertCoin();
        row.appendChild(coinBtn);
      }
    } else if (this.pullPhase === 'coin_rejected') {
      const leverBtn = document.createElement('button');
      leverBtn.className = 'px-btn px-btn-danger px-btn-lg dock-primary-btn';
      leverBtn.textContent = s.returnLeverBtn;
      leverBtn.onclick = () => this.handleReturnLever();
      row.appendChild(leverBtn);
    } else if (this.pullPhase === 'cranking') {
      if (this.crank.jammed) {
        const tapBtn = document.createElement('button');
        tapBtn.className = 'px-btn px-btn-danger px-btn-lg dock-primary-btn';
        tapBtn.textContent = s.tapToUnjamBtn;
        tapBtn.onclick = () => this.handleTapMachine();
        row.appendChild(tapBtn);
      } else {
        const holdBtn = document.createElement('button');
        holdBtn.className = 'px-btn px-btn-mint px-btn-lg dock-primary-btn';
        holdBtn.textContent = `⟳ ${s.holdToTurnBtn}`;
        holdBtn.addEventListener('pointerdown', () => {
          this.audio.unlock();
          this.holdTurning = true;
        });
        holdBtn.addEventListener('pointerup', () => {
          this.holdTurning = false;
        });
        holdBtn.addEventListener('pointerleave', () => {
          this.holdTurning = false;
        });
        row.appendChild(holdBtn);
      }
    } else if (this.pullPhase === 'dispensing') {
      const waitBtn = document.createElement('button');
      waitBtn.className = 'px-btn px-btn-lg dock-primary-btn';
      waitBtn.disabled = true;
      waitBtn.textContent = s.droppingHint;
      row.appendChild(waitBtn);
    } else if (this.pullPhase === 'dispensed') {
      const openBtn = document.createElement('button');
      openBtn.className = 'px-btn px-btn-gold px-btn-lg dock-primary-btn';
      openBtn.textContent = s.openFlapBtn;
      openBtn.onclick = () => this.handleOpenFlap();
      row.appendChild(openBtn);
    } else if (this.pullPhase === 'opening') {
      const popBtn = document.createElement('button');
      popBtn.className = 'px-btn px-btn-gold px-btn-lg dock-primary-btn';
      popBtn.textContent = s.popCapsuleBtn;
      popBtn.onclick = () => this.handlePopCapsule();
      row.appendChild(popBtn);
    }

    const canRefund =
      this.coinsInsertedYen > 0 &&
      (this.pullPhase === 'ready' || (this.pullPhase === 'cranking' && this.crank.angleDeg < 15));
    if (canRefund) {
      const retBtn = document.createElement('button');
      retBtn.className = 'px-btn dock-refund-btn';
      retBtn.textContent = s.returnCoinsBtn(this.coinsInsertedYen);
      retBtn.onclick = () => this.handleReturnLever();
      row.appendChild(retBtn);
    }

    this.dockBar.appendChild(row);
  }

  private renderReveal(): void {
    if (this.pullPhase !== 'revealed' || !this.activeItem || !this.lastPullMeta) {
      this.revealEl.hidden = true;
      return;
    }
    const s = getStrings(this.state.locale);
    const machine = this.getActiveMachine();
    const item = this.activeItem;
    const meta = this.lastPullMeta;

    this.revealEl.hidden = false;
    this.revealEl.innerHTML = '';

    const card = document.createElement('div');
    card.className = `reveal-card rarity-${item.rarity.toLowerCase()}`;

    const badges = document.createElement('div');
    badges.className = 'reveal-badges';
    if (meta.isNew) {
      const nb = document.createElement('span');
      nb.className = 'stamp-new';
      nb.textContent = s.newStamp;
      badges.appendChild(nb);
    }
    const rBadge = document.createElement('span');
    rBadge.className = `rarity-chip rarity-${item.rarity.toLowerCase()}`;
    rBadge.textContent = s.rarityNames[item.rarity];
    badges.appendChild(rBadge);

    if (meta.ownedBefore > 0) {
      const dup = document.createElement('span');
      dup.className = 'stamp-dup';
      dup.textContent = s.dupBadge(meta.ownedAfter);
      badges.appendChild(dup);
    }

    if (meta.completedSeries) {
      const comp = document.createElement('span');
      comp.className = 'stamp-new';
      comp.textContent = s.completeStamp;
      badges.appendChild(comp);
    }

    const ped = document.createElement('div');
    ped.className = 'reveal-pedestal';
    const img = document.createElement('img');
    img.className = 'pixel-img';
    img.src = getItemDataUrl(item.visual, false);
    img.alt = pickLocaleText(item.name, this.state.locale);
    ped.appendChild(img);

    const title = document.createElement('h2');
    title.className = 'reveal-title';
    title.textContent = `${item.no}. ${pickLocaleText(item.name, this.state.locale)}`;

    const sub = document.createElement('div');
    sub.className = 'reveal-meta';
    sub.textContent = `${machine.code} ${pickLocaleText(machine.title, this.state.locale)} · ${pickLocaleText(machine.makerStamp, this.state.locale)}`;

    const flavor = document.createElement('p');
    flavor.className = 'reveal-flavor';
    flavor.textContent = pickLocaleText(item.flavor, this.state.locale);

    const actions = document.createElement('div');
    actions.className = 'reveal-actions';

    if (meta.ownedBefore > 0) {
      if (item.sellPriceYen > 0) {
        const sellBtn = document.createElement('button');
        sellBtn.className = 'px-btn px-btn-mint';
        sellBtn.textContent = s.sellDupBtn(Math.round(item.sellPriceYen / 100) * 100);
        sellBtn.onclick = () => this.handleSellDuplicate();
        actions.appendChild(sellBtn);
      } else {
        const noBuyback = document.createElement('span');
        noBuyback.className = 'reveal-no-buyback';
        noBuyback.textContent = s.noBuybackTag;
        actions.appendChild(noBuyback);
      }
    }

    const againBtn = document.createElement('button');
    againBtn.className = 'px-btn px-btn-gold px-btn-lg';
    againBtn.textContent = s.pullAgainBtn;
    againBtn.onclick = () => this.handlePullAgain();

    const streetBtn = document.createElement('button');
    streetBtn.className = 'px-btn';
    streetBtn.textContent = s.backToStreet;
    streetBtn.onclick = () => this.goToStreet();

    actions.append(againBtn, streetBtn);
    card.append(badges, ped, title, sub, flavor, actions);
    this.revealEl.appendChild(card);
  }

  private renderModal(): void {
    this.overlay.render(this.modalEl, this.modal, this.state, {
      onClose: () => {
        this.modal = 'none';
        this.renderUI();
      },
      onSelectTab: (tab) => {
        this.modal = tab;
        this.renderModal();
      },
      onSelectBookletMachine: () => {
        this.renderModal();
      },
      onSelectShelfBackdrop: (backdrop) => {
        this.state = { ...this.state, shelfBackdrop: backdrop };
        this.persist();
        this.renderModal();
      },
      onAssignShelfSlot: (slotIndex, itemId) => {
        this.state = setShelfSlot(this.state, slotIndex, itemId);
        this.persist();
        this.renderModal();
      },
      onToggleLocale: () => {
        this.state = { ...this.state, locale: this.state.locale === 'ja' ? 'zh-TW' : 'ja' };
        this.persist();
        this.renderAttract();
        this.renderUI();
      },
      onSetWeather: (weather) => {
        this.state = { ...this.state, weather };
        this.persist();
        this.renderUI();
      },
      onSetCrt: (crtMode) => {
        this.state = { ...this.state, crtMode };
        this.persist();
        this.renderModal();
      },
      onToggleSfx: () => {
        this.state = { ...this.state, sfxEnabled: !this.state.sfxEnabled };
        this.persist();
        if (this.state.sfxEnabled) this.audio.playUiTick();
        this.renderModal();
      },
      onToggleBgm: () => {
        this.state = { ...this.state, bgmEnabled: !this.state.bgmEnabled };
        this.persist();
        this.renderModal();
      },
      onToggleFreePlay: () => {
        this.state = { ...this.state, freePlay: !this.state.freePlay };
        this.persist();
        this.renderUI();
      },
      onExportSave: () => {
        const blob = new Blob([serializeState(this.state)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'gacha-namba-save.json';
        a.click();
        URL.revokeObjectURL(url);
      },
      onImportSave: (raw) => {
        const s = getStrings(this.state.locale);
        const loaded = deserializeState(raw, this.state.locale);
        if (!loaded) {
          this.showToast(s.saveImportFail);
          return;
        }
        this.state = loaded;
        this.initSimulations();
        this.persist();
        this.showToast(s.saveImported);
        this.renderUI();
      },
      onResetSave: () => {
        this.state = createInitialState(this.state.locale);
        this.initSimulations();
        this.coinsInsertedYen = 0;
        this.pullPhase = 'ready';
        this.activeItem = null;
        this.lastPullMeta = null;
        this.modal = 'none';
        this.machineRenderer.clearCapsuleDrop();
        this.persist();
        this.renderUI();
      },
      onUiClick: () => this.audio.playUiTick(),
    });
  }

  private loop = (nowMs: number): void => {
    const dt = Math.min(0.05, Math.max(0.001, (nowMs - this.lastFrameMs) / 1000));
    this.lastFrameMs = nowMs;
    this.timeSec += dt;

    // Continuous hold-to-turn or keyboard cranking
    if (this.scene === 'machine' && this.pullPhase === 'cranking' && (this.holdTurning || this.keyTurning)) {
      this.crank.updateFromHold(dt, this.crankCallbacks());
    }

    // Step physics simulations for all machines
    for (const m of MACHINES) {
      const sim = this.sims[m.id];
      if (!sim) continue;
      const isActive = this.scene === 'machine' && m.id === this.activeMachineId;
      const wasPending = sim.pendingRefillIds.length;
      stepDrumSimulation(sim, dt, {
        paddleAngleRad: isActive ? (this.crank.angleDeg * Math.PI) / 180 : 0,
        paddleSpeed: isActive ? this.crank.angularVelocity : 0,
        shakeImpulse: isActive ? this.shakeImpulse : 0,
        onRefillDrop: (count) => {
          if (isActive) this.audio.playRefillPlop(count);
        },
      });
      if (isActive && wasPending > 0 && sim.pendingRefillIds.length === 0) {
        this.renderDock();
      }
    }
    this.shakeImpulse = 0;

    // Update renderers & draw frame (2x desktop backing for razor-sharp distant machines!)
    this.ctx.setTransform(this.backingScale, 0, 0, this.backingScale, 0, 0);
    this.ctx.imageSmoothingEnabled = false;
    this.labels.clear();
    if (this.scene === 'street') {
      this.streetRenderer.update(dt, this.isMobile);
      this.streetRenderer.render(
        this.ctx,
        this.labels,
        this.logicalW,
        this.logicalH,
        this.isMobile,
        this.state,
        this.sims,
        this.timeSec,
      );
    } else {
      const machine = this.getActiveMachine();
      const sim = this.sims[machine.id];
      this.machineRenderer.update(dt, {
        onChuteBounce: (intensity) => this.audio.playChuteBounce(intensity),
      });
      if (this.pullPhase === 'dispensing' && !this.machineRenderer.isCapsuleDropping()) {
        this.pullPhase = 'dispensed';
        this.renderUI();
      }
      if (sim) {
        this.machineRenderer.render(
          this.ctx,
          this.labels,
          this.logicalW,
          this.logicalH,
          this.isMobile,
          machine,
          this.state,
          sim,
          this.crank,
          this.pullPhase,
          this.coinsInsertedYen,
          this.activeItem,
          this.timeSec,
        );
      }
    }

    requestAnimationFrame(this.loop);
  };
}

const root = document.getElementById('app');
if (root) {
  new GachaNambaApp(root);
}
