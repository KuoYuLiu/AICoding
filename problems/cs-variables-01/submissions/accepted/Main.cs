using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        string[] p = Console.ReadLine().Split();
        int a = int.Parse(p[0]), b = int.Parse(p[1]);
        int t = a;
        a = b;
        b = t;
        Console.WriteLine(a + " " + b);
    }
}
