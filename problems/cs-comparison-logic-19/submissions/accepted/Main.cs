using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int q = int.Parse(Console.ReadLine());
        for (int i = 0; i < q; i++)
        {
            long[] p = Console.ReadLine().Split().Select(long.Parse).ToArray();
            long m = p[0], v = p[1], a = p[2], b = p[3];
            long price = m;
            if (v == 1 && m >= 1000) price = price * 9 / 10;
            if (a >= 65 || a <= 12) price = Math.Max(0, price - 50);
            if (v == 1 && b == 1) price = Math.Max(0, price - 100);
            Console.WriteLine(price);
            if (v == 0 && m >= 3000) Console.WriteLine("gift");
        }
    }
}
