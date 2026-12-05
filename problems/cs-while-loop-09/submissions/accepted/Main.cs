using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        long[] p = Console.ReadLine().Split().Select(long.Parse).ToArray();
        long a = p[1], lo = 1, hi = p[0];
        var guesses = new List<long>();
        while (true)
        {
            long mid = (lo + hi) / 2;
            guesses.Add(mid);
            if (mid == a) break;
            if (mid < a) lo = mid + 1;
            else hi = mid - 1;
        }
        Console.WriteLine(string.Join(" ", guesses));
    }
}
