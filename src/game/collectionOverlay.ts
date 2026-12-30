import { WEATHER_LIST, WEATHERS } from '../content/eras.ts';
import { MACHINES, findItemAcrossMachines } from '../content/machines/index.ts';
import { getMachineDrumTotal, getMachineTotalWeight, pickLocaleText } from '../content/machines/schema.ts';
import type {
  CapsuleItemDefinition,
  CrtMode,
  MachineDefinition,
  Rarity,
  ShelfBackdrop,
  WeatherId,
} from '../content/machines/schema.ts';
import { getItemDataUrl } from '../content/sprites.ts';
import { getStrings } from '../i18n/locales.ts';
import { getMachineProgress } from './state.ts';
import type { GameState } from './state.ts';

export type ModalKind = 'none' | 'booklet' | 'shelf' | 'settings';

export interface OverlayCallbacks {
  onClose: () => void;
  onSelectTab: (tab: 'booklet' | 'shelf') => void;
  onSelectBookletMachine: (machineId: string) => void;
  onSelectShelfBackdrop: (backdrop: ShelfBackdrop) => void;
  onAssignShelfSlot: (slotIndex: number, itemId: string | null) => void;
  onToggleLocale: () => void;
  onSetWeather: (weather: WeatherId) => void;
  onSetCrt: (crt: CrtMode) => void;
  onToggleSfx: () => void;
  onToggleBgm: () => void;
  onToggleFreePlay: () => void;
  onExportSave: () => void;
  onImportSave: (raw: string) => void;
  onResetSave: () => void;
  onUiClick: () => void;
}

const BOOKLET_PAGE_SIZE = 24;

export class CollectionOverlayRenderer {
  selectedMachineId: string = MACHINES[0]?.id ?? '';
  inspectedItem: { machine: MachineDefinition; item: CapsuleItemDefinition } | null = null;
  activeShelfSlot: number | null = null;
  bookletPage = 0;
  bookletFilter: 'all' | 'unlocked' | Rarity = 'all';

