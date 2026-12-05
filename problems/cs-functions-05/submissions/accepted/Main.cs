using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static bool isPrime(int n) {
        if (n < 2) return false;
        for (int d = 2; d * d <= n; d++)
            if (n % d == 0) return false;
        return true;
    }

    static void Main()
    {
        int[] ab = Console.ReadLine().Split().Select(int.Parse).ToArray();
        var primes = new List<int>();
        for (int x = ab[0]; x <= ab[1]; x++)
            if (isPrime(x)) primes.Add(x);
        Console.WriteLine(primes.Count == 0 ? "none" : string.Join(" ", primes));
    }
}
