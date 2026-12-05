using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    abstract class Command {
        public abstract bool Execute(Stack<long> s);
        public abstract void Undo(Stack<long> s);
    }

    class Push : Command {
        long v;
        public Push(long v) { this.v = v; }
        public override bool Execute(Stack<long> s) { s.Push(v); return true; }
        public override void Undo(Stack<long> s) { s.Pop(); }
    }

    class Pop : Command {
        long saved;
        public override bool Execute(Stack<long> s) {
            if (s.Count == 0) return false;
            saved = s.Pop();
            return true;
        }
        public override void Undo(Stack<long> s) { s.Push(saved); }
    }

    abstract class Binary : Command {
        long a, b;
        protected abstract long Apply(long a, long b);

        public override bool Execute(Stack<long> s) {
            if (s.Count < 2) return false;
            b = s.Pop();
            a = s.Pop();
            s.Push(Apply(a, b));
            return true;
        }

        public override void Undo(Stack<long> s) {
            s.Pop();
            s.Push(a);
            s.Push(b);
        }
    }

    class Add : Binary {
        protected override long Apply(long a, long b) { return a + b; }
    }

    class Mul : Binary {
        protected override long Apply(long a, long b) { return a * b; }
    }

    class Dup : Command {
        public override bool Execute(Stack<long> s) {
            if (s.Count == 0) return false;
            s.Push(s.Peek());
            return true;
        }
        public override void Undo(Stack<long> s) { s.Pop(); }
    }

    class Swap : Command {
        public override bool Execute(Stack<long> s) {
            if (s.Count < 2) return false;
            long top = s.Pop(), second = s.Pop();
            s.Push(top);
            s.Push(second);
            return true;
        }
        public override void Undo(Stack<long> s) { Execute(s); }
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
        var st = new Stack<long>();
        var history = new Stack<Command>();
        int q = NextInt();
        for (int i = 0; i < q; i++) {
            string cmd = Next();
            if (cmd == "print") {
                Console.WriteLine(st.Count == 0 ? "empty" : st.Peek().ToString());
                continue;
            }
            if (cmd == "undo") {
                if (history.Count == 0) Console.WriteLine("nothing to undo");
                else history.Pop().Undo(st);
                continue;
            }
            Command c;
            if (cmd == "push") c = new Push(NextLong());
            else if (cmd == "pop") c = new Pop();
            else if (cmd == "add") c = new Add();
            else if (cmd == "mul") c = new Mul();
            else if (cmd == "dup") c = new Dup();
            else c = new Swap();
            if (c.Execute(st)) history.Push(c);
            else Console.WriteLine("error");
        }
    }
}
