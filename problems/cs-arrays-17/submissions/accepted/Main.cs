using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        bool[] comp = new bool[n + 1];
        var primes = new List<int>();
        for (int i = 2; i <= n; i++) {
            if (comp[i]) continue;
            primes.Add(i);
            for (long j = (long)i * i; j <= n; j += i) comp[j] = true;
        }
        Console.WriteLine(primes.Count);
        Console.WriteLine(string.Join(" ", primes.Skip(Math.Max(0, primes.Count - 5))));
    }
}
