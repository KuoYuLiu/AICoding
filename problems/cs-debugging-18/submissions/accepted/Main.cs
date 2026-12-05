using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        long n = long.Parse(Console.ReadLine()), best = n;
        int steps = 0;
        while (n != 1) {
            n = n % 2 == 0 ? n / 2 : 3 * n + 1;
            best = Math.Max(best, n);
            steps++;
        }
        Console.WriteLine(steps + " " + best);
    }
}