  render(
    container: HTMLElement,
    modal: ModalKind,
    state: GameState,
    cb: OverlayCallbacks,
  ): void {
    container.innerHTML = '';
    if (modal === 'none') {
      container.hidden = true;
      return;
    }
    container.hidden = false;

    const s = getStrings(state.locale);
    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) {
        cb.onUiClick();
        cb.onClose();
      }
    });

    const panel = document.createElement('div');
    panel.className = 'modal-panel pixel-frame';

    const header = document.createElement('div');
    header.className = 'modal-header';

    if (modal === 'settings') {
      const title = document.createElement('h2');
      title.className = 'modal-title';
      title.textContent = s.settings;
      header.appendChild(title);
    } else {
      const tabs = document.createElement('div');
      tabs.className = 'modal-tabs';

      const tabBooklet = document.createElement('button');
      tabBooklet.className = `px-btn ${modal === 'booklet' ? 'active' : ''}`;
      tabBooklet.textContent = s.tabBooklet;
      tabBooklet.onclick = () => {
        cb.onUiClick();
        this.activeShelfSlot = null;
        cb.onSelectTab('booklet');
      };

      const tabShelf = document.createElement('button');
      tabShelf.className = `px-btn ${modal === 'shelf' ? 'active' : ''}`;
      tabShelf.textContent = s.tabShelf;
      tabShelf.onclick = () => {
        cb.onUiClick();
        this.inspectedItem = null;
        cb.onSelectTab('shelf');
      };

      tabs.append(tabBooklet, tabShelf);
      header.appendChild(tabs);
    }

    const closeBtn = document.createElement('button');
    closeBtn.className = 'px-btn px-btn-danger';
    closeBtn.textContent = '✕';
    closeBtn.setAttribute('aria-label', s.close);
    closeBtn.onclick = () => {
      cb.onUiClick();
      this.inspectedItem = null;
      this.activeShelfSlot = null;
      cb.onClose();
    };
    header.appendChild(closeBtn);
    panel.appendChild(header);

    const body = document.createElement('div');
    body.className = 'modal-body';

    if (modal === 'booklet') {
      this.renderBookletBody(body, state, cb);
    } else if (modal === 'shelf') {
      this.renderShelfBody(body, state, cb);
    } else {
      this.renderSettingsBody(body, state, cb);
    }

    panel.appendChild(body);
    backdrop.appendChild(panel);
    container.appendChild(backdrop);
  }

  private renderBookletBody(body: HTMLElement, state: GameState, cb: OverlayCallbacks): void {
    const s = getStrings(state.locale);
    const machine = MACHINES.find((m) => m.id === this.selectedMachineId) ?? MACHINES[0];
    if (!machine) return;

    const selector = document.createElement('div');
    selector.className = 'pill-row';
    for (const m of MACHINES) {
      const prog = getMachineProgress(state, m);
      const btn = document.createElement('button');
      btn.className = `px-btn ${m.id === machine.id ? 'active' : ''}`;
      btn.textContent = `${m.code} ${pickLocaleText(m.title, state.locale)} (${prog.collected}/${prog.total})`;
      btn.onclick = () => {
        cb.onUiClick();
        this.selectedMachineId = m.id;
        this.inspectedItem = null;
        this.bookletPage = 0;
        this.bookletFilter = 'all';
        cb.onSelectBookletMachine(m.id);
      };
      selector.appendChild(btn);
    }
    const totalChip = document.createElement('span');
    totalChip.className = 'wallet-chip';
    totalChip.textContent = s.totalPullsLabel(state.totalPulls);
    selector.appendChild(totalChip);
    body.appendChild(selector);

    const prog = getMachineProgress(state, machine);
    const totalDrum = getMachineDrumTotal(machine);
    const totalWeight = machine.stockMode === 'random' ? getMachineTotalWeight(machine) : 0;

    const paper = document.createElement('div');
    paper.className = 'minibook-paper';

    const paperHead = document.createElement('div');
    paperHead.className = 'minibook-head';
    paperHead.innerHTML = `
      <div>
        <div class="minibook-maker">${pickLocaleText(machine.makerStamp, state.locale)}</div>
        <div class="minibook-name">${machine.code} ${pickLocaleText(machine.title, state.locale)}</div>
        <div class="minibook-sub">${pickLocaleText(machine.subtitle, state.locale)} · ¥${machine.priceYen}</div>
      </div>
      <div class="minibook-progress ${prog.complete ? 'done' : ''}">
        ${prog.complete ? s.completeStamp : `${prog.collected}/${prog.total}`}
      </div>
    `;
    paper.appendChild(paperHead);

    const isLargePool = machine.items.length > 48;
    let visibleItems = machine.items;

    if (isLargePool) {
      const counts: Record<Rarity, number> = { N: 0, R: 0, SR: 0, SECRET: 0 };
      for (const item of machine.items) {
        counts[item.rarity] += 1;
      }

      const controls = document.createElement('div');
      controls.className = 'booklet-controls';

      const filterRow = document.createElement('div');
      filterRow.className = 'pill-row';
      const filters: Array<{ key: 'all' | 'unlocked' | Rarity; label: string }> = [
        { key: 'all', label: s.bookletFilterAll(machine.items.length) },
        { key: 'unlocked', label: s.bookletFilterOwned(prog.collected) },
      ];
      for (const r of ['N', 'R', 'SR', 'SECRET'] as const) {
        if (counts[r] > 0) {
          filters.push({ key: r, label: `${s.rarityNames[r]} (${counts[r]})` });
        }
      }
      for (const f of filters) {
        const fBtn = document.createElement('button');
        fBtn.type = 'button';
        fBtn.className = `px-btn px-btn-small ${this.bookletFilter === f.key ? 'active' : ''}`;
        fBtn.textContent = f.label;
        fBtn.onclick = () => {
          cb.onUiClick();
          this.bookletFilter = f.key;
          this.bookletPage = 0;
          this.inspectedItem = null;
          cb.onSelectBookletMachine(machine.id);
        };
        filterRow.appendChild(fBtn);
      }

      const filtered = machine.items.filter((item) => {
        if (this.bookletFilter === 'all') return true;
        if (this.bookletFilter === 'unlocked') return Boolean(state.everObtained[item.id]);
        return item.rarity === this.bookletFilter;
      });
      const totalPages = Math.max(1, Math.ceil(filtered.length / BOOKLET_PAGE_SIZE));
      this.bookletPage = Math.max(0, Math.min(totalPages - 1, this.bookletPage));
      visibleItems = filtered.slice(
        this.bookletPage * BOOKLET_PAGE_SIZE,
        (this.bookletPage + 1) * BOOKLET_PAGE_SIZE,
      );

      const pager = document.createElement('div');
      pager.className = 'booklet-pager';
      const makePageBtn = (label: string, targetPage: number, disabled: boolean): HTMLButtonElement => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'px-btn px-btn-small';
        btn.textContent = label;
        btn.disabled = disabled;
        btn.onclick = () => {
          cb.onUiClick();
          this.bookletPage = targetPage;
          cb.onSelectBookletMachine(machine.id);
        };
        return btn;
      };
      const pageInfo = document.createElement('span');
      pageInfo.className = 'booklet-page-info';
      pageInfo.textContent = s.bookletPageInfo(this.bookletPage + 1, totalPages);
      pager.append(
        makePageBtn('«', 0, this.bookletPage === 0),
        makePageBtn('◀', this.bookletPage - 1, this.bookletPage === 0),
        pageInfo,
        makePageBtn('▶', this.bookletPage + 1, this.bookletPage >= totalPages - 1),
        makePageBtn('»', totalPages - 1, this.bookletPage >= totalPages - 1),
      );

      controls.append(filterRow, pager);
      paper.appendChild(controls);
    }

    if (visibleItems.length === 0) {
      const emptyMsg = document.createElement('div');
      emptyMsg.className = 'booklet-empty';
      emptyMsg.textContent = s.bookletEmptyFilter;
      paper.appendChild(emptyMsg);
    } else {
      const grid = document.createElement('div');
      grid.className = 'minibook-grid';

      for (const item of visibleItems) {
        const unlocked = Boolean(state.everObtained[item.id]);
        const owned = state.inventory[item.id] ?? 0;

        const card = document.createElement('button');
        card.type = 'button';
        card.className = `booklet-card rarity-${item.rarity.toLowerCase()} ${unlocked ? 'unlocked' : 'locked'}`;
        const img = document.createElement('img');
        img.className = 'pixel-img';
        img.src = getItemDataUrl(item.visual, !unlocked);
        img.alt = unlocked ? pickLocaleText(item.name, state.locale) : 'locked';

        const meta = document.createElement('div');
        meta.className = 'booklet-meta';
        const oddsText =
          machine.stockMode === 'random'
            ? (() => {
                const pct = totalWeight > 0 ? ((item.dropWeight ?? item.stockCount) / totalWeight) * 100 : 0;
                const pctStr = Number.isInteger(pct)
                  ? String(pct)
                  : pct >= 0.1
                    ? pct.toFixed(1)
                    : pct >= 0.01
                      ? pct.toFixed(3)
                      : pct.toFixed(4);
                return s.randomOdds(pctStr);
              })()
            : s.stockOdds(item.stockCount, totalDrum);
        meta.innerHTML = `
          <div class="booklet-top">
            <span class="stamp-no">${item.no}</span>
            <span class="rarity-chip rarity-${item.rarity.toLowerCase()}">${s.rarityNames[item.rarity]}</span>
          </div>
          <div class="booklet-item-name">${unlocked ? pickLocaleText(item.name, state.locale) : s.lockedName}</div>
          <div class="booklet-odds">${oddsText}${unlocked ? ` · ${s.ownedCount(owned)}` : ''}</div>
        `;

        card.append(img, meta);
        card.onclick = () => {
          if (!unlocked) return;
          cb.onUiClick();
          this.inspectedItem = { machine, item };
          cb.onSelectBookletMachine(machine.id);
        };
        grid.appendChild(card);
      }
      paper.appendChild(grid);
    }

    if (this.inspectedItem) {
      const { item } = this.inspectedItem;
      const detail = document.createElement('div');
      detail.className = 'inspect-bar';
      detail.innerHTML = `
        <img class="pixel-img inspect-img" src="${getItemDataUrl(item.visual, false)}" alt="" />
        <div>
          <div class="inspect-name">${item.no}. ${pickLocaleText(item.name, state.locale)} <span class="rarity-chip rarity-${item.rarity.toLowerCase()}">${s.rarityNames[item.rarity]}</span></div>
          <div class="inspect-flavor">${pickLocaleText(item.flavor, state.locale)}</div>
        </div>
      `;
      paper.appendChild(detail);
    }

    body.appendChild(paper);
  }

  private renderShelfBody(body: HTMLElement, state: GameState, cb: OverlayCallbacks): void {
    const s = getStrings(state.locale);

    const bgRow = document.createElement('div');
    bgRow.className = 'pill-row';
    const backdrops: ShelfBackdrop[] = ['wood', 'acrylic', 'crt_desk'];
    for (const bd of backdrops) {
      const btn = document.createElement('button');
      btn.className = `px-btn ${state.shelfBackdrop === bd ? 'active' : ''}`;
      btn.textContent = s.shelfBackdrops[bd];
      btn.onclick = () => {
        cb.onUiClick();
        cb.onSelectShelfBackdrop(bd);
      };
      bgRow.appendChild(btn);
    }
    body.appendChild(bgRow);

    const shelf = document.createElement('div');
    shelf.className = `shelf-stage shelf-${state.shelfBackdrop}`;

    state.shelfSlots.forEach((itemId, idx) => {
      const slotBtn = document.createElement('button');
      slotBtn.type = 'button';
      slotBtn.className = `shelf-slot ${this.activeShelfSlot === idx ? 'selected' : ''}`;
      const found = itemId ? findItemAcrossMachines(itemId) : undefined;
      if (found) {
        const img = document.createElement('img');
        img.className = 'pixel-img shelf-toy';
        img.src = getItemDataUrl(found.item.visual, false);
        img.alt = pickLocaleText(found.item.name, state.locale);
        const cap = document.createElement('span');
        cap.className = 'shelf-cap';
        cap.textContent = pickLocaleText(found.item.name, state.locale);
        slotBtn.append(img, cap);
      } else {
        const empty = document.createElement('span');
        empty.className = 'shelf-empty';
        empty.textContent = s.shelfEmpty;
        slotBtn.appendChild(empty);
      }
      slotBtn.onclick = () => {
        cb.onUiClick();
        this.activeShelfSlot = this.activeShelfSlot === idx ? null : idx;
        cb.onSelectTab('shelf');
      };
      shelf.appendChild(slotBtn);
    });
    body.appendChild(shelf);

    if (this.activeShelfSlot !== null) {
      const picker = document.createElement('div');
      picker.className = 'shelf-picker';
      const head = document.createElement('div');
      head.className = 'picker-head';
      head.textContent = `${s.shelfPickTitle} (#${this.activeShelfSlot + 1})`;
      const clearBtn = document.createElement('button');
      clearBtn.className = 'px-btn px-btn-small';
      clearBtn.textContent = s.shelfClearSlot;
      clearBtn.onclick = () => {
        cb.onUiClick();
        const slotIdx = this.activeShelfSlot!;
        this.activeShelfSlot = null;
        cb.onAssignShelfSlot(slotIdx, null);
      };
      head.appendChild(clearBtn);
      picker.appendChild(head);

      const ownedItems: Array<{ machine: MachineDefinition; item: CapsuleItemDefinition }> = [];
      for (const m of MACHINES) {
        for (const it of m.items) {
          if ((state.inventory[it.id] ?? 0) > 0) {
            ownedItems.push({ machine: m, item: it });
          }
        }
      }

      if (ownedItems.length === 0) {
        const msg = document.createElement('div');
        msg.className = 'picker-empty';
        msg.textContent = s.noOwnedForShelf;
        picker.appendChild(msg);
      } else {
        const pGrid = document.createElement('div');
        pGrid.className = 'picker-grid';
        for (const entry of ownedItems) {
          const btn = document.createElement('button');
          btn.className = 'picker-item';
          btn.innerHTML = `
            <img class="pixel-img" src="${getItemDataUrl(entry.item.visual, false)}" alt="" />
            <span>${pickLocaleText(entry.item.name, state.locale)}</span>
          `;
          btn.onclick = () => {
            cb.onUiClick();
            const slotIdx = this.activeShelfSlot!;
            this.activeShelfSlot = null;
            cb.onAssignShelfSlot(slotIdx, entry.item.id);
          };
          pGrid.appendChild(btn);
        }
        picker.appendChild(pGrid);
      }
      body.appendChild(picker);
    }
  }

  private renderSettingsBody(body: HTMLElement, state: GameState, cb: OverlayCallbacks): void {
    const s = getStrings(state.locale);

    const addGroup = (label: string, content: HTMLElement): void => {
      const row = document.createElement('div');
      row.className = 'setting-group';
      const lbl = document.createElement('div');
      lbl.className = 'setting-label';
      lbl.textContent = label;
      row.append(lbl, content);
      body.appendChild(row);
    };

    // Language + Free Play
    const langRow = document.createElement('div');
    langRow.className = 'pill-row';
    const langBtn = document.createElement('button');
    langBtn.className = 'px-btn active';
    langBtn.textContent = `${state.locale === 'ja' ? '日本語' : '繁體中文'} → ${s.langToggle}`;
    langBtn.onclick = () => {
      cb.onUiClick();
      cb.onToggleLocale();
    };
    const fpBtn = document.createElement('button');
    fpBtn.className = `px-btn ${state.freePlay ? 'px-btn-gold active' : ''}`;
    fpBtn.textContent = state.freePlay ? s.freePlayOn : s.freePlayOff;
    fpBtn.onclick = () => {
      cb.onUiClick();
      cb.onToggleFreePlay();
    };
    langRow.append(langBtn, fpBtn);
    addGroup(s.langModeGroup, langRow);

    // Time-of-day selector (6 Den Den Town moods locked to 1992 Golden era)
    const weatherRow = document.createElement('div');
    weatherRow.className = 'pill-row';
    for (const id of WEATHER_LIST) {
      const btn = document.createElement('button');
      btn.className = `px-btn ${state.weather === id ? 'active' : ''}`;
      btn.textContent = pickLocaleText(WEATHERS[id].label, state.locale);
      btn.onclick = () => {
        cb.onUiClick();
        cb.onSetWeather(id);
      };
      weatherRow.appendChild(btn);
    }
    addGroup(s.weatherLabel, weatherRow);

    // CRT Mode
    const crtRow = document.createElement('div');
    crtRow.className = 'pill-row';
    const crtList: CrtMode[] = ['raw', 'trinitron', 'astro'];
    for (const mode of crtList) {
      const btn = document.createElement('button');
      btn.className = `px-btn ${state.crtMode === mode ? 'active' : ''}`;
      btn.textContent = s.crtNames[mode];
      btn.onclick = () => {
        cb.onUiClick();
        cb.onSetCrt(mode);
      };
      crtRow.appendChild(btn);
    }
    addGroup(s.crtLabel, crtRow);

    // Audio toggles
    const audioRow = document.createElement('div');
    audioRow.className = 'pill-row';
    const sfxBtn = document.createElement('button');
    sfxBtn.className = `px-btn ${state.sfxEnabled ? 'active' : ''}`;
    sfxBtn.textContent = `${s.sfxLabel}：${state.sfxEnabled ? s.toggleOn : s.toggleOff}`;
    sfxBtn.onclick = () => cb.onToggleSfx();
    const bgmBtn = document.createElement('button');
    bgmBtn.className = `px-btn ${state.bgmEnabled ? 'active' : ''}`;
    bgmBtn.textContent = `${s.bgmLabel}：${state.bgmEnabled ? s.toggleOn : s.toggleOff}`;
    bgmBtn.onclick = () => cb.onToggleBgm();
    audioRow.append(sfxBtn, bgmBtn);
    addGroup(s.audioLabel, audioRow);

    // SRAM Export / Import / Reset
    const sramRow = document.createElement('div');
    sramRow.className = 'pill-row';
    const expBtn = document.createElement('button');
    expBtn.className = 'px-btn';
    expBtn.textContent = s.exportSave;
    expBtn.onclick = () => {
      cb.onUiClick();
      cb.onExportSave();
    };

    const impLabel = document.createElement('label');
    impLabel.className = 'px-btn';
    impLabel.textContent = s.importSave;
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'application/json';
    fileInput.hidden = true;
    fileInput.onchange = () => {
      const file = fileInput.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          cb.onImportSave(reader.result);
        }
      };
      reader.readAsText(file);
    };
    impLabel.appendChild(fileInput);

    const resetBtn = document.createElement('button');
    resetBtn.className = 'px-btn px-btn-danger';
    resetBtn.textContent = s.resetSave;
    resetBtn.onclick = () => {
      if (window.confirm(s.resetConfirm)) {
        cb.onUiClick();
        cb.onResetSave();
      }
    };
    sramRow.append(expBtn, impLabel, resetBtn);
    addGroup(s.saveGroup, sramRow);
  }
}
