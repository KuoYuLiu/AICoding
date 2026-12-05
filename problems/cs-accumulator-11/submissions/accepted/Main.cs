using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        long[] p = Console.ReadLine().Split().Select(long.Parse).ToArray();
        long a = p[0], d = p[1], t = p[2], total = 0;
        int day = 0;
        while (total < t) {
            day++;
            total += a + (day - 1) * d;
        }
        Console.WriteLine(day + " " + total);
    }
}
