using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        long n = long.Parse(Console.ReadLine());
        var seq = new List<long> { n };
        while (n >= 10)
        {
            long s = 0;
            while (n > 0)
            {
                s += n % 10;
                n /= 10;
            }
            n = s;
            seq.Add(n);
        }
        Console.WriteLine(string.Join(" ", seq));
    }
}
