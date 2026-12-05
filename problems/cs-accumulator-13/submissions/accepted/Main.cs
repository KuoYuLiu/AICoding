using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        Console.ReadLine();
        long[] a = Console.ReadLine().Split().Select(long.Parse).ToArray();
        long first = a[0], second = 0;
        bool has = false;
        for (int i = 1; i < a.Length; i++) {
            long x = a[i];
            if (x > first) {
                second = first;
                first = x;
                has = true;
            } else if (x < first && (!has || x > second)) {
                second = x;
                has = true;
            }
        }
        Console.WriteLine(has ? second.ToString() : "none");
    }
}
