using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine()), best = 1, bestCount = 1;
        for (int x = 1; x <= n; x++) {
            int c = 0;
            for (int d = 1; d <= x; d++)
                if (x % d == 0) c++;
            if (c > bestCount) {
                best = x;
                bestCount = c;
            }
        }
        Console.WriteLine(best + " " + bestCount);
    }
}
