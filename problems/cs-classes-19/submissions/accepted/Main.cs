using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    class Polynomial {
        public readonly long[] C;

        public Polynomial(long[] c) {
            C = c;
        }

        public Polynomial Add(Polynomial o) {
            long[] r = new long[Math.Max(C.Length, o.C.Length)];
            for (int i = 0; i < C.Length; i++) r[i] += C[i];
            for (int i = 0; i < o.C.Length; i++) r[i] += o.C[i];
            return new Polynomial(r);
        }

        public Polynomial Multiply(Polynomial o) {
            long[] r = new long[C.Length + o.C.Length - 1];
            for (int i = 0; i < C.Length; i++)
                for (int j = 0; j < o.C.Length; j++) r[i + j] += C[i] * o.C[j];
            return new Polynomial(r);
        }

        public long Evaluate(long x) {
            long v = 0;
            for (int i = C.Length - 1; i >= 0; i--) v = v * x + C[i];
            return v;
        }

        public override string ToString() {
            var s = new System.Text.StringBuilder();
            for (int i = C.Length - 1; i >= 0; i--) {
                if (C[i] == 0) continue;
                long a = Math.Abs(C[i]);
                if (s.Length == 0) s.Append(C[i] < 0 ? "-" : "");
                else s.Append(C[i] < 0 ? " - " : " + ");
                if (a != 1 || i == 0) s.Append(a);
                if (i >= 1) s.Append("x");
                if (i >= 2) s.Append("^").Append(i);
            }
            return s.Length == 0 ? "0" : s.ToString();
        }
    }

    static Polynomial ReadPoly() {
        long[] p = Console.ReadLine().Split().Select(long.Parse).ToArray();
        return new Polynomial(p.Skip(1).ToArray());
    }

    static void Main()
    {
        Polynomial p = ReadPoly(), q = ReadPoly();
        long x = long.Parse(Console.ReadLine());
        Polynomial m = p.Multiply(q);
        Console.WriteLine(p.Add(q));
        Console.WriteLine(m);
        Console.WriteLine(m.Evaluate(x));
    }
}
