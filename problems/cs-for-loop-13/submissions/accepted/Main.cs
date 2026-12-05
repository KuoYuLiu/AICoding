using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int[] p = Console.ReadLine().Split().Select(int.Parse).ToArray();
        var primes = new List<int>();
        for (int x = Math.Max(p[0], 2); x <= p[1]; x++)
        {
            bool prime = true;
            for (int d = 2; d * d <= x; d++)
                if (x % d == 0)
                {
                    prime = false;
                    break;
                }
            if (prime) primes.Add(x);
        }
        Console.WriteLine(primes.Count > 0 ? string.Join(" ", primes) : "none");
    }
}
