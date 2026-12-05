using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        Console.ReadLine();
        var s = new HashSet<long>(Console.ReadLine().Split().Select(long.Parse));
        var values = s.ToList();
        values.Sort();
        int best = 0;
        long start = 0;
        foreach (long v in values) {
            if (s.Contains(v - 1)) continue;
            int len = 1;
            while (s.Contains(v + len)) len++;
            if (len > best) {
                best = len;
                start = v;
            }
        }
        Console.WriteLine(best + " " + start);
    }
}
