
import { createClient } from "@supabase/supabase-js";

export const supabase = createClient(
  "https://supabase.co",
  "sb_publishable_X2DJHNM6D9BTgsCRWSYaBA_eK3AIKD1"
);
  async getSettings() {
    const id = await uid();
    let { data } = await supabase
      .from("settings")
      .select("*")
      .eq("user_id", id)
      .maybeSingle();
    if (!data) {
      const inserted = await supabase
        .from("settings")
        .insert({ user_id: id, target_nox: 160, photo_ban_mode: true })
        .select()
        .single();
      data = inserted.data;
    }
    return {
      myColor: data?.my_color ?? null,
      shiftTeam: data?.shift_team ?? null,
      targetNox: data?.target_nox ?? 160,
      photoBanMode: data?.photo_ban_mode ?? true,
      baselineNox: data?.baseline_nox ?? null,
      flueGasPerTds: data?.flue_gas_per_tds ?? 6000,
      noxValueSekPerKg: data?.nox_value_sek_per_kg ?? 0,
      showEconomy: data?.show_economy ?? true,
      greenLogCount: data?.green_log_count ?? 0,
      headsUpCount: data?.heads_up_count ?? 0,
    };
  },

  async saveOnboarding(input: any) {
    const id = await uid();
    const { error } = await supabase.from("settings").upsert({
      user_id: id,
      my_color: input.myColor,
      shift_team: input.shiftTeam,
    });
    if (error) throw error;
    return this.getSettings();
  },

  async setMyColor(input: { color: string }) {
    const id = await uid();
    await supabase
      .from("settings")
      .upsert({ user_id: id, my_color: input.color });
    return this.getSettings();
  },

  async setShiftTeam(input: { shiftTeam: string }) {
    const id = await uid();
    await supabase
      .from("settings")
      .upsert({ user_id: id, shift_team: input.shiftTeam });
    return this.getSettings();
  },

  async setNoxTarget(input: { targetNox: number | null }) {
    const id = await uid();
    await supabase
      .from("settings")
      .upsert({ user_id: id, target_nox: input.targetNox });
    return this.getSettings();
  },

  async setPhotoBanMode(input: { enabled: boolean }) {
    const id = await uid();
    await supabase
      .from("settings")
      .upsert({ user_id: id, photo_ban_mode: input.enabled });
    return this.getSettings();
  },

  async setMiljoSettings(input: any) {
    const id = await uid();
    await supabase.from("settings").upsert({
      user_id: id,
      baseline_nox: input.baselineNox,
      flue_gas_per_tds: input.flueGasPerTds,
      nox_value_sek_per_kg: input.noxValueSekPerKg,
      show_economy: input.showEconomy,
    });
    return this.getSettings();
  },

  async recordGreenLog() {
    const cur = await this.getSettings();
    const id = await uid();
    await supabase
      .from("settings")
      .upsert({ user_id: id, green_log_count: (cur.greenLogCount ?? 0) + 1 });
    return this.getSettings();
  },

  async recordHeadsUpCheck() {
    const cur = await this.getSettings();
    const id = await uid();
    await supabase
      .from("settings")
      .upsert({ user_id: id, heads_up_count: (cur.headsUpCount ?? 0) + 1 });
    return this.getSettings();
  },

  async exportBackup() {
    const [settings, entries, readings, shifts, driftNotices, lockoutSheets] =
      await Promise.all([
        this.getSettings(),
        this.listEntries(),
        this.listReadings(),
        this.listShifts(),
        this.listDriftNotices(),
        this.listLockoutSheets(),
      ]);
    return {
      exportedAt: new Date().toISOString(),
      app: "EasyOp",
      settings,
      entries,
      readings,
      shifts,
      driftNotices,
      lockoutSheets,
    };
  },

  async clearAllData() {
    const id = await uid();
    await Promise.all([
      supabase.from("trim_entries").delete().eq("user_id", id),
      supabase.from("nox_readings").delete().eq("user_id", id),
      supabase.from("shifts").delete().eq("user_id", id),
      supabase.from("drift_notices").delete().eq("user_id", id),
      supabase.from("lockout_sheets").delete().eq("user_id", id),
    ]);
    return { ok: true };
  },

  async listDriftNotices() {
    const id = await uid();
    const { data, error } = await supabase
      .from("drift_notices")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return (data ?? []).map((r: any) => ({
      ...r,
      isOwn: r.user_id === id,
      shiftTeam: r.shift_team,
      positionNumber: r.position_number,
      photoPaths: r.photo_paths ?? [],
      createdAt: r.created_at,
    }));
  },

  async addDriftNotice(input: any) {
    const id = await uid();
    const { data, error } = await supabase
      .from("drift_notices")
      .insert({
        user_id: id,
        shift_team: input.shiftTeam ?? null,
        position_number: input.positionNumber ?? null,
        description: input.description,
        category: input.category ?? "Panna / NOx",
        photo_paths: [],
      })
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async resolveDriftNotice(input: { id: number }) {
    const { error } = await supabase
      .from("drift_notices")
      .delete()
      .eq("id", input.id);
    if (error) throw error;
    return { ok: true };
  },

  async listLockoutSheets() {
    const id = await uid();
    const { data, error } = await supabase
      .from("lockout_sheets")
      .select("*, lockout_items(*)")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return (data ?? []).map((s: any) => ({
      id: s.id,
      isOwn: s.user_id === id,
      title: s.title,
      department: s.department,
      sheetDate: s.sheet_date,
      idNr: s.id_nr,
      sharedTeams: s.shared_teams ?? [],
      specialRisks: s.special_risks,
      otherInfo: s.other_info,
      drainage: s.drainage,
      confinedSpace: s.confined_space,
      gasMeasurement: s.gas_measurement,
      exClass: s.ex_class,
      note: s.note,
      createdAt: s.created_at,
      items: (s.lockout_items ?? []).map((it: any) => ({
        id: it.id,
        label: it.label,
        locked: it.locked,
        testStarted: it.test_started,
        unlocked: it.unlocked,
        restored: it.restored,
        broken: it.broken,
        lockCardId: it.lock_card_id,
      })),
    }));
  },

  async createLockoutSheet(input: any) {
    const id = await uid();
    const { data: sheet, error } = await supabase
      .from("lockout_sheets")
      .insert({
        user_id: id,
        title: input.title ?? "Ny låslista",
        department: input.department ?? null,
        sheet_date: input.sheetDate ?? new Date().toISOString().slice(0, 10),
        id_nr: input.idNr ?? null,
        shared_teams: input.sharedTeams ?? [],
        special_risks: input.specialRisks ?? null,
        other_info: input.otherInfo ?? null,
        drainage: Boolean(input.drainage),
        confined_space: Boolean(input.confinedSpace),
        gas_measurement: Boolean(input.gasMeasurement),
        ex_class: Boolean(input.exClass),
        note: input.note ?? null,
      })
      .select()
      .single();
    if (error) throw error;
    if (Array.isArray(input.items) && input.items.length > 0) {
      await supabase.from("lockout_items").insert(
        input.items.map((it: any) => ({
          sheet_id: sheet.id,
          label: typeof it === "string" ? it : it.label,
          locked: Boolean(it.locked),
          test_started: Boolean(it.testStarted),
          unlocked: Boolean(it.unlocked),
          restored: Boolean(it.restored),
          broken: Boolean(it.broken),
          lock_card_id: it.lockCardId ?? null,
        })),
      );
    }
    return sheet;
  },

  async updateLockoutSheet(input: any) {
    const patch: any = {};
    if ("title" in input) patch.title = input.title;
    if ("department" in input) patch.department = input.department;
    if ("sheetDate" in input) patch.sheet_date = input.sheetDate;
    if ("idNr" in input) patch.id_nr = input.idNr;
    if ("sharedTeams" in input) patch.shared_teams = input.sharedTeams;
    if ("specialRisks" in input) patch.special_risks = input.specialRisks;
    if ("otherInfo" in input) patch.other_info = input.otherInfo;
    if ("drainage" in input) patch.drainage = input.drainage;
    if ("confinedSpace" in input) patch.confined_space = input.confinedSpace;
    if ("gasMeasurement" in input) patch.gas_measurement = input.gasMeasurement;
    if ("exClass" in input) patch.ex_class = input.exClass;
    if ("note" in input) patch.note = input.note;
    if (Object.keys(patch).length > 0) {
      await supabase.from("lockout_sheets").update(patch).eq("id", input.id);
    }
    if (Array.isArray(input.items)) {
      await supabase.from("lockout_items").delete().eq("sheet_id", input.id);
      if (input.items.length > 0) {
        await supabase.from("lockout_items").insert(
          input.items.map((it: any) => ({
            sheet_id: input.id,
            label: it.label,
            locked: Boolean(it.locked),
            test_started: Boolean(it.testStarted),
            unlocked: Boolean(it.unlocked),
            restored: Boolean(it.restored),
            broken: Boolean(it.broken),
            lock_card_id: it.lockCardId ?? null,
          })),
        );
      }
    }
    return { ok: true };
  },

  async deleteLockoutSheet(input: { id: number }) {
    const { error } = await supabase
      .from("lockout_sheets")
      .delete()
      .eq("id", input.id);
    if (error) throw error;
    return { ok: true };
  },

  async setLockoutSharedTeams(input: { id: number; sharedTeams: string[] }) {
    const { error } = await supabase
      .from("lockout_sheets")
      .update({ shared_teams: input.sharedTeams })
      .eq("id", input.id);
    if (error) throw error;
    return { ok: true };
  },

  async getQuiz() {
    const id = await uid();
    let { data: st } = await supabase
      .from("quiz_state")
      .select("*")
      .eq("user_id", id)
      .maybeSingle();
    if (!st) {
      const ins = await supabase
        .from("quiz_state")
        .insert({ user_id: id })
        .select()
        .single();
      st = ins.data;
    }
