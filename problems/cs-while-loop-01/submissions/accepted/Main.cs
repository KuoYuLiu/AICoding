using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        long n = long.Parse(Console.ReadLine());
        int d = 0;
        while (n > 0)
        {
            n /= 10;
            d++;
        }
        Console.WriteLine(d);
    }
}
