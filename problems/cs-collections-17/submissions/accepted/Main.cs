using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        long k = long.Parse(Console.ReadLine().Split()[1]);
        long s = 0, count = 0;
        var seen = new Dictionary<long, long> { { 0, 1 } };
        foreach (string t in Console.ReadLine().Split()) {
            s += long.Parse(t);
            if (seen.ContainsKey(s - k)) count += seen[s - k];
            seen.TryGetValue(s, out long c);
            seen[s] = c + 1;
        }
        Console.WriteLine(count);
    }
}
