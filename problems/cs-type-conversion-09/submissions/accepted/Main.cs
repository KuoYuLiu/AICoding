using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        int small = unchecked(n * n * n);
        long big = (long)n * n * n;
        Console.WriteLine(small != big ? "overflow" : big.ToString());
    }
}
