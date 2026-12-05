using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int[] a = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int cur = 1, total = 0, moved = 0, i = 0;
        while (a[i] != 0)
        {
            int x = a[i++];
            if (x == cur) continue;
            int d = Math.Abs(x - cur);
            moved += d;
            total += d * 2 + 5;
            cur = x;
        }
        Console.WriteLine(total + " " + moved);
    }
}
