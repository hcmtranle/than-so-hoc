export interface MatchPerson {
  name: string;
  day: number; month: number; year: number;
  lp: string; lpNum: number; banMenh: string; soul: string;
}
export interface CompatibilityResult {
  p1: MatchPerson; p2: MatchPerson; score: number; summary: string;
}
export interface NameTrial { name: string; alias: string }
