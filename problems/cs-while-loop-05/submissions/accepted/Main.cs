using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        long n = long.Parse(Console.ReadLine());
        var seq = new List<long> { n };
        while (n != 1)
        {
            n = n % 2 == 0 ? n / 2 : 3 * n + 1;
            seq.Add(n);
        }
        Console.WriteLine(string.Join(" ", seq));
        Console.WriteLine(seq.Count - 1);
    }
}
