import 'jasmine';
import Lexer from '../src/lexer';
import { Token } from '../src/token';

describe('Lexer cursor helpers', () => {
    it('peeks at offsets without consuming input', () => {
        const lexer = new Lexer('abc');
        expect(lexer.peek()).toBe('a');
        expect(lexer.peek(2)).toBe('c');
        expect(lexer.peekEq('a')).toBe(true);
        expect(lexer.peekEq('b')).toBe(false);
        expect(lexer.peek()).toBe('a');
    });

    it('reads characters and advances by the requested count', () => {
        const lexer = new Lexer('abcd');
        expect(lexer.readChar(2)).toBe('a');
        expect(lexer.peek()).toBe('c');
        expect(lexer.readChar()).toBe('c');
        expect(lexer.peek()).toBe('d');
    });

    it('honors a nonzero initial cursor', () => {
        const lexer = new Lexer('abc', 1);
        expect(lexer.readChar()).toBe('b');
        expect(lexer.peek()).toBe('c');
    });

    it('reads a comment without consuming its newline', () => {
        const lexer = new Lexer(' a comment\nnext');
        expect(lexer.readComment()).toBe(' a comment');
        expect(lexer.peek()).toBe('\n');
    });

    it('reads an identifier and leaves punctuation for the next token', () => {
        const lexer = new Lexer('alpha123,');
        expect(lexer.readAlpha()).toBe('alpha123');
        expect(lexer.peek()).toBe(',');
    });

    it('reads digits without consuming the next operator', () => {
        const lexer = new Lexer('123+');
        expect(lexer.readNumeric()).toBe('123');
        expect(lexer.peek()).toBe('+');
    });

    it('reads a string through its closing quote', () => {
        const lexer = new Lexer('hello" next');
        expect(lexer.readStringLiteral('"')).toBe('hello"');
        expect(lexer.peek()).toBe(' ');
    });

    it('skips whitespace and stops at a token', () => {
        const lexer = new Lexer(' \t\r\nabc');
        lexer.skipWhitespace();
        expect(lexer.peek()).toBe('a');
    });

    it('emits an end marker after consuming whitespace', () => {
        const lexer = new Lexer(' \t');
        expect(lexer.nextToken()).toEqual([Token.EndOfFile]);
    });
});
