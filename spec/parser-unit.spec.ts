import 'jasmine';
import Lexer from '../src/lexer';
import Parser from '../src/parser';
import { Token } from '../src/token';
import {
    Bool, Float, Int, Str, Plus, Minus, Times, Divide, Power,
    Equals, NotEqual, Less, More, Leq, Geq, Or, And,
    Qubit, Variable, Ancilliary, Parameter, Let, Expression
} from '../src/ast';
import { BadIntError, BadRegisterIndexError, BadBindingError } from '../src/errors';

function tokens(source: string) {
    return new Lexer(source).lex();
}

describe('Parser token helpers', () => {
    it('matches an exact token prefix without inspecting values', () => {
        const parser = new Parser([]);
        expect(parser.matchNext([[Token.Int, 3], [Token.Plus]], [Token.Int])).toBe(true);
        expect(parser.matchNext([[Token.Int, 3]], [Token.Float])).toBe(false);
        expect(parser.matchNext([], [Token.Int])).toBe(false);
    });

    it('reads integer values', () => {
        expect(new Parser([]).matchInt([[Token.Int, 42]])).toEqual(new Int(42));
    });

    it('rejects a noninteger token', () => {
        expect(() => new Parser([]).matchInt([[Token.Float, 1.5]])).toThrow(BadIntError);
    });

    it('reads a comma-separated integer list', () => {
        expect(new Parser([]).matchIntList(tokens('1, 3, 5\n')))
            .toEqual([new Int(1), new Int(3), new Int(5)]);
    });

    it('reads a comma-separated symbol list', () => {
        expect(new Parser([]).matchSymbolList(tokens('alpha, beta\n')))
            .toEqual([new Qubit('alpha'), new Qubit('beta')]);
    });
});

describe('Parser scalar dispatch', () => {
    const cases: Array<{token: any, expected: any}> = [
        { token: [Token.True], expected: new Bool(true) },
        { token: [Token.False], expected: new Bool(false) },
        { token: [Token.Int, 4], expected: new Int(4) },
        { token: [Token.Float, 1.5], expected: new Float(1.5) },
        { token: [Token.String, 'hello'], expected: new Str('hello') },
        { token: [Token.Plus], expected: new Plus() },
        { token: [Token.Minus], expected: new Minus() },
        { token: [Token.Times], expected: new Times() },
        { token: [Token.Divide], expected: new Divide() },
        { token: [Token.Pwr], expected: new Power() },
        { token: [Token.Eq], expected: new Equals() },
        { token: [Token.Neq], expected: new NotEqual() },
        { token: [Token.Less], expected: new Less() },
        { token: [Token.More], expected: new More() },
        { token: [Token.Leq], expected: new Leq() },
        { token: [Token.Geq], expected: new Geq() },
        { token: [Token.Or], expected: new Or() },
        { token: [Token.And], expected: new And() }
    ];
    cases.forEach(({token, expected}) => {
        it(`dispatches ${Token[token[0]]} to ${expected.constructor.name}`, () => {
            expect(new Parser([]).parseNode([token])).toEqual([expected]);
        });
    });
});

describe('Parser symbols and bindings', () => {
    it('reads a qubit and reports the consumed token count', () => {
        expect(new Parser([]).parseSymbol([[Token.Identifier, 'q']]))
            .toEqual([new Qubit('q'), 1]);
    });

    it('distinguishes a declared variable from a qubit', () => {
        const parser = new Parser([]);
        parser.variables.push('index');
        expect(parser.parseSymbol([[Token.Identifier, 'index']]))
            .toEqual([new Variable('index'), 1]);
    });

    it('reads an ancillary symbol', () => {
        expect(new Parser([]).parseSymbol([[Token.Ancilliary, '$a']]))
            .toEqual([new Ancilliary('$a'), 1]);
    });

    it('records an undeclared macro parameter in a subcontext', () => {
        const parser = new Parser([], true);
        expect(parser.parseNode([[Token.Identifier, 'input']], true))
            .toEqual([new Parameter('input')]);
        expect(parser.parameters).toEqual(['input']);
    });

    it('rejects an undeclared register-index variable', () => {
        expect(() => new Parser([]).parseSymbol(tokens('q[index]\n')))
            .toThrow(BadRegisterIndexError);
    });

    it('records a let binding and preserves its expression', () => {
        const parser = new Parser([]);
        expect(parser.let(tokens('!let count := 3\n')))
            .toEqual([new Let(new Expression([new Int(3)]), new Variable('count'))]);
        expect(parser.variables).toEqual(['count']);
    });

    it('rejects a let binding without the binding operator', () => {
        expect(() => new Parser([]).let(tokens('!let count 3\n')))
            .toThrow(BadBindingError);
    });
});
