using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static bool isSquare(long x) {
        if (x < 0) return false;
        long r = (long)Math.Sqrt((double)x);
        while (r * r > x) r--;
        while ((r + 1) * (r + 1) <= x) r++;
        return r * r == x;
    }

    static bool isFib(long n) {
        return isSquare(5 * n * n + 4) || isSquare(5 * n * n - 4);
    }

    static void Main()
    {
        Console.ReadLine();
        foreach (string t in Console.ReadLine().Split()) Console.WriteLine(isFib(long.Parse(t)) ? "yes" : "no");
    }
}
