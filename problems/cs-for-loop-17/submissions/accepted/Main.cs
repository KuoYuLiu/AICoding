using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        long n = long.Parse(Console.ReadLine());
        bool any = false;
        for (long x = 2; x <= n; x++)
        {
            long s = 1;
            for (long d = 2; d * d <= x; d++)
                if (x % d == 0)
                {
                    s += d;
                    if (d != x / d) s += x / d;
                }
            if (s != x) continue;
            var fs = new List<long>();
            for (long d = 1; d < x; d++)
                if (x % d == 0) fs.Add(d);
            Console.WriteLine(x + ": " + string.Join(" + ", fs));
            any = true;
        }
        if (!any) Console.WriteLine("none");
    }
}
