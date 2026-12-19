
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://usiyflahdqehdmjuejto.supabase.co";

const SUPABASE_KEY = "sb_publishable_X2DJHNM6D9BTgsCRWSYaBA_eK3AIKD1";

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function uid(): Promise<string> {
  const { data } = await supabase.auth.getUser();
  if (!data.user) throw new Error("Ej inloggad");
  return data.user.id;
}

const DEFAULT_QUIZ = [
  {
    id: 1,
    question: "Vad är den främsta orsaken till termisk NOx i en sodapanna?",
    options: [
      "Hög förbränningstemperatur i kombination med överskottsluft",
      "För låg temperatur i smältbädden",
      "För hög torrhalt på svartluten",
      "För lågt matarpumpstryck",
    ],
    correctIndex: 0,
        explanation: "Termisk NOx bildas när temperaturen överstiger ca 1 300 °C och det finns gott om syre (O₂) i zonen.",
    source: "built-in" as const,
  },

     {
    id: 2,
    question: "Vad menas med carryover i en sodapanna?",
    options: [
      "Att smälta rinner över kanten vid smältrännorna",
      "Att oförbrända lutpartiklar och aska följer med uppåt och riskerar att sätta igen överhettarna",
      "Att tertiärluften tar över lufttillförseln från primärluften",
      "Att matarvatten förs över från ångdomen till sotblåsarna",
    ],
    correctIndex: 1,
    explanation: "Carryover innebär att oförbrända eller delvis förbrända lutpartiklar och kondenserad aska rycks med av rökgaserna upp i pannan, vilket bygger beläggningar och riskerar att sätta igen överhettarna.",
    source: "built-in" as const,
  },


  {
    id: 3,
    question: "Vad händer ofta med CO (kolmonoxid) om man stryper luften för hårt för att pressa ner NOx?",
    options: [
      "CO sjunker alltid parallellt med NOx",
      "CO kan stiga kraftigt på grund av ofullständig förbränning",
      "CO påverkas aldrig av luftfördelningen",
      "CO omvandlas direkt till svaveldioxid",
    ],
    correctIndex: 1,
    explanation: "Att sänka O₂ eller tertiärluft kan sänka NOx, men driver du det för långt stiger CO – håll alltid koll på balansen mellan NOx och CO.",
    source: "built-in" as const,
  },
  {
    id: 4,
    question: "Vad är den allra farligaste risken i en sodapanna som kan orsaka en smält-vattenexplosion?",
    options: [
      "För låg luttemperatur före förvärmaren",
      "Vatten eller utspädd lut (< 58 % TS) som kommer i kontakt med smältbädden",
      "För högt drag i elfiltret",
      "Att sotblåsningen körs i fel ordning",
    ],
    correctIndex: 1,
    explanation: "När vatten kommer i kontakt med 800 °C smälta förångas det blixtsnabbt med enorm kraft – följ alltid nödtömningsrutinerna vid misstänkt läckage.",
    source: "built-in" as const,
  },
];

