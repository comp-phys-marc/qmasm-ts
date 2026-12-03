import "jasmine";
import {
    AstNode, Id, Include, UseMacro, Macro, Arr, Float, Str, Int, Bool,
    Chain, AntiChain, Pin, Equivalence, Convert, Iterator, Range,
    Weight, Coupling, Qubit, QubitArray, Register, Ancilliary, Variable,
    SetParam, GetOutput, Condition, Let, Expression, Assert, Parameter,
    Exp, Minus, Or, Plus, Times, Equals, NotEqual, Divide, Power, Less,
    Bang, Amp, Pipe, Tilde, More, Left, Right, And, Mod, Geq, Leq
} from "../src/ast";

describe("AST node construction", () => {
    it("builds an identifier node", () => {
        const node = new Id("alpha");
        expect(node instanceof Id).toBe(true);
        expect(node.id).toBe("alpha");
    });

    it("builds an include node", () => {
        const node = new Include("commonmacros");
        expect(node instanceof Include).toBe(true);
        expect(node.val).toBe("commonmacros");
    });

    it("builds a macro usage node", () => {
        const node = new UseMacro("comparator", ["cmp1", "cmp2"]);
        expect(node instanceof UseMacro).toBe(true);
        expect(node.macroName).toBe("comparator");
        expect(node.instNames).toEqual(["cmp1", "cmp2"]);
    });

    it("builds a macro node", () => {
        const body = [new Id("inner")];
        const node = new Macro("comparator", body);
        expect(node instanceof Macro).toBe(true);
        expect(node.name).toBe("comparator");
        expect(node.nodes).toBe(body);
    });

    it("builds an array node with size and values", () => {
        const size = [new Int(2)];
        const vals = [new Int(1), new Int(2)];
        const node = new Arr(vals, size);
        expect(node instanceof Arr).toBe(true);
        expect(node.vals).toBe(vals);
        expect(node.size).toBe(size);
    });

    it("builds scalar parameter nodes", () => {
        expect(new Float(1.5).val).toBe(1.5);
        expect(new Int(2).val).toBe(2);
        expect(new Bool(true).val).toBe(true);
        expect(new Str("hi").val).toBe("hi");
    });

    it("builds a range node", () => {
        const node = new Range(0, 3);
        expect(node instanceof Range).toBe(true);
        expect(node.lower).toBe(0);
        expect(node.upper).toBe(3);
    });

    it("builds qubit nodes", () => {
        const qubit = new Qubit("q0");
        expect(qubit instanceof Qubit).toBe(true);
        expect(qubit.name).toBe("q0");
        const range = new Range(0, 3);
        const arr = new QubitArray("q[0:3]", range);
        expect(arr instanceof QubitArray).toBe(true);
        expect(arr.range).toBe(range);
    });

    it("builds register nodes and derives qubits from them", () => {
        const reg = new Register("q");
        expect(reg instanceof Register).toBe(true);
        expect(reg.qubitByIndex(new Int(2)).name).toBe("q[2]");
        expect(reg.qubitByVar(new Variable("i")).name).toBe("q[i]");
        const ranged = reg.qubitsByRange(new Range(0, 3));
        expect(ranged instanceof QubitArray).toBe(true);
        expect(ranged.name).toBe("q[0:3]");
    });

    it("builds chain and anti-chain nodes", () => {
        const first = new Qubit("q0");
        const second = new Qubit("q1");
        const chain = new Chain(first, second);
        expect(chain instanceof Chain).toBe(true);
        expect(chain.firstQubit).toBe(first);
        expect(chain.secondQubit).toBe(second);
        const anti = new AntiChain(first, second);
        expect(anti instanceof AntiChain).toBe(true);
        expect(anti.firstQubit).toBe(first);
        expect(anti.secondQubit).toBe(second);
    });

    it("builds equivalence and conversion nodes", () => {
        const first = new Qubit("q0");
        const second = new Qubit("q1");
        expect(new Equivalence(first, second) instanceof Equivalence).toBe(true);
        expect(new Convert(first, second) instanceof Convert).toBe(true);
    });

    it("builds a pin node", () => {
        const qubit = new Qubit("q0");
        const val = new Variable("x");
        const node = new Pin(qubit, val);
        expect(node instanceof Pin).toBe(true);
        expect(node.qubit).toBe(qubit);
        expect(node.val).toBe(val);
    });

    it("builds weight and coupling nodes", () => {
        const first = new Qubit("q0");
        const second = new Qubit("q1");
        const weight = new Weight(0.5, first);
        expect(weight instanceof Weight).toBe(true);
        expect(weight.val).toBe(0.5);
        expect(weight.qubit).toBe(first);
        const coupling = new Coupling(1.5, first, second);
        expect(coupling instanceof Coupling).toBe(true);
        expect(coupling.val).toBe(1.5);
        expect(coupling.firstQubit).toBe(first);
        expect(coupling.secondQubit).toBe(second);
    });

    it("builds an iterator node", () => {
        const vals = [new Int(1), new Variable("x")];
        const node = new Iterator("i", vals);
        expect(node instanceof Iterator).toBe(true);
        expect(node.name).toBe("i");
        expect(node.vals).toBe(vals);
    });

    it("builds an ancilliary node", () => {
        const node = new Ancilliary("aux");
        expect(node instanceof Ancilliary).toBe(true);
        expect(node.name).toBe("aux");
    });

    it("builds a variable node", () => {
        const node = new Variable("x");
        expect(node instanceof Variable).toBe(true);
        expect(node.name).toBe("x");
    });

    it("builds a parameter assignment node", () => {
        const val = new Int(3);
        const node = new SetParam("cmp1", val);
        expect(node instanceof SetParam).toBe(true);
        expect(node.macroInstance).toBe("cmp1");
        expect(node.val).toBe(val);
    });

    it("builds an output retrieval node", () => {
        const qubit = new Qubit("out");
        const node = new GetOutput("cmp1", qubit);
        expect(node instanceof GetOutput).toBe(true);
        expect(node.macroInstance).toBe("cmp1");
        expect(node.qubit).toBe(qubit);
        expect(node.name).toBe("cmp1.out");
    });

    it("builds condition nodes with and without an else clause", () => {
        const condition = new Expression([new Bool(true)]);
        const ifClause = [new Id("then")];
        const withElse = new Condition(condition, ifClause, [new Id("else")]);
        expect(withElse instanceof Condition).toBe(true);
        expect(withElse.condition).toBe(condition);
        expect(withElse.ifClause).toBe(ifClause);
        expect(withElse.elseClause.length).toBe(1);
        const withoutElse = new Condition(condition, ifClause);
        expect(withoutElse.elseClause).toBeUndefined();
    });

    it("builds a let node", () => {
        const expression = new Expression([new Int(1)]);
        const variable = new Variable("x");
        const node = new Let(expression, variable);
        expect(node instanceof Let).toBe(true);
        expect(node.expression).toBe(expression);
        expect(node.variable).toBe(variable);
    });

    it("builds an expression node", () => {
        const elements = [new Int(1), new Plus(), new Int(2)];
        const node = new Expression(elements);
        expect(node instanceof Expression).toBe(true);
        expect(node.elements).toBe(elements);
    });

    it("builds an assert node", () => {
        const expression = new Expression([new Bool(true)]);
        const node = new Assert(expression);
        expect(node instanceof Assert).toBe(true);
        expect(node.expression).toBe(expression);
    });

    it("builds the no-argument operator parameter nodes", () => {
        const classes: any[] = [
            Exp, Minus, Or, Plus, Times, Equals, NotEqual, Divide, Power,
            Less, Bang, Amp, Pipe, Tilde, More, Left, Right, And, Mod, Geq, Leq
        ];
        classes.forEach((cls) => {
            const node = new cls();
            expect(node instanceof cls).toBe(true);
            expect(node instanceof Parameter).toBe(true);
        });
    });
});
