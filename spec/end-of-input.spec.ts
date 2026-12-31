import 'jasmine';
import Lexer from '../src/lexer';
import { Token } from '../src/token';

describe('lexer input ending in a word', () => {
    it('lexes a trailing identifier', () => {
        expect(new Lexer('A').lex()).toEqual([[Token.Identifier, 'A']]);
    });

    it('lexes a trailing ancilla', () => {
        expect(new Lexer('$a1').lex()).toEqual([[Token.Ancilliary, '$a1']]);
    });
});
