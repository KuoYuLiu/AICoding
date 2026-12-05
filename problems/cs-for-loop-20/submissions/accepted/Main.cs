using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        Console.ReadLine();
        long[] a = Console.ReadLine().Split().Select(long.Parse).ToArray();
        long low = a[0], best = 0;
        int lowDay = 1, buy = 0, sell = 0;
        for (int i = 1; i < a.Length; i++)
        {
            if (a[i] - low > best)
            {
                best = a[i] - low;
                buy = lowDay;
                sell = i + 1;
            }
            if (a[i] < low)
            {
                low = a[i];
                lowDay = i + 1;
            }
        }
        Console.WriteLine(best == 0 ? "0" : $"{best} {buy} {sell}");
    }
}
