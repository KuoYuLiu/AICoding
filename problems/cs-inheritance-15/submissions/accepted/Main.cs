using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    abstract class Expr {
        public abstract long Eval();
        public abstract string Show();
    }

    class Num : Expr {
        long v;
        public Num(long v) { this.v = v; }
        public override long Eval() { return v; }
        public override string Show() { return v.ToString(); }
    }

    abstract class BinOp : Expr {
        protected Expr left, right;

        public BinOp(Expr left, Expr right) {
            this.left = left;
            this.right = right;
        }

        public abstract string Op();

        public override string Show() {
            return "(" + left.Show() + " " + Op() + " " + right.Show() + ")";
        }
    }

    class Add : BinOp {
        public Add(Expr l, Expr r) : base(l, r) {}
        public override string Op() { return "+"; }
        public override long Eval() { return left.Eval() + right.Eval(); }
    }

    class Sub : BinOp {
        public Sub(Expr l, Expr r) : base(l, r) {}
        public override string Op() { return "-"; }
        public override long Eval() { return left.Eval() - right.Eval(); }
    }

    class Mul : BinOp {
        public Mul(Expr l, Expr r) : base(l, r) {}
        public override string Op() { return "*"; }
        public override long Eval() { return left.Eval() * right.Eval(); }
    }

    static Expr Parse() {
        string t = Next();
        if (t == "+" || t == "-" || t == "*") {
            Expr l = Parse();
            Expr r = Parse();
            if (t == "+") return new Add(l, r);
            if (t == "-") return new Sub(l, r);
            return new Mul(l, r);
        }
        return new Num(long.Parse(t));
    }

    static string[] T;
    static int K;

    static string Next() {
        return T[K++];
    }

    static int NextInt() {
        return int.Parse(T[K++]);
    }

    static long NextLong() {
        return long.Parse(T[K++]);
    }

    static void Main()
    {
        T = Console.In.ReadToEnd().Split((char[])null, StringSplitOptions.RemoveEmptyEntries);
        K = 0;
        int n = NextInt();
        for (int i = 0; i < n; i++) {
            Expr e = Parse();
            Console.WriteLine(e.Show() + " = " + e.Eval());
        }
    }
}
