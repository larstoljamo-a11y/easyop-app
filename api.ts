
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
    explanation:
      "Termisk NOx bildas exponentiellt när temperaturen överstiger ca 1 300 °C och det finns gott om syre (O₂) i zonen.",
    source: "built-in" as const,
  },
  {
    id: 2,
    question:
      "Vilken viktig skyddsregel gäller vid kontroll av smältbädd eller lutspridare genom en lucka i sodapannan?",
    options: [
      "Öppna alltid två luckor mitt emot varandra samtidigt",
      "Stå aldrig rakt framför luckan och använd alltid komplett ansikts- och värmeskydd",
      "Spola alltid med kallvatten in genom luckan före titt",
      "Stäng av rökgasfläkten helt under inspektionen",
    ],
    correctIndex: 1,
    explanation:
      "En plötslig tryckstöt (puff) kan kasta ut het smälta eller lågor ur luckan – stå snett vid sidan och bär full personlig skyddsutrustning.",
    source: "built-in" as const,
  },
  {
    id: 3,
    question:
      "Vad händer ofta med CO (kolmonoxid) om man stryper luften för hårt för att pressa ner NOx?",
    options: [
      "CO sjunker alltid parallellt med NOx",
      "CO kan stiga kraftigt på grund av ofullständig förbränning",
      "CO påverkas aldrig av luftfördelningen",
      "CO omvandlas direkt till svaveldioxid",
    ],
    correctIndex: 1,
    explanation:
      "Att sänka O₂ eller tertiärluft kan sänka NOx, men driver du det för långt stiger CO – håll alltid koll på balansen mellan NOx och CO.",
    source: "built-in" as const,
  },
  {
    id: 4,
    question:
      "Vad är den allra farligaste risken i en sodapanna som kan orsaka en smält-vattenexplosion?",
    options: [
      "För låg luttemperatur före förvärmaren",
      "Vatten eller utspädd lut (< 58 % TS) som kommer i kontakt med smältbädden",
      "För högt drag i elfiltret",
      "Att sotblåsningen körs i fel ordning",
    ],
    correctIndex: 1,
    explanation:
      "När vatten kommer i kontakt med 800 °C smälta förångas det blixtsnabbt med enorm kraft (smält-vattenexplosion) – följ alltid nödtömningsrutinerna vid misstänkt läckage.",
    source: "built-in" as const,
  },
];

export const api = {
  async listEntries() {
    const id = await uid();
    const { data, error } = await supabase
      .from("trim_entries")
      .select("*")
      .order("occurred_at", { ascending: false });
    if (error) throw error;
    return (data ?? []).map((r: any) => ({
      ...r,
      operator: r.user_id === id ? "me" : "other",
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
    }));
  },

  async addEntry(input: any) {
    const id = await uid();
    const { data, error } = await supabase
      .from("trim_entries")
      .insert({
        user_id: id,
        shift_team: input.shiftTeam ?? null,
        operator: "me",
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
      })
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async updateEntry(input: any) {
    const patch: any = {};
    if ("noxAfter" in input) patch.nox_after = input.noxAfter;
    if ("change" in input) patch.change = input.change;
    if ("note" in input) patch.note = input.note;
    if ("shiftTeam" in input) patch.shift_team = input.shiftTeam;
    const { data, error } = await supabase
      .from("trim_entries")
      .update(patch)
      .eq("id", input.id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async deleteEntry(input: { id: number }) {
    const { error } = await supabase
      .from("trim_entries")
      .delete()
      .eq("id", input.id);
    if (error) throw error;
    return { ok: true };
  },

  async listReadings() {
    const id = await uid();
    const { data, error } = await supabase
      .from("nox_readings")
      .select("*")
      .order("occurred_at", { ascending: true });
    if (error) throw error;
    return (data ?? []).map((r: any) => ({
      ...r,
      operator:
        r.operator === "start" ? "start" : r.user_id === id ? "me" : "other",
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
    }));
  },

  async addReading(input: any) {
    const id = await uid();
    const { data, error } = await supabase
      .from("nox_readings")
      .insert({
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
      })
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async updateReading(input: any) {
    const patch: any = {};
    if ("noxValue" in input) patch.nox_value = input.noxValue;
    if ("note" in input) patch.note = input.note;
    if ("occurredAt" in input) patch.occurred_at = input.occurredAt;
    const { data, error } = await supabase
      .from("nox_readings")
      .update(patch)
      .eq("id", input.id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async deleteReading(input: { id: number }) {
    const { error } = await supabase
      .from("nox_readings")
      .delete()
      .eq("id", input.id);
    if (error) throw error;
    return { ok: true };
  },

  async listShifts() {
    const id = await uid();
    const { data, error } = await supabase
      .from("shifts")
      .select("*")
      .order("start_at", { ascending: false });
    if (error) throw error;
    return (data ?? []).map((r: any) => ({
      ...r,
      firstOperator: r.user_id === id ? r.first_operator : "other",
      shiftTeam: r.shift_team,
      startNox: r.start_nox,
      startAt: r.start_at,
      createdAt: r.created_at,
    }));
  },

  async addShift(input: any) {
    const id = await uid();
    const { data, error } = await supabase
      .from("shifts")
      .insert({
        user_id: id,
        shift_team: input.shiftTeam ?? null,
        first_operator: input.firstOperator ?? "me",
        start_nox: input.startNox ?? null,
        unit: input.unit ?? "mg/Nm³",
        start_at: input.startAt,
        note: input.note ?? null,
      })
      .select()
      .single();
    if (error) throw error;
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
