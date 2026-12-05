using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        long n = long.Parse(Console.ReadLine()), x = 1;
        int k = 0;
        while (x <= n)
        {
            x *= 2;
            k++;
        }
        Console.WriteLine(x + " " + k);
    }
}
