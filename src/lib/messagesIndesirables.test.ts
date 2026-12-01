import { describe, expect, it } from "vitest";
import { estIndesirable, motifsIndesirable, nonLus, separerMessages } from "./messagesIndesirables";

const m = (id: string, lu: boolean, indesirable?: boolean | null, motif_indesirable?: string | null) =>
  ({ id, lu, indesirable, motif_indesirable });

describe("messages indésirables", () => {
  it("sépare la boîte et les indésirables en gardant l'ordre", () => {
    const { boite, indesirables } = separerMessages([m("1", false, true), m("2", false, false), m("3", true, true), m("4", true)]);
    expect(boite.map(x => x.id)).toEqual(["2", "4"]);
    expect(indesirables.map(x => x.id)).toEqual(["1", "3"]);
  });

  it("garde tout dans la boîte avant la migration (colonne absente)", () => {
    expect(estIndesirable(m("1", false))).toBe(false);
    expect(estIndesirable(m("1", false, null))).toBe(false);
  });

  it("ne compte pas les indésirables dans les non lus", () => {
    expect(nonLus([m("1", false, true), m("2", false, false), m("3", true), m("4", false)])).toBe(2);
  });

  it("découpe les motifs posés par la base", () => {
    expect(motifsIndesirable(m("1", false, true, "contient un lien ; adresse e-mail jetable"))).toEqual([
      "contient un lien",
      "adresse e-mail jetable",
    ]);
    expect(motifsIndesirable(m("1", false, true, null))).toEqual([]);
  });
});
