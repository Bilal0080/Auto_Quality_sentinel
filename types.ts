export enum Variant {
  COROLLA_CROSS = 'Corolla Cross',
  YARIS = 'Yaris',
  FORTUNER = 'Fortuner',
  IMV_1 = 'IMV 1',
  IMV_2 = 'IMV 2',
  IMV_3 = 'IMV 3',
  COROLLA = 'Corolla'
}

export enum DefectSeverity {
  CRITICAL = 'Critical',
  MAJOR = 'Major',
  MINOR = 'Minor'
}

export enum DefectType {
  // Surface & Metal Defects
  DENT = 'Dent',
  BUMP = 'Bump',
  BURR = 'Burr',
  SHARP_EDGES = 'Sharp Edges',
  HOLE_DEFORM = 'Hole Deform',
  WELD_SPLATTER = 'Weld Splatter',
  PIN_HOLE = 'Pin Hole',
  SOLDER_SPLASH = 'Solder Splash',
  
  // Paint Quality Defects
  PAINT_RUN = 'Paint Run',
  PAINT_SCRATCH = 'Paint Scratch',
  DUST_IN_PAINT = 'Dust in Paint',
  ORANGE_PEEL = 'Orange Peel',
  THIN_PAINT = 'Thin Paint',
  COLOR_MISMATCH = 'Color Mismatch',

  // Sealing & Weatherstrips
  SEALER_BREAK = 'Sealer Break/Gap',
  SEALER_NG = 'Sealer Appearance N/G',
  WATER_LEAK = 'Water Leak Detected',
  WEATHERSTRIP_DEFORMED = 'Weatherstrip Deformed',
  
  // Dressup & Gap (Specific)
  HOOD_HEADLAMP_GAP_EXCESS = 'Hood to Headlamp Gap Excess',
  HOOD_HEADLAMP_GAP_LESS = 'Hood to Headlamp Gap Less',
  HOOD_HEADLAMP_GAP_DIFF_NG = 'Hood to Headlamp Gap Difference N/G',
  
  // Windshield Alignment
  FRONT_WINDSHIELD_ROOF_LEVEL_GAP_NG = 'Front Windshield into Roof Level/Gap Deviation N/G',
  REAR_WINDSHIELD_ROOF_LEVEL_GAP_NG = 'Rear Windshield into Roof Level/Gap Deviation N/G',

  // Door Alignment & Gaps
  DOOR_DOOR_GAP_EXCESS = 'Door into Door Gap Excess',
  DOOR_DOOR_GAP_LESS = 'Door into Door Gap Less',
  DOOR_DOOR_DEVIATION = 'Door into Door Deviation',
  DOOR_DOOR_LEVEL_OUT = 'Door into Door Level Out',

  // Door into Fender Gaps
  DOOR_FENDER_GAP_EXCESS_RH = 'Door into Fender Gap Excess RH',
  DOOR_FENDER_GAP_EXCESS_LH = 'Door into Fender Gap Excess LH',
  DOOR_FENDER_GAP_LESS_RH = 'Door into Fender Gap Less RH',
  DOOR_FENDER_GAP_LESS_LH = 'Door into Fender Gap Less LH',
  DOOR_FENDER_DEVIATION_RH = 'Door into Fender Deviation RH',
  DOOR_FENDER_DEVIATION_LH = 'Door into Fender Deviation LH',
  DOOR_FENDER_LEVEL_OUT_RH = 'Door into Fender Level Out RH',
  DOOR_FENDER_LEVEL_OUT_LH = 'Door into Fender Level Out LH',

  // Rocker Panel
  ROCKER_PANEL_SIDE_FLANCH_DEFORM_RH = 'Rocker Panel Side Flanch Deform RH',
  ROCKER_PANEL_SIDE_FLANCH_DEFORM_LH = 'Rocker Panel Side Flanch Deform LH',

  // Luggage Side Trim
  LUGGAGE_SIDE_TRIM_GAP_EXCESS_RH = 'Luggage Side Trim Gap Excess RH (Body Visible)',
  LUGGAGE_SIDE_TRIM_GAP_EXCESS_LH = 'Luggage Side Trim Gap Excess LH (Body Visible)',

  // Bumper/Quarter Dressup
  BUMPER_QUATER_LEVEL_OUT = 'Bumper into Quarter Level Out',

  // Back Door & Sidemember
  REVERSE_LAMP_BACK_DOOR_GAP_EXCESS = 'Reverse Lamp into Back Door Gap Excess',
  BACK_DOOR_SIDEMEMBER_GAP_EXCESS_RH = 'Back Door into Sidemember Gap Excess RH',
  BACK_DOOR_SIDEMEMBER_GAP_EXCESS_LH = 'Back Door into Sidemember Gap Excess LH',
  BACK_DOOR_SIDEMEMBER_GAP_LESS_RH = 'Back Door into Sidemember Gap Less RH',
  BACK_DOOR_SIDEMEMBER_GAP_LESS_LH = 'Back Door into Sidemember Gap Less LH',

