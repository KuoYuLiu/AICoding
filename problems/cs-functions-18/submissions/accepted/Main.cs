using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static long smallestFactor(long n) {
        for (long d = 2; d * d <= n; d++)
            if (n % d == 0) return d;
        return n;
    }

    static string factorText(long n) {
        var parts = new List<string>();
        while (n > 1) {
            long p = smallestFactor(n);
            int e = 0;
            while (n % p == 0) {
                n /= p;
                e++;
            }
            parts.Add(e > 1 ? p + "^" + e : p.ToString());
        }
        return string.Join(" * ", parts);
    }

    static void Main()
    {
        Console.WriteLine(factorText(long.Parse(Console.ReadLine())));
    }
}
