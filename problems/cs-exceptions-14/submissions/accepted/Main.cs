using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static long gcdOf(long a, long b) {
        return b == 0 ? Math.Abs(a) : gcdOf(b, a % b);
    }

    static long[] parseFraction(string s) {
        int k = s.IndexOf('/');
        if (k < 0) throw new FormatException("bad fraction: " + s);
        long a, b;
        try {
            a = int.Parse(s.Substring(0, k));
            b = int.Parse(s.Substring(k + 1));
        } catch (FormatException) {
            throw new FormatException("bad fraction: " + s);
        }
        if (b == 0) throw new DivideByZeroException("zero denominator: " + s);
        return new[] { a, b };
    }

    static string show(long a, long b) {
        if (b == 0) throw new DivideByZeroException("zero denominator");
        if (b < 0) {
            a = -a;
            b = -b;
        }
        long g = gcdOf(a, b);
        if (g > 0) {
            a /= g;
            b /= g;
        }
        return b == 1 ? a.ToString() : a + "/" + b;
    }

    static void Main()
    {
        int q = int.Parse(Console.ReadLine());
        for (int i = 0; i < q; i++) {
            string[] t = Console.ReadLine().Split();
            try {
                long[] p = parseFraction(t[0]), r = parseFraction(t[2]);
                long a = p[0], b = p[1], c = r[0], d = r[1];
                if (t[1] == "+") Console.WriteLine(show(a * d + c * b, b * d));
                else if (t[1] == "-") Console.WriteLine(show(a * d - c * b, b * d));
                else if (t[1] == "*") Console.WriteLine(show(a * c, b * d));
                else Console.WriteLine(show(a * d, b * c));
            } catch (Exception e) when (e is FormatException || e is DivideByZeroException) {
                Console.WriteLine(e.Message);
            }
        }
    }
}
