using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        string[] p = Console.ReadLine().Split();
        long a = long.Parse(p[0]), b = long.Parse(p[1]);
        Console.WriteLine(a + b);
    }
}
