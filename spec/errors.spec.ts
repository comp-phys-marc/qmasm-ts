import "jasmine";
import {
    BadArgumentError, BadParameterError, BadBindingError, WrongQuoteError,
    BadMacroError, BadMacroNameError, BadIteratorError, BadIntError, BadArrayError,
    BadLoopError, BadConditionStructureError, BadRegisterIndexError, BadUseMacroError,
    UndeclaredQubitError, UndeclaredVariableError, BadDeclarationError, BadChainError,
    BadPinError, BadEquivalenceError, BadIncludeError, BadFormatError,
    BadIdentifierError, UninitializedMacroInstanceError
} from "../src/errors";

describe("Error classes", () => {
    const classes: [string, any][] = [
        ["BadArgumentError", BadArgumentError],
        ["BadParameterError", BadParameterError],
        ["BadBindingError", BadBindingError],
        ["WrongQuoteError", WrongQuoteError],
        ["BadMacroError", BadMacroError],
        ["BadMacroNameError", BadMacroNameError],
        ["BadIteratorError", BadIteratorError],
        ["BadIntError", BadIntError],
        ["BadArrayError", BadArrayError],
        ["BadLoopError", BadLoopError],
        ["BadConditionStructureError", BadConditionStructureError],
        ["BadRegisterIndexError", BadRegisterIndexError],
        ["BadUseMacroError", BadUseMacroError],
        ["UndeclaredQubitError", UndeclaredQubitError],
        ["UndeclaredVariableError", UndeclaredVariableError],
        ["BadDeclarationError", BadDeclarationError],
        ["BadChainError", BadChainError],
        ["BadPinError", BadPinError],
        ["BadEquivalenceError", BadEquivalenceError],
        ["BadIncludeError", BadIncludeError],
        ["BadFormatError", BadFormatError],
        ["BadIdentifierError", BadIdentifierError],
        ["UninitializedMacroInstanceError", UninitializedMacroInstanceError]
    ];
    classes.forEach(([label, cls]) => {
        it(`${label} is an Error carrying its name and message`, () => {
            const err = new cls("details here");
            expect(err instanceof Error).toBe(true);
            expect(err instanceof cls).toBe(true);
            expect(err.name).toBe(label);
            expect(err.message).toBe("details here");
        });

        it(`${label} works without a message`, () => {
            const err = new cls();
            expect(err instanceof Error).toBe(true);
            expect(err.name).toBe(label);
            expect(err.message).toBe("");
        });
    });
});
