using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        long n = long.Parse(Console.ReadLine()), r = 0;
        while (n > 0)
        {
            r = r * 10 + n % 10;
            n /= 10;
        }
        Console.WriteLine(r);
    }
}
