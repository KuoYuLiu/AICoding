using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int[] p = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int total = 0, months = 0;
        while (total < p[1])
        {
            total += p[0];
            months++;
        }
        Console.WriteLine(months);
    }
}
