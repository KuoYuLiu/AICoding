using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int[] p = Console.ReadLine().Split().Select(int.Parse).ToArray();

        bool p0 = p[0] == 1, q = p[1] == 1;
        bool r1 = !(p0 && q), r2 = !p0 || !q, r3 = !(p0 || q), r4 = !p0 && !q;
        foreach (bool r in new[] { r1, r2, r3, r4 }) Console.WriteLine(r ? 1 : 0);
        Console.WriteLine(r1 == r2 && r3 == r4 ? "yes" : "no");
    }
}
