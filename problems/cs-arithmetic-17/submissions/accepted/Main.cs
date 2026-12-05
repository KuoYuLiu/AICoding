using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        long n = long.Parse(Console.ReadLine());
        var parts = new List<string>();
        for (long p = 2; p * p <= n; p++)
        {
            if (n % p != 0) continue;
            int e = 0;
            while (n % p == 0)
            {
                n /= p;
                e++;
            }
            parts.Add(e > 1 ? p + "^" + e : p.ToString());
        }
        if (n > 1) parts.Add(n.ToString());
        Console.WriteLine(string.Join(" * ", parts));
    }
}