  // Wrong / Missing Defects
  WRONG_PART_FITTED = 'Wrong Part Fitted',
  MISSING_COMPONENT = 'Missing Component',
  MISSING_CLIP_FASTENER = 'Missing Clip or Fastener',
  MISSING_PLUG_GROMMET = 'Missing Plug or Grommet',
  MISSING_PROTECTOR = 'Missing Protector',
  INCORRECT_VARIANT_PART = 'Incorrect Variant Part',
  MISSING_LABEL_STICKER = 'Missing Label or Sticker',

  // Assembly, Fastening & Electrical
  HEAD_LAMP_BOLT_LOOSE = 'Head Lamp Bolt Loose',
  HOOD_LOCK_BOLT_LOOSE = 'Hood Lock Bolt Loose',
  DOOR_HINGE_BOLT_LOOSE_SLIP = 'Door Hinge Bolt Loose or Slip',
  HOOD_HINGE_BOLT_LOOSE = 'Hood Hinge Bolt Loose',
  CONNECTOR_NOT_CLIPPED = 'Electrical Connector Not Clipped',
  WIRE_HARNESS_INTERFERENCE = 'Wire Harness Interference',
  FLUID_LEAK = 'Fluid Leak (Oil/Coolant)',
  
  // Interior Quality
  SEAT_STAIN = 'Seat Stain/Dirty',
  TRIM_SCUFF_MARK = 'Interior Trim Scuff/Mark',
  CONSOLE_GAP_NG = 'Center Console Gap N/G',
  CARPET_MISALIGNMENT = 'Floor Carpet Misalignment',
  
  // Body Adjustment & Noise
  SQUEAK_AND_RATTLE = 'Squeak and Rattle Noise',
  BODY_ADJUSTMENT_DEFECT = 'Overall Body Adjustment Defect',
  BODY_PARTS_INTERFERENCE = 'Body Parts Interference'
}

export const getDefectSeverity = (type: DefectType): DefectSeverity => {
  const criticalTypes = [
    DefectType.ROCKER_PANEL_SIDE_FLANCH_DEFORM_RH,
    DefectType.ROCKER_PANEL_SIDE_FLANCH_DEFORM_LH,
    DefectType.WATER_LEAK,
    DefectType.FLUID_LEAK,
    DefectType.CONNECTOR_NOT_CLIPPED,
    DefectType.HOOD_LOCK_BOLT_LOOSE,
    DefectType.DOOR_HINGE_BOLT_LOOSE_SLIP,
    DefectType.FRONT_WINDSHIELD_ROOF_LEVEL_GAP_NG,
    DefectType.REAR_WINDSHIELD_ROOF_LEVEL_GAP_NG,
    DefectType.HOLE_DEFORM,
    DefectType.BODY_PARTS_INTERFERENCE,
    DefectType.WRONG_PART_FITTED,
    DefectType.MISSING_COMPONENT,
    DefectType.INCORRECT_VARIANT_PART
  ];

  const majorTypes = [
    DefectType.DENT,
    DefectType.BUMP,
    DefectType.PAINT_RUN,
    DefectType.PAINT_SCRATCH,
    DefectType.WELD_SPLATTER,
    DefectType.SEALER_BREAK,
    DefectType.DOOR_DOOR_LEVEL_OUT,
    DefectType.DOOR_FENDER_LEVEL_OUT_RH,
    DefectType.DOOR_FENDER_LEVEL_OUT_LH,
    DefectType.LUGGAGE_SIDE_TRIM_GAP_EXCESS_RH,
    DefectType.LUGGAGE_SIDE_TRIM_GAP_EXCESS_LH,
    DefectType.SQUEAK_AND_RATTLE,
    DefectType.COLOR_MISMATCH,
    DefectType.HOOD_HEADLAMP_GAP_DIFF_NG,
    DefectType.THIN_PAINT,
    DefectType.MISSING_CLIP_FASTENER,
    DefectType.MISSING_PLUG_GROMMET,
    DefectType.MISSING_PROTECTOR
  ];

  if (criticalTypes.includes(type)) return DefectSeverity.CRITICAL;
  if (majorTypes.includes(type)) return DefectSeverity.MAJOR;
  return DefectSeverity.MINOR;
};

export interface DefectMedia {
  data: string; // base64
  mimeType: string;
}

export interface DefectRecord {
  id: string;
  variant: Variant;
  bodyNo: string;
  defectType: DefectType;
  quantity: number;
  timestamp: number;
  details?: string;
  media?: DefectMedia;
}

export interface DefectHotspot {
  defectType: string;
  variant: string;
  bodyNumbers: string[];
  frequency: number;
  insight: string;
}

export interface RiskForecast {
  variant: string;
  predictedDefect: string;
  probability: number; // 0-100
  reasoning: string;
  mitigation: string;
}

export interface AIRecommendation {
  text: string;
  impact: 'High' | 'Medium' | 'Low';
}

export interface AIInsight {
  summary: string;
  criticalIssues: string[];
  recommendations: AIRecommendation[];
  defectHotspots: DefectHotspot[];
  riskForecast: RiskForecast[];
}