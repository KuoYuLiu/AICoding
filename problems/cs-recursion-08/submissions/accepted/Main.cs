using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static long gcd(long a, long b) {
        if (b == 0) return a;
        return gcd(b, a % b);
    }

    static void Main()
    {
        Console.ReadLine();
        long g = 0;
        foreach (string t in Console.ReadLine().Split()) g = gcd(g, long.Parse(t));
        Console.WriteLine(g);
    }
}
