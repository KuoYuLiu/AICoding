using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        long x = long.Parse(Console.ReadLine());
        if (x < 0) x = -x;
        Console.WriteLine(x);
    }
}
