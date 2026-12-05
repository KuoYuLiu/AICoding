using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        long sum = 0;
        var parts = new List<long>();
        for (long i = 1; i <= n; i++)
        {
            long v = i * i;
            if (v % 3 == 0) continue;
            parts.Add(v);
            sum += v;
        }
        Console.WriteLine(string.Join(" ", parts));
        Console.WriteLine(sum);
    }
}