export const api = {
  async listEntries() {
    const id = await uid();
    const { data, error } = await supabase.from("trim_entries").select("*").order("occurred_at", { ascending: false });
    if (error) throw error;
   return { entries: (data ?? []).map((r: any) => ({

      ...r,
      operator: ["start","me","other"].includes(r.operator) ? r.operator : r.user_id === id ? "me" : "other",
      shiftTeam: r.shift_team,
      noxBefore: r.nox_before,
      noxAfter: r.nox_after,
      loadPct: r.load_pct,
      loadTsd: r.load_tsd,
      liquorTsPct: r.liquor_ts_pct,
      liquorTemp: r.liquor_temp,
      espNorthO2: r.esp_north_o2,
      espNorthCo: r.esp_north_co,
      espMidO2: r.esp_mid_o2,
      espMidCo: r.esp_mid_co,
      espSouthO2: r.esp_south_o2,
      espSouthCo: r.esp_south_co,
      oilActive: r.oil_active,
      occurredAt: r.occurred_at,
      createdAt: r.created_at,
        })) };


  },

  async addEntry(input: any) {
    const id = await uid();
    const { data, error } = await supabase.from("trim_entries").insert({
      user_id: id,
      shift_team: input.shiftTeam ?? null,
      operator: input.operator ?? "me",
      change: input.change,
      nox_before: input.noxBefore,
      nox_after: input.noxAfter ?? null,
      unit: input.unit ?? "mg/Nm³",
      o2: input.o2 ?? null,
      load_pct: input.loadPct ?? null,
      load_tsd: input.loadTsd ?? null,
      liquor_ts_pct: input.liquorTsPct ?? null,
      liquor_temp: input.liquorTemp ?? null,
      esp_north_o2: input.espNorthO2 ?? null,
      esp_north_co: input.espNorthCo ?? null,
      esp_mid_o2: input.espMidO2 ?? null,
      esp_mid_co: input.espMidCo ?? null,
      esp_south_o2: input.espSouthO2 ?? null,
      esp_south_co: input.espSouthCo ?? null,
      oil_active: Boolean(input.oilActive),
      load: input.load ?? null,
      note: input.note ?? null,
      occurred_at: input.occurredAt,
    }).select().single();
    if (error) throw error;
    return data;
  },

  async updateEntry(input: any) {
    const patch: any = {};
    if ("noxAfter" in input) patch.nox_after = input.noxAfter;
    if ("noxBefore" in input) patch.nox_before = input.noxBefore;
    if ("change" in input) patch.change = input.change;
    if ("note" in input) patch.note = input.note;
    if ("shiftTeam" in input) patch.shift_team = input.shiftTeam;
    if ("operator" in input) patch.operator = input.operator;
    if ("unit" in input) patch.unit = input.unit;
    if ("o2" in input) patch.o2 = input.o2;
    if ("loadPct" in input) patch.load_pct = input.loadPct;
    if ("loadTsd" in input) patch.load_tsd = input.loadTsd;
    if ("liquorTsPct" in input) patch.liquor_ts_pct = input.liquorTsPct;
    if ("liquorTemp" in input) patch.liquor_temp = input.liquorTemp;
    if ("espNorthO2" in input) patch.esp_north_o2 = input.espNorthO2;
    if ("espNorthCo" in input) patch.esp_north_co = input.espNorthCo;
    if ("espMidO2" in input) patch.esp_mid_o2 = input.espMidO2;
    if ("espMidCo" in input) patch.esp_mid_co = input.espMidCo;
    if ("espSouthO2" in input) patch.esp_south_o2 = input.espSouthO2;
    if ("espSouthCo" in input) patch.esp_south_co = input.espSouthCo;
    if ("oilActive" in input) patch.oil_active = Boolean(input.oilActive);
    if ("load" in input) patch.load = input.load;
    if ("occurredAt" in input) patch.occurred_at = input.occurredAt;
    const { data, error } = await supabase.from("trim_entries").update(patch).eq("id", input.id).select().single();
    if (error) throw error;
    return data;
  },

  async deleteEntry(input: { id: number }) {
    const { error } = await supabase.from("trim_entries").delete().eq("id", input.id);
    if (error) throw error;
    return { ok: true };
  },

  async listReadings() {
    const id = await uid();
    const { data, error } = await supabase.from("nox_readings").select("*").order("occurred_at", { ascending: true });
    if (error) throw error;
        return { readings: (data ?? []).map((r: any) => ({

      ...r,
      operator: ["start","me","other"].includes(r.operator) ? r.operator : r.user_id === id ? "me" : "other",
      shiftTeam: r.shift_team,
      noxValue: r.nox_value,
      loadPct: r.load_pct,
      loadTsd: r.load_tsd,
      liquorTsPct: r.liquor_ts_pct,
      liquorTemp: r.liquor_temp,
      espNorthO2: r.esp_north_o2,
      espNorthCo: r.esp_north_co,
      espMidO2: r.esp_mid_o2,
      espMidCo: r.esp_mid_co,
      espSouthO2: r.esp_south_o2,
      espSouthCo: r.esp_south_co,
      oilActive: r.oil_active,
      occurredAt: r.occurred_at,
      createdAt: r.created_at,
      })) };

  },

  async addReading(input: any) {
    const id = await uid();
    const { data, error } = await supabase.from("nox_readings").insert({
      user_id: id,
      shift_team: input.shiftTeam ?? null,
      operator: input.operator ?? "me",
      nox_value: input.noxValue,
      unit: input.unit ?? "mg/Nm³",
      o2: input.o2 ?? null,
      load_pct: input.loadPct ?? null,
      load_tsd: input.loadTsd ?? null,
      liquor_ts_pct: input.liquorTsPct ?? null,
      liquor_temp: input.liquorTemp ?? null,
      esp_north_o2: input.espNorthO2 ?? null,
      esp_north_co: input.espNorthCo ?? null,
      esp_mid_o2: input.espMidO2 ?? null,
      esp_mid_co: input.espMidCo ?? null,
      esp_south_o2: input.espSouthO2 ?? null,
      esp_south_co: input.espSouthCo ?? null,
      oil_active: Boolean(input.oilActive),
      note: input.note ?? null,
      occurred_at: input.occurredAt,
    }).select().single();
    if (error) throw error;
    return data;
  },

  async updateReading(input: any) {
    const patch: any = {};
    if ("noxValue" in input) patch.nox_value = input.noxValue;
    if ("note" in input) patch.note = input.note;
    if ("occurredAt" in input) patch.occurred_at = input.occurredAt;
    if ("operator" in input) patch.operator = input.operator;
    if ("shiftTeam" in input) patch.shift_team = input.shiftTeam;
    if ("unit" in input) patch.unit = input.unit;
    if ("o2" in input) patch.o2 = input.o2;
    if ("loadPct" in input) patch.load_pct = input.loadPct;
    if ("loadTsd" in input) patch.load_tsd = input.loadTsd;
    if ("liquorTsPct" in input) patch.liquor_ts_pct = input.liquorTsPct;
    if ("liquorTemp" in input) patch.liquor_temp = input.liquorTemp;
    if ("espNorthO2" in input) patch.esp_north_o2 = input.espNorthO2;
    if ("espNorthCo" in input) patch.esp_north_co = input.espNorthCo;
    if ("espMidO2" in input) patch.esp_mid_o2 = input.espMidO2;
    if ("espMidCo" in input) patch.esp_mid_co = input.espMidCo;
    if ("espSouthO2" in input) patch.esp_south_o2 = input.espSouthO2;
    if ("espSouthCo" in input) patch.esp_south_co = input.espSouthCo;
    if ("oilActive" in input) patch.oil_active = Boolean(input.oilActive);
    const { data, error } = await supabase.from("nox_readings").update(patch).eq("id", input.id).select().single();
    if (error) throw error;
    return data;
  },

  async deleteReading(input: { id: number }) {
    const { error } = await supabase.from("nox_readings").delete().eq("id", input.id);
    if (error) throw error;
    return { ok: true };
  },

  async listShifts() {
    const id = await uid();
    const { data, error } = await supabase.from("shifts").select("*").order("start_at", { ascending: false });
    if (error) throw error;
      return { shifts: (data ?? []).map((r: any) => ({

      ...r,
      firstOperator: r.user_id === id ? r.first_operator : "other",
      shiftTeam: r.shift_team,
      startNox: r.start_nox,
      startAt: r.start_at,
         })) };


  },

  async addShift(input: any) {
    const id = await uid();
    const { data, error } = await supabase.from("shifts").insert({
      user_id: id,
      shift_team: input.shiftTeam ?? null,
      first_operator: input.firstOperator ?? "me",
      start_nox: input.startNox ?? null,
      unit: input.unit ?? "mg/Nm³",
      start_at: input.startAt,
      note: input.note ?? null,
    }).select().single();
    if (error) throw error;
    // Kurvan byggs av nox_readings, så startvärdet läggs även som
    // avläsning vid passets start med förste operatören — annars
    // syns pass-start-NOx aldrig på kurvan.
    if (input.startNox != null && input.startNox !== "") {
      const { error: readingError } = await supabase.from("nox_readings").insert({
        user_id: id,
        shift_team: input.shiftTeam ?? null,
        operator: input.firstOperator ?? "me",
        nox_value: input.startNox,
        unit: input.unit ?? "mg/Nm³",
        note: "Pass-start",
        occurred_at: input.startAt,
      });
      if (readingError) throw readingError;
    }
    return data;
  },

  async deleteShift(input: { id: number }) {
    const { error } = await supabase.from("shifts").delete().eq("id", input.id);
    if (error) throw error;
    return { ok: true };
  },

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
        .insert({ user_id: id, target_nox: 160 })
        .select("*")
        .single();
      data = inserted.data;
    }

    
  
          const targetVal = data?.target_nox != null ? Number(data.target_nox) : 160;
    return {
      ...data,
      my_color: data?.my_color ?? null,
      shift_team: data?.shift_team ?? null,
      target_nox: targetVal,
      photo_ban_mode: data?.photo_ban_mode ?? true,
      baseline_nox: data?.baseline_nox != null ? Number(data.baseline_nox) : null,
      flue_gas_per_tds: data?.flue_gas_per_tds != null ? Number(data.flue_gas_per_tds) : 6000,
      nox_value_sek_per_kg: data?.nox_value_sek_per_kg != null ? Number(data.nox_value_sek_per_kg) : 0,
      show_economy: data?.show_economy ?? true,
      green_log_count: data?.green_log_count ?? 0,
      heads_up_count: data?.heads_up_count ?? 0,
      myColor: data?.my_color ?? null,
      shiftTeam: data?.shift_team ?? null,
      targetNox: targetVal,
      photoBanMode: data?.photo_ban_mode ?? true,
      baselineNox: data?.baseline_nox != null ? Number(data.baseline_nox) : null,
      flueGasPerTds: data?.flue_gas_per_tds != null ? Number(data.flue_gas_per_tds) : 6000,
      noxValueSekPerKg: data?.nox_value_sek_per_kg != null ? Number(data.nox_value_sek_per_kg) : 0,
      showEconomy: data?.show_economy ?? true,
      greenLogCount: data?.green_log_count ?? 0,
      headsUpCount: data?.heads_up_count ?? 0,
    };

  },

    async saveOnboarding(input: any) {
    const id = await uid();
    await this.getSettings();
    const { error } = await supabase
      .from("settings")
      .update({
        my_color: input.myColor ?? input.color ?? null,
        shift_team: input.shiftTeam ?? input.team ?? null,
        target_nox: Number(input.targetNox ?? input.noxTarget ?? input.target ?? 160),
      })
      .eq("user_id", id);
    if (error) console.error("saveOnboarding:", error);
    return this.getSettings();
  },

  async setMyColor(input: any) {
    const id = await uid();
    await this.getSettings();
    await supabase
      .from("settings")
      .update({ my_color: input.color ?? input.myColor })
      .eq("user_id", id);
    return this.getSettings();
  },

  async setShiftTeam(input: any) {
    const id = await uid();
    await this.getSettings();
    await supabase
      .from("settings")
      .update({ shift_team: input.shiftTeam ?? input.team ?? null })
      .eq("user_id", id);
    return this.getSettings();
  },

  async setNoxTarget(input: any) {
    const id = await uid();
    await this.getSettings();
    const val = Number(input.targetNox ?? input.noxTarget ?? input.target ?? 160);
    const { error } = await supabase
      .from("settings")
      .update({ target_nox: val })
      .eq("user_id", id);
    if (error) console.error("setNoxTarget:", error);
    return this.getSettings();
  },
  async setPhotoBanMode(input: { enabled: boolean }) {

    const id = await uid();
    await supabase.from("settings").upsert({ user_id: id, photo_ban_mode: input.enabled });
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
    await supabase.from("settings").upsert({ user_id: id, green_log_count: (cur.greenLogCount ?? 0) + 1 });
    return this.getSettings();
  },

  async recordHeadsUpCheck() {
    const cur = await this.getSettings();
    const id = await uid();
    await supabase.from("settings").upsert({ user_id: id, heads_up_count: (cur.headsUpCount ?? 0) + 1 });
    return this.getSettings();
  },

  async exportBackup() {
    const [settings, entries, readings, shifts, driftNotices, lockoutSheets] = await Promise.all([
      this.getSettings(),
      this.listEntries(),
      this.listReadings(),
      this.listShifts(),
      this.listDriftNotices(),
      this.listLockoutSheets(),
    ]);
    return { exportedAt: new Date().toISOString(), app: "EasyOp", settings, entries, readings, shifts, driftNotices, lockoutSheets };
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
    const { data, error } = await supabase.from("drift_notices").select("*").order("created_at", { ascending: false });
    if (error) throw error;
  
 return { notices: (data ?? []).map((r: any) => ({

      ...r,
      isOwn: r.user_id === id,
      shiftTeam: r.shift_team,
      positionNumber: r.position_number,
      photoPaths: r.photo_paths ?? [],
       photo_urls: r.photo_urls ?? [],

      })) };


  },

  async addDriftNotice(input: any) {
    const id = await uid();
        const getVal = (k1: string, k2?: string) =>
      input instanceof FormData
        ? (input.get(k1) ?? (k2 ? input.get(k2) : null))
        : (input[k1] ?? (k2 ? input[k2] : null));
    const rawShift = Array.isArray(input.shiftTeams)
      ? input.shiftTeams.join(", ")
      : (getVal("shiftTeam", "shift_team") ?? null);
       const toDataUrl = async (p: any): Promise<string | null> => {
      if (!p) return null;
      if (typeof p === "string" && p.startsWith("data:")) return p;
      if (typeof p.dataUrl === "string") return p.dataUrl;
      const b64 = p.dataBase64 ?? p.base64 ?? p.data;
      if (typeof b64 === "string" && b64.length > 0) {
        return b64.startsWith("data:") ? b64 : `data:${p.mimeType || "image/jpeg"};base64,${b64}`;
      }
      const blob: Blob | null =
        p instanceof Blob ? p : p.file instanceof Blob ? p.file : null;
      const srcBlob =
        blob ??
        (typeof p.previewUrl === "string" && p.previewUrl.startsWith("blob:")
          ? await fetch(p.previewUrl).then((r) => r.blob()).catch(() => null)
          : null);
      if (!srcBlob) return null;
      return await new Promise<string | null>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : null);
        reader.onerror = () => resolve(null);
        reader.readAsDataURL(srcBlob);
      });
    };
    const photoUrls = Array.isArray(input?.photos)
      ? (await Promise.all(input.photos.map(toDataUrl))).filter((u): u is string => Boolean(u))
      : [];

    const { data, error } = await supabase.from("drift_notices").insert({
      user_id: id,
      shift_team: rawShift ? String(rawShift) : null,
      position_number: getVal("positionNumber", "position_number") ? String(getVal("positionNumber", "position_number")) : null,
      description: (() => {
        const obj = input instanceof FormData ? Object.fromEntries(input.entries()) : (input || {});
        const val = obj.description ?? obj.text ?? obj.body ?? obj.note ?? obj.content ?? obj.message ??
          Object.entries(obj).find(([k, v]) => typeof v === "string" && v.trim() && !["positionNumber", "position_number", "shiftTeam", "shift_team", "category"].includes(k))?.[1];
        return typeof val === "string" && val.trim() ? val.trim() : "Driftnotis";
      })(),
      category: String(getVal("category") ?? "Panna / NOx"),
      photo_paths: [],
      photo_urls: photoUrls,


    }).select().single();

    
   
    if (error) throw error;
      
    const mapped = {

      ...data,
      isOwn: true,
      shiftTeam: data.shift_team,
      positionNumber: data.position_number,
      photoPaths: data.photo_paths ?? [],
                photo_urls: data.photo_urls ?? [],


    };
    return { ...mapped, notice: mapped };
  },


  async resolveDriftNotice(input: { id: number }) {
    const { error } = await supabase.from("drift_notices").delete().eq("id", input.id);
    if (error) throw error;
    return { ok: true };
  },

  async listLockoutSheets() {
    const id = await uid();
    const { data, error } = await supabase.from("lockout_sheets").select("*, lockout_items(*)").order("created_at", { ascending: false });
    if (error) throw error;
    return { sheets: (data ?? []).map((s: any) => ({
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
      })) };

  },

  async createLockoutSheet(input: any) {
    const id = await uid();
    const { data: sheet, error } = await supabase.from("lockout_sheets").insert({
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
    }).select().single();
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
        }))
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
          }))
        );
      }
    }
    return { ok: true };
  },

  async deleteLockoutSheet(input: { id: number }) {
    const { error } = await supabase.from("lockout_sheets").delete().eq("id", input.id);
    if (error) throw error;
    return { ok: true };
  },

  async setLockoutSharedTeams(input: { id: number; sharedTeams: string[] }) {
    const { error } = await supabase.from("lockout_sheets").update({ shared_teams: input.sharedTeams }).eq("id", input.id);
    if (error) throw error;
    return { ok: true };
  },

  async getQuiz() {
    const id = await uid();
    let { data: st } = await supabase.from("quiz_state").select("*").eq("user_id", id).maybeSingle();
    if (!st) {
      const ins = await supabase.from("quiz_state").insert({ user_id: id }).select().single();
      st = ins.data;
    }
    const { data: qs } = await supabase.from("quiz_questions").select("*").order("created_at", { ascending: false });
    const custom = (qs ?? []).map((q: any) => ({
      id: 1000 + q.id,
      dbId: q.id,
      question: q.question,
      options: q.options,
           correctIndex: q.correct_index,
      correct_index: q.correct_index,
      explanation: q.explanation,
      source: "user" as const,
    }));
    const allQuestions = [...custom, ...DEFAULT_QUIZ].map((q: any) => ({
      ...q,
      correctIndex: q.correctIndex ?? q.correct_index ?? 0,
      correct_index: q.correct_index ?? q.correctIndex ?? 0,
    }));
       const stateObj = {
      streak: st?.streak ?? 0,
      best_streak: st?.best_streak ?? 0,
      total_points: st?.total_points ?? 0,
      correct: st?.correct ?? 0,
      answered: st?.answered ?? 0,
      bestStreak: st?.best_streak ?? 0,
      totalPoints: st?.total_points ?? 0,
    };
    return {
      ...stateObj,
      state: stateObj,
      questions: allQuestions,
    };

},


  async recordQuizAnswer(input: { correct: boolean }) {
    const id = await uid();
    const cur = await this.getQuiz();
    const streak = input.correct ? cur.streak + 1 : 0;
    const bestStreak = Math.max(cur.bestStreak, streak);
    const totalPoints = cur.totalPoints + (input.correct ? 10 : 0);
    const correct = cur.correct + (input.correct ? 1 : 0);
    const answered = cur.answered + 1;
    await supabase.from("quiz_state").upsert({ user_id: id, streak, best_streak: bestStreak, total_points: totalPoints, correct, answered });
    return this.getQuiz();
  },

  async addQuizQuestion(input: any) {
    const id = await uid();
    await supabase.from("quiz_questions").insert({
      user_id: id,
      question: input.question,
      options: input.options,
      correct_index: input.correctIndex,
      explanation: input.explanation,
      source: "user",
    });
    return this.getQuiz();
  },

  async deleteQuizQuestion(input: { id: number }) {
    const dbId = input.id >= 1000 ? input.id - 1000 : input.id;
    await supabase.from("quiz_questions").delete().eq("id", dbId);
    return this.getQuiz();
  },

  async resetQuizScore() {
    const id = await uid();
    await supabase.from("quiz_state").upsert({ user_id: id, streak: 0, best_streak: 0, total_points: 0, correct: 0, answered: 0 });
    return this.getQuiz();
  },

  async analyzePhoto() {
    throw new Error("Fotoanalys är inaktiverad i det säkra testläget. Mata in värdena manuellt.");
  },
  async analyzeLockoutPhoto() {
    throw new Error("Fotoanalys är inaktiverad i det säkra testläget. Skriv in låspunkterna manuellt.");
  },
  async suggestTrim() {
    return {
      summary: "I fristående testläge: kontrollera alltid balansen mellan primär-, sekundär- och tertiärluft samt håll CO under larmgränsen.",
      tips: [
        "Sänk O₂ försiktigt i små steg och avvakta 10–15 min för stabil NOx-respons.",
        "Kontrollera att CO i samtliga elfilterstråk (Norr, Mitt, Söder) ligger stabilt lågt.",
        "Vid oljedrift ökar NOx normalt – justera tillbaka först när oljebrännaren tas ur drift.",
      ],
    };
  },
  async askOperatorAssistant(input: { question: string }) {
    return {
      answer: `Fråga mottagen ("${input.question}"). I det säkra testläget (utan extern AI-nyckel) loggas dina värden, driftnotiser och Bryt & lås-listor live i er krypterade databas. Använd fliken Sodahuskommittén eller Pann-quiz för lokala säkerhets- och processråd!`,
    };
  },
  async generateQuizQuestion() {
    const pick = DEFAULT_QUIZ[Math.floor(Math.random() * DEFAULT_QUIZ.length)];
        return { question: pick.question, options: pick.options, correctIndex: pick.correctIndex, explanation: pick.explanation };
  },
  async reportIssue() {
    return { ok: true };
  },
};


