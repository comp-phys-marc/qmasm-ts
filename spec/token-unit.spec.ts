import "jasmine";
import { Token, lookup, inverseParamLookup, notParam } from "../src/token";

describe("token lookups", () => {
    it("maps operator strings to their tokens", () => {
        expect(lookup("->")).toBe(Token.Convert);
        expect(lookup("<->")).toBe(Token.Equiv);
    });

    it("maps unknown words to Identifier", () => {
        expect(lookup("whatever")).toBe(Token.Identifier);
    });

    it("inverts parameter tokens back to their source text", () => {
        expect(inverseParamLookup(Token.Pwr)).toBe("**");
        expect(inverseParamLookup(Token.Eq)).toBe("=");
        expect(inverseParamLookup(Token.Pipe)).toBe("|");
    });
});

describe("parameter classification", () => {
    it("accepts values as parameters", () => {
        expect(notParam(Token.Int)).toBe(false);
        expect(notParam(Token.Float)).toBe(false);
        expect(notParam(Token.Identifier)).toBe(false);
    });

    it("rejects structural tokens as parameters", () => {
        expect(notParam(Token.Newline)).toBe(true);
        expect(notParam(Token.BeginMacro)).toBe(true);
    });
});
